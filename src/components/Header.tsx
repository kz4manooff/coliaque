import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { RouteView } from '../types';
import { BrandLogo } from './BrandLogo';
import { GoogleSignInButton } from './GoogleSignInButton';
import { formatGoogleAuthError, useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  currentView: RouteView;
  cartCount: number;
  onNavigate: (view: RouteView, slug?: string) => void;
  onOpenCart: () => void;
  onNotify?: (message: string) => void;
}

const NAV_ITEMS: { label: string; view: RouteView }[] = [
  { label: 'Boutique', view: 'boutique' },
  { label: 'Recettes', view: 'recettes' },
  { label: 'Annuaire', view: 'annuaire' },
  { label: 'Livraison', view: 'livraison' },
  { label: 'Notre histoire', view: 'a-propos' },
];

export function Header({
  currentView,
  cartCount,
  onNavigate,
  onOpenCart,
  onNotify,
}: HeaderProps) {
  const { user, profile, authReady, signInWithGoogle, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isNavActive = (view: RouteView) => {
    if (currentView === view) return true;
    if (view === 'boutique' && (currentView === 'produit' || currentView === 'checkout')) return true;
    if (view === 'recettes' && currentView === 'recette') return true;
    if (view === 'annuaire' && currentView === 'medecin') return true;
    return false;
  };

  const handleLink = (view: RouteView) => {
    setMobileOpen(false);
    setProfileMenuOpen(false);
    onNavigate(view);
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      const signedIn = await signInWithGoogle();
      if (!signedIn) return;
      setMobileOpen(false);
      onNotify?.(`Bienvenue, ${signedIn.displayName || signedIn.email}`);
    } catch (err) {
      const msg = formatGoogleAuthError(err);
      if (msg) {
        onNotify?.(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    setMobileOpen(false);
    await logout();
    onNotify?.('Vous êtes déconnecté.');
    if (currentView === 'compte' || currentView === 'mes-commandes' || currentView === 'admin') {
      onNavigate('home');
    }
  };

  const displayName = profile?.displayName || user?.displayName || user?.email?.split('@')[0] || 'Mon compte';
  const shortName = displayName.split(' ')[0];
  const photoURL = profile?.photoURL || user?.photoURL || '';
  const initial = (displayName || user?.email || 'C')[0].toUpperCase();

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#07552F]/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-3 md:gap-5">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#78B943] rounded-md whitespace-nowrap shrink-0"
          aria-label="Accueil Coliaque.ma"
        >
          <BrandLogo variant="dark" />
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-6" aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.view);
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleLink(item.view)}
                className={`relative py-1.5 text-[14px] xl:text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#78B943] rounded-sm ${
                  active
                    ? 'text-[#07552F]'
                    : 'text-[#4E6056] hover:text-[#07552F]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#78B943] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Auth controls + Cart + mobile menu trigger */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Desktop Auth controls */}
          {authReady && !user && (
            <div className="hidden lg:flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleLink('connexion')}
                className={`px-2.5 py-2 text-[14px] font-medium whitespace-nowrap shrink-0 rounded-lg transition-colors ${
                  currentView === 'connexion'
                    ? 'text-[#07552F] bg-[#E6F0D7]/60'
                    : 'text-[#4E6056] hover:text-[#07552F] hover:bg-[#F8F7F2]'
                }`}
              >
                Se connecter
              </button>
              <GoogleSignInButton
                label="Google"
                loading={signingIn}
                onClick={() => void handleGoogleSignIn()}
                variant="header"
                className="xl:hidden"
              />
              <GoogleSignInButton
                label="Se connecter avec Google"
                loading={signingIn}
                onClick={() => void handleGoogleSignIn()}
                variant="header"
                className="hidden xl:inline-flex"
              />
            </div>
          )}

          {authReady && user && (
            <div className="relative hidden lg:block" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-lg border border-[#07552F]/15 bg-white hover:bg-[#F8F7F2] text-sm font-medium text-[#14221B] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78B943]"
              >
                {photoURL ? (
                  <img
                    src={photoURL}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-[#E6F0D7] shrink-0"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[#07552F] text-[#E6F0D7] flex items-center justify-center text-xs font-semibold shrink-0">
                    {initial}
                  </span>
                )}
                <span className="max-w-[110px] truncate">{shortName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#4E6056] shrink-0" />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-[#07552F]/15 shadow-lg py-2 z-50"
                >
                  <div className="px-4 py-2.5 border-b border-[#07552F]/10 flex items-center gap-2.5">
                    {photoURL ? (
                      <img
                        src={photoURL}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover border border-[#E6F0D7] shrink-0"
                      />
                    ) : (
                      <span className="w-9 h-9 rounded-full bg-[#07552F] text-[#E6F0D7] flex items-center justify-center text-sm font-semibold shrink-0">
                        {initial}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#14221B] truncate">{displayName}</p>
                      <p className="text-xs text-[#4E6056] truncate">{user.email}</p>
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleLink('compte')}
                      className="w-full px-4 py-2.5 text-left text-sm text-[#14221B] hover:bg-[#F8F7F2] flex items-center gap-2.5 transition-colors"
                    >
                      <User className="w-4 h-4 text-[#07552F]" />
                      <span>Mon compte</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleLink('mes-commandes')}
                      className="w-full px-4 py-2.5 text-left text-sm text-[#14221B] hover:bg-[#F8F7F2] flex items-center gap-2.5 transition-colors"
                    >
                      <Package className="w-4 h-4 text-[#07552F]" />
                      <span>Mes commandes</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-[#07552F]/10">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleLogout()}
                      className="w-full px-4 py-2.5 text-left text-sm text-[#B42318] hover:bg-[#FEF3F2] flex items-center gap-2.5 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Se déconnecter</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Cart button */}
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-3.5 sm:px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78B943]"
            aria-label={`Ouvrir le panier (${cartCount} article${cartCount > 1 ? 's' : ''})`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Panier</span>
            <span className="tabular-nums font-semibold text-[#E6F0D7]">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#07552F] hover:bg-[#E6F0D7]/60 transition-colors focus-visible:outline-2 focus-visible:outline-[#78B943]"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          className="lg:hidden border-t border-[#07552F]/10 bg-white px-4 py-4 space-y-2"
          aria-label="Navigation mobile"
        >
          {[{ label: 'Accueil', view: 'home' as RouteView }, ...NAV_ITEMS].map((item) => {
            const active = isNavActive(item.view);
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleLink(item.view)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-[15px] font-medium transition-colors flex items-center justify-between ${
                  active
                    ? 'bg-[#E6F0D7]/70 text-[#07552F]'
                    : 'text-[#14221B] hover:bg-[#F8F7F2]'
                }`}
              >
                <span>{item.label}</span>
                {active && <span className="text-xs text-[#07552F]">Page active</span>}
              </button>
            );
          })}

          <div className="pt-3 mt-2 border-t border-[#07552F]/10 space-y-2">
            {authReady && !user && (
              <>
                <button
                  type="button"
                  onClick={() => handleLink('connexion')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-[15px] font-medium text-[#07552F] hover:bg-[#F8F7F2] flex items-center gap-2.5"
                >
                  <User className="w-4 h-4" />
                  <span>Se connecter</span>
                </button>
                <GoogleSignInButton
                  label="Se connecter avec Google"
                  loading={signingIn}
                  onClick={() => void handleGoogleSignIn()}
                  variant="outline"
                  className="w-full"
                />
              </>
            )}

            {authReady && user && (
              <div className="space-y-1">
                <div className="flex items-center gap-3 px-3 py-2 mb-1 bg-[#F8F7F2] rounded-xl">
                  {photoURL ? (
                    <img
                      src={photoURL}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-[#E6F0D7] shrink-0"
                    />
                  ) : (
                    <span className="w-9 h-9 rounded-full bg-[#07552F] text-[#E6F0D7] flex items-center justify-center text-sm font-semibold shrink-0">
                      {initial}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#14221B] truncate">{displayName}</p>
                    <p className="text-xs text-[#4E6056] truncate">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleLink('compte')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#14221B] hover:bg-[#F8F7F2] flex items-center gap-2.5"
                >
                  <User className="w-4 h-4 text-[#07552F]" />
                  <span>Mon compte</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLink('mes-commandes')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#14221B] hover:bg-[#F8F7F2] flex items-center gap-2.5"
                >
                  <Package className="w-4 h-4 text-[#07552F]" />
                  <span>Mes commandes</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#B42318] hover:bg-[#FEF3F2] flex items-center gap-2.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Se déconnecter</span>
                </button>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
