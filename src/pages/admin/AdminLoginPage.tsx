import { useState } from 'react';
import { ArrowLeft, Loader2, LogOut, ShieldAlert, ShieldCheck, User } from 'lucide-react';
import { formatGoogleAuthError, useAuth } from '../../contexts/AuthContext';
import { BrandLogo } from '../../components/BrandLogo';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';

interface AdminLoginPageProps {
  onBackToSite: () => void;
  onGoToAccount?: () => void;
}

export function AdminLoginPage({ onBackToSite, onGoToAccount }: AdminLoginPageProps) {
  const { user, authReady, isAdmin, adminCheckLoading, authError, clearAuthError, signInWithGoogle, logout } = useAuth();
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setError('');
    clearAuthError();
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = formatGoogleAuthError(err);
      if (msg) {
        setError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const displayError = error || authError;

  if (!authReady || adminCheckLoading) {
    return (
      <div className="min-h-screen bg-[#F8F7F2] flex flex-col items-center justify-center p-6 gap-3 text-[#07552F]">
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="text-sm font-medium">Vérification sécurisée de votre session...</p>
      </div>
    );
  }

  // Signed in but NOT an authorized admin
  if (user && !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8F7F2] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#07552F]/15 p-8 space-y-6 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-[#FEF3F2] text-[#B42318] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-semibold text-[#14221B]">
              Accès administrateur refusé
            </h1>
            <p className="text-sm text-[#4E6056] leading-relaxed">
              Le compte <strong className="text-[#14221B]">{user.email}</strong> n’est pas autorisé à accéder au tableau de bord d’administration Coliaque.ma.
            </p>
            <p className="text-xs text-[#4E6056] bg-[#F8F7F2] rounded-lg p-3 border border-[#07552F]/10">
              Seuls les comptes figurant dans la liste sécurisée des administrateurs peuvent gérer les produits, commandes et contenus.
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            {onGoToAccount && (
              <button
                type="button"
                onClick={onGoToAccount}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-3 rounded-lg text-sm font-semibold transition-colors"
              >
                <User className="w-4 h-4" />
                <span>Accéder à mon compte client</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void logout()}
              className="w-full inline-flex items-center justify-center gap-2 border border-[#07552F]/20 bg-white hover:bg-[#F8F7F2] text-[#14221B] px-5 py-3 rounded-lg text-sm font-semibold transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Se déconnecter et changer de compte</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-[#4E6056] hover:bg-[#F8F7F2] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Retour au site public</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7F2] flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="lg:w-5/12 bg-[#07552F] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div>
          <BrandLogo variant="light" />
          <div className="mt-12 space-y-4">
            <p className="text-sm text-[#A8DF76] font-medium">Espace privé · /#admin-controle</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-white">
              Administration sécurisée Coliaque.ma
            </h1>
            <p className="text-sm text-[#E6F0D7]/90 leading-relaxed max-w-sm">
              Gérez en temps réel votre catalogue sans gluten, vos images Firebase Storage, vos recettes, vos commandes marocaines et les contenus du site.
            </p>
          </div>
        </div>
        <div className="mt-12 pt-6 border-t border-white/15 flex items-center gap-2.5 text-xs text-[#E6F0D7]/85">
          <ShieldCheck className="w-4 h-4 text-[#A8DF76] shrink-0" />
          <span>Authentification Google uniquement · Protection par règles Firebase</span>
        </div>
      </div>

      {/* Right Sign-in Card */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#07552F]/10 p-8 sm:p-10 space-y-6 shadow-sm">
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#07552F]">
              Connexion administrateur
            </h2>
            <p className="text-sm text-[#4E6056]">
              Connectez-vous avec votre compte Google autorisé. Aucun mot de passe ni connexion par téléphone n’est utilisé.
            </p>
          </div>

          <GoogleSignInButton
            label="Se connecter avec Google"
            loading={signingIn}
            onClick={() => void handleGoogleLogin()}
            variant="outline"
            className="w-full"
          />

          {displayError && (
            <p className="text-xs font-medium text-[#B42318] bg-[#FEF3F2] p-3 rounded-lg" role="alert">
              {displayError}
            </p>
          )}

          <div className="pt-4 border-t border-[#07552F]/10">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4E6056] hover:text-[#07552F] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Retourner sur www.Coliaque.ma</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
