import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, ShieldCheck, ShoppingBag, User } from 'lucide-react';
import { formatGoogleAuthError, useAuth } from '../contexts/AuthContext';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { RouteView } from '../types';

interface LoginPageProps {
  title?: string;
  subtitle?: string;
  redirectTo?: RouteView;
  onNavigate: (view: RouteView, slug?: string) => void;
}

export function LoginPage({
  title = 'Connectez-vous à Coliaque.ma',
  subtitle = 'Accédez à votre compte client, retrouvez vos commandes passées et profitez d’une commande plus rapide partout au Maroc.',
  redirectTo = 'compte',
  onNavigate,
}: LoginPageProps) {
  const { user, authReady, authError, clearAuthError, signInWithGoogle } = useAuth();
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authReady && user) {
      onNavigate(redirectTo);
    }
  }, [authReady, user, redirectTo, onNavigate]);

  const handleLogin = async () => {
    setError('');
    clearAuthError();
    setSigningIn(true);
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) {
        onNavigate(redirectTo);
      }
    } catch (err) {
      const message = formatGoogleAuthError(err);
      if (message) {
        setError(message);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const displayError = error || authError;

  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 gap-3 text-[#07552F]">
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="text-sm font-medium">Vérification de votre session...</p>
      </div>
    );
  }

  return (
    <div className="page-enter max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#4E6056] hover:text-[#07552F] transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Retour à l’accueil</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#07552F]/15 bg-white shadow-sm">
        {/* Left brand panel */}
        <div className="lg:col-span-5 bg-[#07552F] text-white p-8 sm:p-10 flex flex-col justify-between gap-10">
          <div>
            <p className="text-sm text-[#A8DF76] font-medium">Espace client · Coliaque.ma</p>
            <h1 className="mt-3 font-display text-3xl sm:text-[2.1rem] font-semibold leading-tight text-white">
              Le sans gluten, autrement !
            </h1>
            <p className="mt-3 text-sm text-[#E6F0D7]/90 leading-relaxed">
              Votre compte client est créé automatiquement lors de votre première connexion avec Google. Aucun formulaire ni mot de passe à retenir.
            </p>

            <ul className="mt-7 space-y-3.5 text-sm text-[#E6F0D7]">
              <li className="flex items-start gap-2.5">
                <User className="w-4 h-4 text-[#A8DF76] shrink-0 mt-0.5" />
                <span>Profil sécurisé synchronisé avec votre compte Google</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#A8DF76] shrink-0 mt-0.5" />
                <span>Suivi et historique de toutes vos commandes au Maroc</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#A8DF76] shrink-0 mt-0.5" />
                <span>Coordonnées préremplies lors de vos prochains achats</span>
              </li>
            </ul>
          </div>

          <div className="pt-6 border-t border-white/15 flex items-center gap-2.5 text-xs text-[#E6F0D7]/85">
            <ShieldCheck className="w-4 h-4 text-[#A8DF76] shrink-0" />
            <span>Authentification Google uniquement · Données protégées</span>
          </div>
        </div>

        {/* Right sign-in panel */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-6">
          <div className="space-y-2 max-w-md">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
              {title}
            </h2>
            <p className="text-sm text-[#4E6056] leading-relaxed">{subtitle}</p>
          </div>

          <div className="max-w-md space-y-4">
            <GoogleSignInButton
              label="Se connecter avec Google"
              loading={signingIn}
              onClick={() => void handleLogin()}
              variant="outline"
              className="w-full"
            />

            {displayError && (
              <p
                className="text-xs font-medium text-[#B42318] bg-[#FEF3F2] border border-[#FDA29B]/60 p-3 rounded-lg"
                role="alert"
              >
                {displayError}
              </p>
            )}

            <div className="bg-[#F8F7F2] border border-[#07552F]/10 rounded-xl p-4 text-xs text-[#4E6056] leading-relaxed">
              <strong className="text-[#14221B]">Méthode unique et sécurisée :</strong> Coliaque.ma utilise exclusivement la connexion Google via Firebase Authentication. Aucune inscription par mot de passe ou téléphone n’est proposée.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
