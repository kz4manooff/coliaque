import { FormEvent, useEffect, useState } from 'react';
import { Check, CheckCircle2, Loader2, Mail, PackageCheck, Phone, Search, Truck } from 'lucide-react';
import {
  buildOrderTimeline,
  DEMO_ORDERS,
  FREE_SHIPPING_THRESHOLD,
  getOrderStatusLabel,
  SHIPPING_ZONES,
} from '../data/delivery';
import { findOrderByCode, getStoredOrders } from '../services/orderService';
import {
  findFirestoreOrderByCodeForSignedIn,
  submitContactMessage,
} from '../services/firestoreService';
import { OrderRecord, WebsiteSettings } from '../types';
import { formatDH, formatOrderDate, validateEmail } from '../utils/format';

interface DeliveryPageProps {
  initialOrderCode?: string;
  settings?: WebsiteSettings;
}

export function DeliveryPage({ initialOrderCode, settings }: DeliveryPageProps) {
  const [trackingInput, setTrackingInput] = useState(initialOrderCode || '');
  const [trackedOrder, setTrackedOrder] = useState<OrderRecord | null>(null);
  const [trackingError, setTrackingError] = useState('');
  const [recentUserOrders, setRecentUserOrders] = useState<OrderRecord[]>([]);

  // Support form
  const [supName, setSupName] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supSubject, setSupSubject] = useState('');
  const [supMessage, setSupMessage] = useState('');
  const [supError, setSupError] = useState('');
  const [supSending, setSupSending] = useState(false);
  const [supSent, setSupSent] = useState(false);

  useEffect(() => {
    setRecentUserOrders(getStoredOrders());
    if (initialOrderCode) {
      setTrackingInput(initialOrderCode);
      void (async () => {
        const fsOrder = await findFirestoreOrderByCodeForSignedIn(initialOrderCode);
        const found = fsOrder || findOrderByCode(initialOrderCode);
        if (found) {
          setTrackedOrder(found);
          setTrackingError('');
        }
      })();
    }
  }, [initialOrderCode]);

  const handleTrack = async (codeToSearch?: string) => {
    const query = (codeToSearch ?? trackingInput).trim();
    setTrackingError('');
    if (!query) {
      setTrackingError('Veuillez saisir un numéro de commande (ex. CLQ-2026-1042).');
      setTrackedOrder(null);
      return;
    }
    const fsOrder = await findFirestoreOrderByCodeForSignedIn(query);
    const found = fsOrder || findOrderByCode(query);
    if (!found) {
      setTrackedOrder(null);
      setTrackingError(
        `Aucune commande trouvée pour « ${query} ». Vérifiez le code ou essayez l’un des exemples ci-dessous.`
      );
      return;
    }
    setTrackingInput(found.orderCode);
    setTrackedOrder(found);
  };

  const handleSupportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSupError('');
    if (supName.trim().length < 2) {
      setSupError('Veuillez renseigner votre nom.');
      return;
    }
    if (!validateEmail(supEmail)) {
      setSupError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    if (supMessage.trim().length < 10) {
      setSupError('Votre message doit contenir au moins 10 caractères.');
      return;
    }
    setSupSending(true);
    try {
      await submitContactMessage({
        name: supName.trim(),
        email: supEmail.trim(),
        subject: supSubject.trim() || 'Question support client',
        message: supMessage.trim(),
      });
      setSupSent(true);
      setSupName('');
      setSupEmail('');
      setSupSubject('');
      setSupMessage('');
    } catch (err) {
      setSupError(
        err instanceof Error
          ? err.message
          : 'Impossible d’envoyer votre message pour le moment. Veuillez réessayer.'
      );
    } finally {
      setSupSending(false);
    }
  };

  const timeline = trackedOrder
    ? buildOrderTimeline(trackedOrder.status, formatOrderDate(trackedOrder.createdAt))
    : [];

  return (
    <div className="page-enter max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      {/* Header */}
      <div className="max-w-2xl">
        <p className="text-sm text-[#4E6056]">Expédition nationale · Paiement à la livraison</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#07552F]">
          Livraison partout au Maroc
        </h1>
        <p className="mt-3 text-[15px] text-[#4E6056] leading-relaxed">
          {settings?.deliveryIntro ||
            'Chaque commande sans gluten est emballée séparément avec soin depuis Casablanca et expédiée dans tout le Royaume en 24 à 72 heures ouvrées.'}
        </p>
      </div>

      {/* Order Tracking Interface */}
      <section className="bg-white rounded-2xl border border-[#07552F]/10 p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#07552F]/10">
          <div className="max-w-lg">
            <h2 className="font-display text-2xl font-semibold text-[#07552F]">
              Suivre une commande
            </h2>
            <p className="mt-1.5 text-sm text-[#4E6056]">
              Entrez votre numéro de commande pour consulter son statut de préparation et de livraison.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleTrack();
            }}
            className="flex flex-col sm:flex-row gap-2.5 w-full lg:max-w-md"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#4E6056] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="tracking-code" className="sr-only">
                Numéro de commande
              </label>
              <input
                id="tracking-code"
                type="text"
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                placeholder="Ex. CLQ-2026-1042"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm uppercase tabular-nums focus:outline-none focus:ring-2 focus:ring-[#78B943]"
              />
            </div>
            <button
              type="submit"
              className="bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors"
            >
              Rechercher
            </button>
          </form>
        </div>

        {/* Quick access codes */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#4E6056]">
          <span>Exemples de suivi (démo) :</span>
          {DEMO_ORDERS.map((order) => (
            <button
              key={order.orderCode}
              type="button"
              onClick={() => void handleTrack(order.orderCode)}
              className="font-semibold text-[#07552F] underline underline-offset-4 hover:text-[#78B943] tabular-nums"
            >
              {order.orderCode}
            </button>
          ))}
          {recentUserOrders.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>Vos commandes récentes :</span>
              {recentUserOrders.slice(0, 3).map((order) => (
                <button
                  key={order.orderCode}
                  type="button"
                  onClick={() => void handleTrack(order.orderCode)}
                  className="font-semibold text-[#07552F] underline underline-offset-4 hover:text-[#78B943] tabular-nums"
                >
                  {order.orderCode}
                </button>
              ))}
            </>
          )}
        </div>

        {trackingError && (
          <p className="mt-5 text-sm font-medium text-[#B42318]" role="alert">
            {trackingError}
          </p>
        )}

        {trackedOrder && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Timeline */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-[#14221B] tabular-nums">
                  Commande {trackedOrder.orderCode}
                  {trackedOrder.isDemo && (
                    <span className="ml-2 font-sans text-xs font-normal text-[#4E6056]">
                      (exemple de suivi)
                    </span>
                  )}
                </h3>
                <span className="text-sm font-semibold text-[#07552F]">
                  Statut : {getOrderStatusLabel(trackedOrder.status)}
                </span>
              </div>

              <ol className="relative space-y-5 pl-1">
                {timeline.map((event, idx) => (
                  <li key={event.status} className="relative flex gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border-2 ${
                          event.completed
                            ? 'bg-[#07552F] border-[#07552F] text-white'
                            : 'bg-white border-[#07552F]/20 text-transparent'
                        }`}
                      >
                        {event.completed && <Check className="w-3.5 h-3.5" />}
                      </span>
                      {idx < timeline.length - 1 && (
                        <span
                          className={`w-0.5 flex-1 mt-1.5 ${
                            timeline[idx + 1].completed ? 'bg-[#78B943]' : 'bg-[#07552F]/15'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="pb-2">
                      <p
                        className={`text-sm font-semibold ${
                          event.completed ? 'text-[#14221B]' : 'text-[#4E6056]'
                        }`}
                      >
                        {event.label}
                        {event.dateLabel && (
                          <span className="ml-2 text-xs font-normal text-[#4E6056]">
                            · {event.dateLabel}
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-[#4E6056] leading-relaxed">
                        {event.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Order details snapshot */}
            <aside className="lg:col-span-5 bg-[#F8F7F2] rounded-xl border border-[#07552F]/10 p-5 space-y-4 text-sm">
              <div className="flex justify-between gap-4 border-b border-[#07552F]/10 pb-3">
                <span className="text-[#4E6056]">Destination</span>
                <span className="font-semibold text-[#14221B] text-right">{trackedOrder.city}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#07552F]/10 pb-3">
                <span className="text-[#4E6056]">Délai estimé</span>
                <span className="font-medium text-[#14221B]">{trackedOrder.estimatedWindow}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#07552F]/10 pb-3">
                <span className="text-[#4E6056]">Paiement</span>
                <span className="font-medium text-[#14221B]">{trackedOrder.paymentMethod}</span>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-[#14221B]">Articles</p>
                {trackedOrder.items.map((item) => (
                  <div key={item.productId} className="flex justify-between gap-3 text-xs text-[#4E6056]">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="tabular-nums font-medium text-[#14221B]">
                      {formatDH(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#07552F]/10 pt-3 flex justify-between font-semibold text-[#07552F]">
                <span>Total TTC</span>
                <span className="tabular-nums">{formatDH(trackedOrder.total)}</span>
              </div>
            </aside>
          </div>
        )}
      </section>

      {/* Zones & Tarifs */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
              Zones, délais et tarifs
            </h2>
            <p className="text-sm text-[#4E6056] mt-1">
              La livraison est offerte partout au Maroc dès{' '}
              {formatDH(settings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD)} d’achats.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SHIPPING_ZONES.map((zone) => (
            <div
              key={zone.region}
              className="bg-white rounded-xl border border-[#07552F]/10 p-6 flex flex-col justify-between"
            >
              <div>
                <h3 className="font-display text-xl font-semibold text-[#07552F]">
                  {zone.region}
                </h3>
                <p className="mt-2 text-sm text-[#4E6056] leading-relaxed">
                  {zone.cities.join(', ')}
                </p>
              </div>
              <dl className="mt-6 pt-4 border-t border-[#07552F]/10 flex justify-between text-sm">
                <div>
                  <dt className="text-xs text-[#4E6056]">Délai</dt>
                  <dd className="font-semibold text-[#14221B]">{zone.delay}</dd>
                </div>
                <div className="text-right">
                  <dt className="text-xs text-[#4E6056]">Tarif standard</dt>
                  <dd className="font-semibold text-[#07552F] tabular-nums">
                    {formatDH(zone.fee)}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-start gap-3 p-5 rounded-xl bg-[#E6F0D7]/55 border border-[#07552F]/10 text-sm">
            <PackageCheck className="w-5 h-5 text-[#07552F] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#07552F]">Conditionnement protégé</p>
              <p className="text-[#4E6056] mt-1 leading-relaxed">
                Les paquets de pâtes, farines et biscuits sont calés individuellement pour éviter l’écrasement durant le transport inter-villes.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-5 rounded-xl bg-[#E6F0D7]/55 border border-[#07552F]/10 text-sm">
            <Truck className="w-5 h-5 text-[#07552F] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#07552F]">Confirmation téléphonique</p>
              <p className="text-[#4E6056] mt-1 leading-relaxed">
                Le livreur vous appelle avant son passage pour confirmer le créneau et le montant exact à préparer en dirhams.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer support contact */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
            Service client Coliaque.ma
          </h2>
          <p className="text-sm text-[#4E6056] leading-relaxed">
            Une question sur un produit sans gluten, votre colis ou le référencement d’un professionnel dans l’annuaire médical ? Écrivez-nous.
          </p>
          <ul className="space-y-3 pt-2 text-sm text-[#14221B]">
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#07552F]" />
              <span>{settings?.contactEmail || 'bonjour@coliaque.ma'}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#07552F]" />
              <span>
                {settings?.contactPhone ? `${settings.contactPhone} · ` : ''}
                {settings?.contactHours || 'Du lundi au samedi · 9h00 – 18h30'}
              </span>
            </li>
          </ul>
        </div>

        <form
          onSubmit={handleSupportSubmit}
          noValidate
          className="lg:col-span-7 bg-white rounded-2xl border border-[#07552F]/10 p-6 sm:p-8 space-y-4"
        >
          {supSent ? (
            <div className="py-6 flex flex-col items-start gap-3">
              <CheckCircle2 className="w-7 h-7 text-[#78B943]" />
              <h3 className="font-display text-xl font-semibold text-[#07552F]">
                Message bien reçu
              </h3>
              <p className="text-sm text-[#4E6056]">
                Merci de nous avoir contactés. Notre équipe vous répondra sous 24 heures ouvrées.
              </p>
              <button
                type="button"
                onClick={() => setSupSent(false)}
                className="text-sm font-semibold text-[#07552F] underline underline-offset-4 mt-1"
              >
                Envoyer un autre message
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sup-name" className="block text-sm font-medium text-[#14221B] mb-1">
                    Votre nom
                  </label>
                  <input
                    id="sup-name"
                    type="text"
                    value={supName}
                    onChange={(e) => setSupName(e.target.value)}
                    placeholder="Nom complet"
                    className="w-full px-4 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>
                <div>
                  <label htmlFor="sup-email" className="block text-sm font-medium text-[#14221B] mb-1">
                    Votre e-mail
                  </label>
                  <input
                    id="sup-email"
                    type="email"
                    value={supEmail}
                    onChange={(e) => setSupEmail(e.target.value)}
                    placeholder="nom@exemple.ma"
                    className="w-full px-4 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="sup-subject" className="block text-sm font-medium text-[#14221B] mb-1">
                  Objet
                </label>
                <input
                  id="sup-subject"
                  type="text"
                  value={supSubject}
                  onChange={(e) => setSupSubject(e.target.value)}
                  placeholder="Ex. Suivi de commande, renseignement produit, annuaire médical"
                  className="w-full px-4 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                />
              </div>
              <div>
                <label htmlFor="sup-msg" className="block text-sm font-medium text-[#14221B] mb-1">
                  Message
                </label>
                <textarea
                  id="sup-msg"
                  rows={4}
                  value={supMessage}
                  onChange={(e) => setSupMessage(e.target.value)}
                  placeholder="Précisez votre question ou numéro de commande..."
                  className="w-full px-4 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                />
              </div>
              {supError && <p className="text-xs text-[#B42318]" role="alert">{supError}</p>}
              <button
                type="submit"
                disabled={supSending}
                className="bg-[#07552F] hover:bg-[#053E22] text-white px-6 py-3 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60 inline-flex items-center gap-2"
              >
                {supSending && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{supSending ? 'Envoi...' : 'Envoyer le message'}</span>
              </button>
            </>
          )}
        </form>
      </section>
    </div>
  );
}
