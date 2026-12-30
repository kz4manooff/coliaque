import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Loader2, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import {
  adminAddAdmin,
  adminListAdmins,
  adminListUsers,
  adminRemoveAdmin,
} from '../../services/firestoreService';
import { AdminRecord, UserProfileRecord } from '../../types';
import { formatOrderDate } from '../../utils/format';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';

interface AdminAdminsProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function AdminAdmins({ onNotify }: AdminAdminsProps) {
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [users, setUsers] = useState<UserProfileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [adding, setAdding] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<AdminRecord | null>(null);
  const [removing, setRemoving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [a, u] = await Promise.all([adminListAdmins(), adminListUsers()]);
      setAdmins(a);
      setUsers(u);
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error ? err.message : 'Erreur lors du chargement des comptes.'
      );
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!uid.trim() || !email.trim()) {
      onNotify('error', 'Veuillez renseigner l’UID Firebase et l’e-mail.');
      return;
    }
    setAdding(true);
    try {
      await adminAddAdmin({ uid, email, displayName });
      setUid('');
      setEmail('');
      setDisplayName('');
      onNotify('success', 'Administrateur ajouté à la liste sécurisée.');
      await loadData();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Ajout impossible.');
    } finally {
      setAdding(false);
    }
  };

  const handleGrantUser = async (user: UserProfileRecord) => {
    try {
      await adminAddAdmin({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      });
      onNotify('success', `${user.email} est désormais administrateur.`);
      await loadData();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Autorisation impossible.');
    }
  };

  const handleRemove = async () => {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      await adminRemoveAdmin(removeTarget.uid);
      setRemoveTarget(null);
      onNotify('success', 'Droits administrateur révoqués.');
      await loadData();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Révocation impossible.');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
          Administrateurs & sécurité
        </h1>
        <p className="text-sm text-[#4E6056] mt-1">
          Seuls les comptes autorisés côté serveur peuvent accéder à /#admin-controle et modifier la base Firestore ou Firebase Storage.
        </p>
      </div>

      <div className="bg-[#E6F0D7]/60 border border-[#07552F]/15 rounded-xl p-5 flex items-start gap-3 text-sm text-[#07552F]">
        <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Autorisation administrateur vérifiée côté serveur</p>
          <p className="mt-0.5 text-[#4E6056]">
            La liste d’autorisation n’est jamais exposée publiquement sur le site vitrine.
          </p>
        </div>
      </div>

      {/* Add admin by UID */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-2xl border border-[#07552F]/10 p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-[#07552F]">
          Autoriser un nouvel administrateur
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={uid}
            onChange={(e) => setUid(e.target.value)}
            placeholder="UID Firebase Auth"
            className="px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-mail Google vérifié"
            className="px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
          />
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Nom complet (optionnel)"
            className="px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={adding}
          className="inline-flex items-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-4 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-60"
        >
          {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          <span>Ajouter à la liste</span>
        </button>
      </form>

      {/* Current allowlist */}
      <div className="bg-white rounded-2xl border border-[#07552F]/10 overflow-hidden">
        <div className="px-6 py-4 border-b border-[#07552F]/10">
          <h2 className="font-display text-lg font-semibold text-[#07552F]">
            Liste d’autorisation Firestore (/admins)
          </h2>
        </div>
        {loading ? (
          <div className="p-8 text-center text-sm text-[#4E6056]">Chargement...</div>
        ) : admins.length === 0 ? (
          <div className="p-8 text-sm text-[#4E6056]">
            Aucun administrateur secondaire enregistré. Le compte principal reste actif.
          </div>
        ) : (
          <ul className="divide-y divide-[#07552F]/10">
            {admins.map((a) => (
              <li key={a.uid} className="px-6 py-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-semibold text-[#14221B]">{a.email}</p>
                  <p className="text-xs text-[#4E6056]">
                    {a.displayName ? `${a.displayName} · ` : ''}UID : {a.uid} · Ajouté le{' '}
                    {formatOrderDate(a.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRemoveTarget(a)}
                  className="p-2 text-[#B42318] hover:bg-[#FEF3F2] rounded-lg"
                  aria-label={`Révoquer ${a.email}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Registered Google users */}
      <div className="bg-white rounded-2xl border border-[#07552F]/10 overflow-hidden">
        <div className="px-6 py-4 border-b border-[#07552F]/10">
          <h2 className="font-display text-lg font-semibold text-[#07552F]">
            Utilisateurs Google connectés (/users)
          </h2>
        </div>
        {users.length === 0 ? (
          <div className="p-8 text-sm text-[#4E6056]">Aucun client enregistré pour l’instant.</div>
        ) : (
          <ul className="divide-y divide-[#07552F]/10">
            {users.map((u) => {
              const alreadyAdmin = admins.some((a) => a.uid === u.uid);
              return (
                <li key={u.uid} className="px-6 py-3.5 flex items-center justify-between gap-4 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-[#14221B] truncate">
                      {u.displayName || u.email}
                    </p>
                    <p className="text-xs text-[#4E6056] truncate">
                      {u.email} · UID : {u.uid}
                    </p>
                  </div>
                  {alreadyAdmin ? (
                    <span className="text-xs font-semibold text-[#07552F] shrink-0">
                      Administrateur
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleGrantUser(u)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#E6F0D7] text-[#07552F] hover:bg-[#07552F] hover:text-white transition-colors shrink-0"
                    >
                      Promouvoir admin
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Révoquer cet administrateur ?"
        description={`Le compte ${removeTarget?.email || ''} perdra immédiatement l’accès au tableau de bord /#admin-controle.`}
        confirmLabel="Révoquer"
        busy={removing}
        onConfirm={() => void handleRemove()}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  );
}
