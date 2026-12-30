import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Loader2, RefreshCw, Search, ShieldAlert, UserX } from 'lucide-react';
import { adminListUsers, adminUpdateUserStatus } from '../../services/firestoreService';
import { UserProfileRecord } from '../../types';
import { formatOrderDate } from '../../utils/format';

interface AdminUsersProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function AdminUsers({ onNotify }: AdminUsersProps) {
  const [users, setUsers] = useState<UserProfileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await adminListUsers();
      list.sort((a, b) => new Date(b.lastLoginAt || b.createdAt).getTime() - new Date(a.lastLoginAt || a.createdAt).getTime());
      setUsers(list);
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error ? err.message : 'Impossible de charger les clients.'
      );
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchSearch =
        !q ||
        (u.displayName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.phoneNumber || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || u.accountStatus === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [users, search, statusFilter]);

  const handleToggleStatus = async (user: UserProfileRecord) => {
    const nextStatus = user.accountStatus === 'suspended' ? 'active' : 'suspended';
    setUpdatingUid(user.uid);
    try {
      await adminUpdateUserStatus(user.uid, nextStatus);
      setUsers((prev) =>
        prev.map((u) => (u.uid === user.uid ? { ...u, accountStatus: nextStatus } : u))
      );
      onNotify(
        'success',
        nextStatus === 'active'
          ? `Compte de ${user.displayName || user.email} réactivé.`
          : `Compte de ${user.displayName || user.email} suspendu.`
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Mise à jour impossible.');
    } finally {
      setUpdatingUid(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
            Clients inscrits
          </h1>
          <p className="text-sm text-[#4E6056] mt-1">
            Consultez les comptes Google synchronisés dans Firestore et gérez leur statut.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadUsers()}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white border border-[#07552F]/20 text-[#07552F] hover:bg-[#E6F0D7]/50 self-start"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualiser</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#07552F]/10 p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-[#4E6056] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, e-mail ou téléphone..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'suspended')}
            className="w-full px-3 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          >
            <option value="all">Tous les comptes</option>
            <option value="active">Actifs uniquement</option>
            <option value="suspended">Suspendus uniquement</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#07552F]/10 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#4E6056] flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#07552F]" />
            <span>Chargement des utilisateurs...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#4E6056]">
            Aucun client trouvé.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F7F2] text-xs text-[#4E6056]">
                <tr>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Téléphone</th>
                  <th className="px-5 py-3 font-medium">Inscription</th>
                  <th className="px-5 py-3 font-medium">Dernière connexion</th>
                  <th className="px-5 py-3 font-medium">Statut</th>
                  <th className="px-5 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#07552F]/10">
                {filtered.map((u) => {
                  const isSuspended = u.accountStatus === 'suspended';
                  return (
                    <tr key={u.uid} className="hover:bg-[#F8F7F2]/50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          {u.photoURL ? (
                            <img
                              src={u.photoURL}
                              alt={u.displayName || u.email}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-full object-cover border border-[#07552F]/10 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-[#E6F0D7] text-[#07552F] flex items-center justify-center text-xs font-bold shrink-0">
                              {(u.displayName || u.email || 'C')[0].toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-[#14221B] truncate">
                              {u.displayName || 'Sans nom'}
                            </p>
                            <p className="text-xs text-[#4E6056] truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-[#4E6056] tabular-nums whitespace-nowrap">
                        {u.phoneNumber || '—'}
                      </td>
                      <td className="px-5 py-3 text-[#4E6056] whitespace-nowrap">
                        {formatOrderDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-3 text-[#4E6056] whitespace-nowrap">
                        {formatOrderDate(u.lastLoginAt)}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                            isSuspended
                              ? 'bg-[#FEF3F2] text-[#B42318]'
                              : 'bg-[#E6F0D7] text-[#07552F]'
                          }`}
                        >
                          {isSuspended ? (
                            <>
                              <ShieldAlert className="w-3 h-3" />
                              <span>Suspendu</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Actif</span>
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          disabled={updatingUid === u.uid}
                          onClick={() => void handleToggleStatus(u)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-50 ${
                            isSuspended
                              ? 'border-[#07552F]/25 text-[#07552F] hover:bg-[#E6F0D7]'
                              : 'border-[#FDA29B] text-[#B42318] hover:bg-[#FEF3F2]'
                          }`}
                        >
                          {updatingUid === u.uid ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <UserX className="w-3.5 h-3.5" />
                          )}
                          <span>{isSuspended ? 'Réactiver' : 'Suspendre'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
