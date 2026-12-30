import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, ShieldCheck, Truck } from 'lucide-react';
import { AddressRecord, CartItem, OrderRecord, Product } from '../types';
import {
  calculateShippingFee,
  FREE_SHIPPING_THRESHOLD,
  MOROCCAN_CITIES,
} from '../data/delivery';
import { createCashOnDeliveryOrder } from '../services/orderService';
import { subscribeUserAddresses } from '../services/firestoreService';
import { useAuth } from '../contexts/AuthContext';
import { formatDH, validateEmail, validateMoroccanPhone } from '../utils/format';

interface CheckoutPageProps {
  items: CartItem[];
  products: Product[];
  onBackToShop: () => void;
  onOrderCreated: (order: OrderRecord) => void;
  onTrackOrder: (orderCode: string) => void;
}

interface FormErrors {
  customerName?: string;
  phone?: string;
  email?: string;
  city?: string;
  address?: string;
}

export function CheckoutPage({
  items,
  products,
  onBackToShop,
  onOrderCreated,
  onTrackOrder,
}: CheckoutPageProps) {
  const { user, profile } = useAuth();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Casablanca');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<AddressRecord[]>([]);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || profile?.displayName || user.displayName || '');
      setEmail((prev) => prev || profile?.email || user.email || '');
      setPhone((prev) => prev || profile?.phoneNumber || '');
      return subscribeUserAddresses(user.uid, (list) => {
        setSavedAddresses(list);
      });
    }
    setSavedAddresses([]);
    return undefined;
  }, [user, profile]);

  const applySavedAddress = (addr: AddressRecord) => {
    setCustomerName(addr.fullName);
    setPhone(addr.phoneNumber);
    setCity(addr.city);
    setAddress(addr.address);
    setErrors({});
  };

  const detailedItems = items
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      return product ? { ...ci, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = detailedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0
  );
  const { fee: shippingFee, delay } = calculateShippingFee(city, subtotal);
  const total = subtotal + shippingFee;

  if (confirmedOrder) {
    return (
      <div className="page-enter max-w-[760px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-2xl border border-[#07552F]/15 p-8 sm:p-10 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-[#E6F0D7] flex items-center justify-center text-[#07552F] shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-[#4E6056]">Commande enregistrée</p>
              <h1 className="mt-1 font-display text-3xl font-semibold text-[#07552F]">
                Merci pour votre confiance, {confirmedOrder.customerName}
              </h1>
              <p className="mt-2 text-sm text-[#4E6056] leading-relaxed">
                Votre commande en mode <strong>Paiement à la livraison</strong> est confirmée. Conservez votre numéro de suivi ci-dessous pour suivre son acheminement au Maroc.
              </p>
            </div>
          </div>

          <div className="bg-[#F8F7F2] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm border border-[#07552F]/10">
            <div>
              <p className="text-xs text-[#4E6056]">Numéro de suivi</p>
              <p className="mt-1 font-semibold tabular-nums text-[#07552F]">
                {confirmedOrder.orderCode}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4E6056]">Délai estimé ({confirmedOrder.city})</p>
              <p className="mt-1 font-semibold text-[#14221B]">{confirmedOrder.estimatedWindow}</p>
            </div>
            <div>
              <p className="text-xs text-[#4E6056]">Montant à régler à la livraison</p>
              <p className="mt-1 font-semibold tabular-nums text-[#07552F]">
                {formatDH(confirmedOrder.total)}
              </p>
            </div>
          </div>

          <div className="border-t border-[#07552F]/10 pt-5">
            <h2 className="text-sm font-semibold text-[#14221B] mb-3">Récapitulatif</h2>
            <ul className="divide-y divide-[#07552F]/10 text-sm">
              {confirmedOrder.items.map((item) => (
                <li key={item.productId} className="py-2.5 flex justify-between gap-4">
                  <span className="text-[#4E6056]">
                    {item.name} ({item.weight}) × {item.quantity}
                  </span>
                  <span className="font-medium tabular-nums text-[#14221B]">
                    {formatDH(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
              <li className="py-2.5 flex justify-between gap-4">
                <span className="text-[#4E6056]">Livraison — {confirmedOrder.city}</span>
                <span className="font-medium tabular-nums text-[#14221B]">
                  {confirmedOrder.shippingFee === 0 ? 'Offerte' : formatDH(confirmedOrder.shippingFee)}
                </span>
              </li>
              <li className="pt-3 flex justify-between gap-4 font-semibold text-base text-[#07552F]">
                <span>Total à payer à la livraison</span>
                <span className="tabular-nums">{formatDH(confirmedOrder.total)}</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onTrackOrder(confirmedOrder.orderCode)}
              className="bg-[#07552F] hover:bg-[#053E22] text-white px-6 py-3 rounded-lg text-sm font-semibold transition-colors"
            >
              Suivre ma commande
            </button>
            <button
              type="button"
              onClick={onBackToShop}
              className="bg-[#E6F0D7] hover:bg-[#d8e7c3] text-[#07552F] px-6 py-3 rounded-lg text-sm font-semibold transition-colors"
            >
              Retour à la boutique
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (detailedItems.length === 0) {
    return (
      <div className="page-enter max-w-[700px] mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#07552F]">
          Votre panier est vide
        </h1>
        <p className="mt-3 text-sm text-[#4E6056]">
          Ajoutez des produits sans gluten avant de finaliser votre commande.
        </p>
        <button
          type="button"
          onClick={onBackToShop}
          className="mt-6 bg-[#07552F] hover:bg-[#053E22] text-white px-6 py-3 rounded-lg text-sm font-semibold transition-colors"
        >
          Découvrir la boutique
        </button>
      </div>
    );
  }

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (customerName.trim().length < 3) {
      next.customerName = 'Veuillez saisir votre nom complet (au moins 3 caractères).';
    }
    if (!validateMoroccanPhone(phone)) {
      next.phone = 'Veuillez saisir un numéro marocain valide (ex. 06 12 34 56 78).';
    }
    if (email.trim() && !validateEmail(email)) {
      next.email = 'Adresse e-mail invalide.';
    }
    if (!city) {
      next.city = 'Veuillez choisir votre ville.';
    }
    if (address.trim().length < 8) {
      next.address = 'Veuillez préciser votre adresse de livraison (rue, quartier, immeuble).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const order = await createCashOnDeliveryOrder({
        customerName,
        phone,
        email,
        city,
        address,
        notes,
        cartItems: items,
        catalogProducts: products,
      });
      setConfirmedOrder(order);
      onOrderCreated(order);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Une erreur est survenue lors de l’enregistrement.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-enter max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#4E6056] hover:text-[#07552F] transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Continuer mes achats</span>
      </button>

      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#07552F]">
        Finaliser la commande
      </h1>
      <p className="mt-2 text-sm text-[#4E6056]">
        Livraison partout au Maroc avec paiement à la réception de votre colis.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
      >
        {/* Customer form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#07552F]/10 p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#14221B]">
              1. Vos coordonnées & adresse au Maroc
            </h2>
            <p className="text-xs text-[#4E6056] mt-1">
              Les champs marqués d’un astérisque (*) sont obligatoires.
            </p>
          </div>

          {savedAddresses.length > 0 && (
            <div className="space-y-2 pb-4 border-b border-[#07552F]/10">
              <p className="text-xs font-semibold text-[#07552F]">
                Utiliser une adresse enregistrée :
              </p>
              <div className="flex flex-wrap gap-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="px-3 py-1.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] hover:bg-[#E6F0D7] text-xs font-medium text-[#14221B] transition-colors"
                  >
                    {addr.city} — {addr.address.slice(0, 28)}
                    {addr.address.length > 28 ? '…' : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="chk-name" className="block text-sm font-medium text-[#14221B] mb-1.5">
                Nom complet *
              </label>
              <input
                id="chk-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ex. Kenza Alaoui"
                className="w-full px-4 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
              />
              {errors.customerName && (
                <p className="mt-1 text-xs text-[#B42318]">{errors.customerName}</p>
              )}
            </div>

            <div>
              <label htmlFor="chk-phone" className="block text-sm font-medium text-[#14221B] mb-1.5">
                Téléphone (Maroc) *
              </label>
              <input
                id="chk-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="06 12 34 56 78"
                className="w-full px-4 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
              />
              {errors.phone && <p className="mt-1 text-xs text-[#B42318]">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="chk-email" className="block text-sm font-medium text-[#14221B] mb-1.5">
                E-mail (facultatif)
              </label>
              <input
                id="chk-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@exemple.ma"
                className="w-full px-4 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
              />
              {errors.email && <p className="mt-1 text-xs text-[#B42318]">{errors.email}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="chk-city" className="block text-sm font-medium text-[#14221B] mb-1.5">
                Ville de livraison *
              </label>
              <select
                id="chk-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
              >
                {MOROCCAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.city && <p className="mt-1 text-xs text-[#B42318]">{errors.city}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="chk-address" className="block text-sm font-medium text-[#14221B] mb-1.5">
                Adresse complète *
              </label>
              <textarea
                id="chk-address"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Numéro, rue, quartier, résidence / étage"
                className="w-full px-4 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
              />
              {errors.address && <p className="mt-1 text-xs text-[#B42318]">{errors.address}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="chk-notes" className="block text-sm font-medium text-[#14221B] mb-1.5">
                Instructions pour le livreur (facultatif)
              </label>
              <input
                id="chk-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex. disponible après 14h, appeler avant d’arriver"
                className="w-full px-4 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#07552F]/10 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#14221B]">
              2. Mode de paiement
            </h2>
            <div className="p-4 rounded-xl bg-[#E6F0D7]/60 border border-[#07552F]/20 flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#07552F] shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-[#07552F]">
                  Paiement à la livraison (en espèces, DH)
                </p>
                <p className="text-[#4E6056] mt-0.5 leading-relaxed">
                  Aucun paiement bancaire en ligne requis aujourd’hui. Vous réglez directement au livreur lors de la remise de votre colis. L’architecture de commande est prête pour accueillir une passerelle de paiement sécurisée ultérieurement.
                </p>
              </div>
            </div>
          </div>

          {submitError && (
            <p className="text-sm font-medium text-[#B42318]" role="alert">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#07552F] hover:bg-[#053E22] disabled:opacity-70 text-white py-3.5 px-6 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Enregistrement en cours...</span>
              </>
            ) : (
              <span className="tabular-nums">
                Confirmer la commande · {formatDH(total)}
              </span>
            )}
          </button>
        </div>

        {/* Order summary */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#07552F]/10 p-6 sm:p-8 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-semibold text-[#14221B]">
            Récapitulatif
          </h2>

          <ul className="divide-y divide-[#07552F]/10 text-sm">
            {detailedItems.map(({ product, quantity }) => (
              <li key={product.id} className="py-3 flex justify-between gap-4">
                <div>
                  <p className="font-medium text-[#14221B]">{product.name}</p>
                  <p className="text-xs text-[#4E6056]">
                    {product.weight} · Qté {quantity}
                  </p>
                </div>
                <span className="font-semibold tabular-nums text-[#14221B] shrink-0">
                  {formatDH(product.price * quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-[#07552F]/10 pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#4E6056]">Sous-total</span>
              <span className="tabular-nums font-medium text-[#14221B]">{formatDH(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4E6056]">Livraison ({city})</span>
              <span className="tabular-nums font-medium text-[#07552F]">
                {shippingFee === 0 ? 'Offerte' : formatDH(shippingFee)}
              </span>
            </div>
            <p className="text-xs text-[#4E6056]">
              Délai estimé : {delay}
              {shippingFee > 0 && ` · Offerte dès ${FREE_SHIPPING_THRESHOLD} DH`}
            </p>
          </div>

          <div className="border-t border-[#07552F]/15 pt-4 flex justify-between items-baseline">
            <span className="text-base font-semibold text-[#14221B]">Total TTC</span>
            <span className="text-2xl font-semibold tabular-nums text-[#07552F]">
              {formatDH(total)}
            </span>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-[#4E6056] pt-2">
            <ShieldCheck className="w-4 h-4 text-[#78B943] shrink-0 mt-0.5" />
            <span>
              Votre colis est vérifié avant expédition afin de préserver l’intégrité des produits sans gluten.
            </span>
          </div>
        </aside>
      </form>
    </div>
  );
}
