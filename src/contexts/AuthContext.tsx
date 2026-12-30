import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  browserLocalPersistence,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { UserProfileRecord } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfileRecord | null;
  authReady: boolean;
  isAdmin: boolean;
  adminCheckLoading: boolean;
  signInWithGoogle: () => Promise<User>;
  logout: () => Promise<void>;
  refreshAdminStatus: () => Promise<boolean>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function tsToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export function formatGoogleAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const msg = error instanceof Error ? error.message : String(error || '');

  if (code === 'auth/popup-closed-by-user' || msg.includes('popup-closed-by-user')) {
    return '';
  }
  if (code === 'auth/cancelled-popup-request' || msg.includes('cancelled-popup-request')) {
    return '';
  }
  if (code === 'auth/popup-blocked' || msg.includes('popup-blocked')) {
    return 'La fenêtre de connexion Google a été bloquée par votre navigateur. Veuillez autoriser les pop-ups pour Coliaque.ma et réessayer.';
  }
  if (code === 'auth/network-request-failed' || msg.includes('network-request-failed')) {
    return 'Problème de connexion réseau. Vérifiez votre accès Internet puis réessayez.';
  }
  if (code === 'auth/unauthorized-domain' || msg.includes('unauthorized-domain')) {
    const hostname =
      typeof window !== 'undefined' && window.location.hostname
        ? window.location.hostname
        : 'ce domaine';
    const projectId = auth.app.options.projectId || '';
    console.error('[Firebase Auth] Unauthorized domain:', {
      code,
      hostname,
      projectId,
      authDomain: auth.app.options.authDomain,
    });
    return projectId
      ? `Le domaine « ${hostname} » n’est pas autorisé dans Firebase Authentication pour le projet « ${projectId} ». Ajoutez-le dans Firebase Console → Authentication → Settings → Authorized domains.`
      : `Le domaine « ${hostname} » n’est pas autorisé dans Firebase Authentication. Ajoutez-le dans Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return 'Un compte existe déjà avec cette adresse e-mail. Connectez-vous avec Google.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Trop de tentatives récentes. Veuillez patienter quelques instants avant de réessayer.';
  }
  return 'La connexion avec Google a échoué. Veuillez réessayer.';
}

const inFlightProfileSyncs = new Map<string, Promise<UserProfileRecord | null>>();

function buildFallbackProfile(user: User): UserProfileRecord {
  return {
    uid: user.uid,
    displayName: (user.displayName || '').slice(0, 120),
    email: (user.email || '').slice(0, 180),
    photoURL: (user.photoURL || '').slice(0, 500),
    phoneNumber: '',
    preferences: { newsletterOptIn: false, language: 'fr' },
    role: 'customer',
    accountStatus: 'active',
    createdAt: user.metadata.creationTime || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastLoginAt: user.metadata.lastSignInTime || new Date().toISOString(),
  };
}

function mapDocToProfile(
  user: User,
  data: Record<string, unknown>
): UserProfileRecord {
  const prefs =
    data.preferences && typeof data.preferences === 'object'
      ? (data.preferences as { newsletterOptIn?: boolean; language?: string })
      : undefined;
  return {
    uid: user.uid,
    displayName: String(data.displayName ?? user.displayName ?? ''),
    email: String(data.email ?? user.email ?? ''),
    photoURL: String(data.photoURL ?? user.photoURL ?? ''),
    phoneNumber: typeof data.phoneNumber === 'string' ? data.phoneNumber : '',
    preferences: prefs,
    role: 'customer',
    accountStatus: data.accountStatus === 'suspended' ? 'suspended' : 'active',
    createdAt: tsToIso(data.createdAt),
    updatedAt: data.updatedAt ? tsToIso(data.updatedAt) : undefined,
    lastLoginAt: tsToIso(data.lastLoginAt),
  };
}

async function performUserProfileSync(user: User): Promise<UserProfileRecord | null> {
  if (!user.emailVerified || !user.email) return null;

  const userRef = doc(db, 'users', user.uid);
  const cleanName = (user.displayName || '').slice(0, 120);
  const cleanEmail = user.email.slice(0, 180);
  const cleanPhoto = (user.photoURL || '').slice(0, 500);

  try {
    // Ensure fresh Auth ID token is ready before Firestore evaluates security rules
    await user.getIdToken();

    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      try {
        await setDoc(userRef, {
          uid: user.uid,
          displayName: cleanName,
          email: cleanEmail,
          photoURL: cleanPhoto,
          role: 'customer',
          accountStatus: 'active',
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        });
      } catch (createErr) {
        // Handle rare cross-tab create race: if doc now exists, update instead
        const recheck = await getDoc(userRef);
        if (recheck.exists()) {
          const data = recheck.data() as Record<string, unknown>;
          const patch: Record<string, unknown> = {
            displayName: cleanName,
            photoURL: cleanPhoto,
            lastLoginAt: serverTimestamp(),
          };
          if (!('accountStatus' in data)) {
            patch.accountStatus = 'active';
          }
          await updateDoc(userRef, patch);
        } else {
          throw createErr;
        }
      }
    } else {
      const existingData = existingSnap.data() as Record<string, unknown>;
      const patch: Record<string, unknown> = {
        displayName: cleanName,
        photoURL: cleanPhoto,
        lastLoginAt: serverTimestamp(),
      };
      if (!('accountStatus' in existingData)) {
        patch.accountStatus = 'active';
      }
      await updateDoc(userRef, patch);
    }

    const refreshed = await getDoc(userRef);
    if (!refreshed.exists()) return buildFallbackProfile(user);
    return mapDocToProfile(user, refreshed.data() as Record<string, unknown>);
  } catch (err) {
    console.error('User profile sync error:', err);
    return buildFallbackProfile(user);
  }
}

function syncUserProfile(user: User): Promise<UserProfileRecord | null> {
  const existingPromise = inFlightProfileSyncs.get(user.uid);
  if (existingPromise) {
    return existingPromise;
  }
  const nextPromise = performUserProfileSync(user).finally(() => {
    inFlightProfileSyncs.delete(user.uid);
  });
  inFlightProfileSyncs.set(user.uid, nextPromise);
  return nextPromise;
}

async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  try {
    // Primary source: Firebase Auth custom claim assigned by trusted backend
    const tokenResult = await user.getIdTokenResult();
    if (tokenResult.claims.admin === true) {
      return true;
    }
  } catch {
    // Continue to server-enforced fallback checks
  }
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    // If permission denied checking own allowlist doc, treat as non-admin safely
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      return false;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(true);

  const verifyAdmin = useCallback(async (u: User | null) => {
    setAdminCheckLoading(true);
    try {
      const allowed = await checkIsUserAdmin(u);
      setIsAdmin(allowed);
      return allowed;
    } finally {
      setAdminCheckLoading(false);
    }
  }, []);

  useEffect(() => {
    // Ensure persistent login across browser refreshes
    void setPersistence(auth, browserLocalPersistence).catch(() => {
      // Fallback to default SDK persistence if storage is restricted
    });

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const [syncedProfile] = await Promise.all([
          syncUserProfile(nextUser),
          verifyAdmin(nextUser),
        ]);
        setProfile(syncedProfile);
      } else {
        setProfile(null);
        setIsAdmin(false);
        setAdminCheckLoading(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [verifyAdmin]);

  const signInWithGoogle = useCallback(async (): Promise<User> => {
    const result = await signInWithPopup(auth, googleProvider);
    const signedInUser = result.user;
    setUser(signedInUser);
    // Shares the same in-flight promise if onAuthStateChanged fired simultaneously
    const [syncedProfile] = await Promise.all([
      syncUserProfile(signedInUser),
      verifyAdmin(signedInUser),
    ]);
    setProfile(syncedProfile);
    return signedInUser;
  }, [verifyAdmin]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  }, []);

  const refreshAdminStatus = useCallback(async () => verifyAdmin(auth.currentUser), [verifyAdmin]);

  const refreshProfile = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) return;
    try {
      const snap = await getDoc(doc(db, 'users', current.uid));
      if (snap.exists()) {
        setProfile(mapDocToProfile(current, snap.data() as Record<string, unknown>));
      }
    } catch (err) {
      console.error('Refresh profile error:', err);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        adminCheckLoading,
        signInWithGoogle,
        logout,
        refreshAdminStatus,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider.');
  return ctx;
}
