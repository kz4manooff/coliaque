import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Heart,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Package,
  Plus,
  Save,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  deleteUserAddress,
  saveUserAddress,
  subscribeUserAddresses,
  subscribeUserOrders,
  updateOwnUserProfile,
} from '../services/firestoreService';
import { uploadImageToStorage } from '../services/storageService';
import { MOROCCAN_CITIES } from '../data/delivery';
import { AddressRecord, Product, RouteView } from '../types';
import { formatDH, formatOrderDate } from '../utils/format';
import { LoginPage } from './LoginPage';

interface AccountPageProps {
  products?: Product[];
  wishlistIds?: string[];
  onToggleWishlist?: (productId: string) => void;
  onAddToCart?: (productId: string) => void;
  onNavigate: (view: RouteView, slug?: string) => void;
}

type AccountTab = 'profile' | 'addresses' | 'wishlist';

export function AccountPage({
  products = [],
  wishlistIds = [],
  onToggleWishlist,
  onAddToCart,
  onNavigate,
}: AccountPageProps) {
  const { user, profile, authReady, logout, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<AccountTab>('profile');
  const [ordersCount, setOrdersCount] = useState<number | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  // Profile edit state
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  // Addresses state
  const [addresses, setAddresses] = useState<AddressRecord[]>([]);
  const [addrLoading, setAddrLoading] = useState(true);
  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [addrId, setAddrId] = useState<string | undefined>();
  const [addrFullName, setAddrFullName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrCity, setAddrCity] = useState('Casablanca');
  const [addrLine, setAddrLine] = useState('');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrDefault, setAddrDefault] = useState(false);
  const [addrSaving, setAddrSaving] = useState(false);
  const [addrError, setAddrError] = useState('');

  useEffect(() => {
    if (!authReady || !user) return;
    const unsubOrders = subscribeUserOrders(
      user.uid,
      (list) => setOrdersCount(list.length),
      () => setOrdersCount(0)
    );
    const unsubAddresses = subscribeUserAddresses(
      user.uid,
      (list) => {
        setAddresses(list);
        setAddrLoading(false);
      },
      () => setAddrLoading(false)
    );
    return () => {
      unsubOrders();
      unsubAddresses();
    };
  }, [authReady, user]);

  useEffect(() => {
    if (profile || user) {
      setEditName(profile?.displayName || user?.displayName || '');
      setEditPhone(profile?.phoneNumber || '');
      setNewsletterOptIn(Boolean(profile?.preferences?.newsletterOptIn));
    }
  }, [profile, user]);

  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 gap-3 text-[#07552F]">
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="text-sm font-medium">Chargement de votre compte...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginPage
        title="Accéder à mon compte"
        subtitle="Connectez-vous avec votre compte Google pour consulter votre profil, vos adresses, vos favoris et vos commandes Coliaque.ma."
        redirectTo="compte"
        onNavigate={onNavigate}
      />
    );
  }

  const displayName = profile?.displayName || user.displayName || 'Client Coliaque.ma';
  const email = profile?.email || user.email || '';
  const photoURL = profile?.photoURL || user.photoURL || '';
  const status = profile?.accountStatus === 'suspended' ? 'suspended' : 'active';
  const createdAt = profile?.createdAt || user.metadata.creationTime || new Date().toISOString();
  const lastLoginAt = profile?.lastLoginAt || user.metadata.lastSignInTime || new Date().toISOString();

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      onNavigate('home');
    } finally {
      setLoggingOut(false);
    }
  };

  const handleAvatarUpload = async (file: File | undefined) => {
    if (!file) return;
    setProfileError('');
    setProfileNotice('');
    setUploadingAvatar(true);
    try {
      const res = await uploadImageToStorage('users', file, undefined, user.uid);
      await updateOwnUserProfile(user.uid, { photoURL: res.url });
      await refreshProfile();
      setProfileNotice('Photo de profil mise à jour.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Échec du téléversement.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileNotice('');
    if (editName.trim().length < 2) {
      setProfileError('Veuillez saisir un nom d’affichage valide.');
      return;
    }
    setSavingProfile(true);
    try {
      await updateOwnUserProfile(user.uid, {
        displayName: editName.trim(),
        phoneNumber: editPhone.trim(),
        preferences: {
          newsletterOptIn,
          language: 'fr',
        },
      });
      await refreshProfile();
      setProfileNotice('Profil enregistré avec succès.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Impossible d’enregistrer le profil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const openNewAddress = () => {
    setAddrId(undefined);
    setAddrFullName(displayName);
    setAddrPhone(profile?.phoneNumber || '');
    setAddrCity('Casablanca');
    setAddrLine('');
    setAddrPostal('');
    setAddrDefault(addresses.length === 0);
    setAddrError('');
    setAddrFormOpen(true);
  };

  const openEditAddress = (addr: AddressRecord) => {
    setAddrId(addr.id);
    setAddrFullName(addr.fullName);
    setAddrPhone(addr.phoneNumber);
    setAddrCity(addr.city);
    setAddrLine(addr.address);
    setAddrPostal(addr.postalCode || '');
    setAddrDefault(addr.isDefault);
    setAddrError('');
    setAddrFormOpen(true);
  };

  const handleSaveAddress = async (e: FormEvent) => {
    e.preventDefault();
    setAddrError('');
    if (addrFullName.trim().length < 2 || addrPhone.trim().length < 8 || addrLine.trim().length < 5) {
      setAddrError('Veuillez renseigner le nom, un téléphone valide et l’adresse complète.');
      return;
    }
    setAddrSaving(true);
    try {
      await saveUserAddress({
        id: addrId,
        userId: user.uid,
        fullName: addrFullName,
        phoneNumber: addrPhone,
        city: addrCity,
        address: addrLine,
        postalCode: addrPostal,
        isDefault: addrDefault,
      });
      setAddrFormOpen(false);
    } catch (err) {
      setAddrError(err instanceof Error ? err.message : 'Enregistrement impossible.');
    } finally {
      setAddrSaving(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await deleteUserAddress(id);
    } catch (err) {
      setAddrError(err instanceof Error ? err.message : 'Suppression impossible.');
    }
  };

  return (
    <div className="page-enter max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm text-[#4E6056]">Espace client</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#07552F]">
            Mon compte
          </h1>
        </div>
        <button
          type="button"
          disabled={loggingOut}
          onClick={() => void handleLogout()}
          className="inline-flex items-center justify-center gap-2 border border-[#07552F]/20 bg-white hover:bg-[#FEF3F2] hover:border-[#FDA29B] hover:text-[#B42318] text-[#14221B] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>{loggingOut ? 'Déconnexion...' : 'Se déconnecter'}</span>
        </button>
      </div>

      {/* Account Header Summary */}
      <section className="bg-white rounded-2xl border border-[#07552F]/10 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[#07552F]/10">
          <div className="relative shrink-0">
            {photoURL ? (
              <img
                src={photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-full object-cover border-2 border-[#E6F0D7]"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-[#07552F] text-[#E6F0D7] flex items-center justify-center text-2xl font-display font-semibold">
                {(displayName || email || 'C')[0].toUpperCase()}
              </div>
            )}
            <label
              className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#07552F] text-white flex items-center justify-center cursor-pointer hover:bg-[#053E22] transition-colors shadow-sm"
              title="Changer la photo"
            >
              {uploadingAvatar ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                disabled={uploadingAvatar}
                onChange={(e) => void handleAvatarUpload(e.target.files?.[0])}
              />
            </label>
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-2xl font-semibold text-[#14221B] truncate">
                {displayName}
              </h2>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  status === 'active'
                    ? 'bg-[#E6F0D7] text-[#07552F]'
                    : 'bg-[#FEF3F2] text-[#B42318]'
                }`}
              >
                <CheckCircle2 className="w-3 h-3" />
                {status === 'active' ? 'Compte actif' : 'Compte suspendu'}
              </span>
            </div>
            <p className="text-sm text-[#4E6056] flex items-center gap-2 break-all">
              <Mail className="w-4 h-4 text-[#07552F] shrink-0" />
              <span>{email}</span>
            </p>
            <p className="text-xs text-[#4E6056]">
              Authentification Google · Profil synchronisé en direct avec Firestore
            </p>
          </div>
        </div>

        <dl className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div className="flex items-start gap-3">
            <Calendar className="w-4 h-4 text-[#07552F] shrink-0 mt-1" />
            <div>
              <dt className="text-xs text-[#4E6056]">Membre depuis</dt>
              <dd className="mt-0.5 font-semibold text-[#14221B]">
                {formatOrderDate(createdAt)}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="w-4 h-4 text-[#07552F] shrink-0 mt-1" />
            <div>
              <dt className="text-xs text-[#4E6056]">Dernière connexion</dt>
              <dd className="mt-0.5 font-semibold text-[#14221B]">
                {formatOrderDate(lastLoginAt)}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Package className="w-4 h-4 text-[#07552F] shrink-0 mt-1" />
            <div>
              <dt className="text-xs text-[#4E6056]">Commandes enregistrées</dt>
              <dd className="mt-0.5 font-semibold text-[#07552F] tabular-nums">
                {ordersCount === null ? '—' : ordersCount}
              </dd>
            </div>
          </div>
        </dl>
      </section>

      {/* Account Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#07552F]/10 pb-3">
        {[
          { id: 'profile' as const, label: 'Modifier le profil' },
          { id: 'addresses' as const, label: `Adresses (${addresses.length})` },
          { id: 'wishlist' as const, label: `Favoris (${wishlistProducts.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-[#07552F] text-white'
                : 'bg-white text-[#4E6056] border border-[#07552F]/15 hover:text-[#07552F]'
            }`}
          >
            {tab.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onNavigate('mes-commandes')}
          className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-[#07552F] bg-[#E6F0D7] hover:bg-[#d8e7c3] transition-colors"
        >
          <Package className="w-4 h-4" />
          <span>Mes commandes</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Tab: Profile Editor */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-2xl border border-[#07552F]/10 p-6 sm:p-8 space-y-5"
        >
          <h3 className="font-display text-xl font-semibold text-[#07552F]">
            Informations personnelles
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#14221B] mb-1">
                Nom affiché *
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#14221B] mb-1">
                Téléphone (Maroc)
              </label>
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="06 12 34 56 78"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2.5 text-sm text-[#14221B]">
            <input
              type="checkbox"
              checked={newsletterOptIn}
              onChange={(e) => setNewsletterOptIn(e.target.checked)}
              className="w-4 h-4 accent-[#07552F]"
            />
            <span>Recevoir les nouvelles recettes et arrivages sans gluten par e-mail</span>
          </label>
          {profileError && (
            <p className="text-xs font-medium text-[#B42318]" role="alert">
              {profileError}
            </p>
          )}
          {profileNotice && (
            <p className="text-xs font-medium text-[#07552F]" role="status">
              {profileNotice}
            </p>
          )}
          <div>
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-60"
            >
              {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Enregistrer les modifications</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab: Saved Addresses */}
      {activeTab === 'addresses' && (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-semibold text-[#07552F]">
              Adresses de livraison enregistrées
            </h3>
            <button
              type="button"
              onClick={openNewAddress}
              className="inline-flex items-center gap-1.5 bg-[#07552F] hover:bg-[#053E22] text-white px-4 py-2 rounded-lg text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter</span>
            </button>
          </div>

          {addrFormOpen && (
            <form
              onSubmit={handleSaveAddress}
              className="bg-white rounded-2xl border border-[#07552F]/15 p-6 space-y-4"
            >
              <h4 className="font-semibold text-[#14221B]">
                {addrId ? 'Modifier l’adresse' : 'Nouvelle adresse'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={addrFullName}
                  onChange={(e) => setAddrFullName(e.target.value)}
                  placeholder="Nom complet *"
                  className="px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
                />
                <input
                  type="tel"
                  required
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="Téléphone *"
                  className="px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
                />
                <select
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  className="px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
                >
                  {MOROCCAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={addrPostal}
                  onChange={(e) => setAddrPostal(e.target.value)}
                  placeholder="Code postal (optionnel)"
                  className="px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
                />
                <textarea
                  rows={2}
                  required
                  value={addrLine}
                  onChange={(e) => setAddrLine(e.target.value)}
                  placeholder="Adresse complète (rue, quartier, immeuble) *"
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-[#14221B]">
                <input
                  type="checkbox"
                  checked={addrDefault}
                  onChange={(e) => setAddrDefault(e.target.checked)}
                  className="w-4 h-4 accent-[#07552F]"
                />
                <span>Définir comme adresse par défaut</span>
              </label>
              {addrError && <p className="text-xs text-[#B42318]">{addrError}</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={addrSaving}
                  className="bg-[#07552F] text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-60"
                >
                  {addrSaving ? 'Enregistrement...' : 'Enregistrer'}
                </button>
                <button
                  type="button"
                  onClick={() => setAddrFormOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm text-[#4E6056] hover:bg-[#F8F7F2]"
                >
                  Annuler
                </button>
              </div>
            </form>
          )}

          {addrLoading ? (
            <div className="p-8 text-center text-sm text-[#4E6056]">Chargement...</div>
          ) : addresses.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#07552F]/10 p-10 text-center text-sm text-[#4E6056]">
              Aucune adresse enregistrée pour le moment.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="bg-white rounded-2xl border border-[#07552F]/10 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-[#14221B] flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#07552F]" />
                        <span>{addr.fullName}</span>
                      </p>
                      {addr.isDefault && (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#E6F0D7] text-[#07552F]">
                          Par défaut
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#4E6056]">{addr.address}</p>
                    <p className="text-xs text-[#4E6056]">
                      {addr.city}
                      {addr.postalCode ? ` · ${addr.postalCode}` : ''} · {addr.phoneNumber}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 pt-3 border-t border-[#07552F]/10 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => openEditAddress(addr)}
                      className="text-[#07552F] hover:underline"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteAddress(addr.id)}
                      className="text-[#B42318] hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab: Wishlist */}
      {activeTab === 'wishlist' && (
        <section className="space-y-5">
          <h3 className="font-display text-xl font-semibold text-[#07552F]">
            Mes produits favoris
          </h3>
          {wishlistProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#07552F]/10 p-10 text-center space-y-3">
              <Heart className="w-8 h-8 text-[#07552F]/40 mx-auto" />
              <p className="text-sm text-[#4E6056]">
                Votre liste de favoris est vide. Cliquez sur le cœur d’un produit pour le retrouver ici.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('boutique')}
                className="inline-flex items-center gap-2 bg-[#07552F] text-white px-5 py-2.5 rounded-lg text-sm font-semibold"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Parcourir la boutique</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {wishlistProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-xl border border-[#07552F]/10 p-4 flex items-center gap-4"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate('produit', p.slug)}
                    className="w-20 h-16 rounded-lg overflow-hidden bg-[#EFECE3] shrink-0"
                  >
                    {p.imageUrl || p.image ? (
                      <img
                        src={p.imageUrl || p.image}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </button>
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onNavigate('produit', p.slug)}
                      className="text-sm font-semibold text-[#14221B] hover:text-[#07552F] truncate block text-left"
                    >
                      {p.name}
                    </button>
                    <p className="text-xs text-[#07552F] font-semibold tabular-nums mt-0.5">
                      {formatDH(p.price)}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs font-semibold">
                      {onAddToCart && (
                        <button
                          type="button"
                          onClick={() => onAddToCart(p.id)}
                          className="text-[#07552F] hover:underline"
                        >
                          Ajouter au panier
                        </button>
                      )}
                      {onToggleWishlist && (
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(p.id)}
                          className="text-[#B42318] hover:underline"
                        >
                          Retirer
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
