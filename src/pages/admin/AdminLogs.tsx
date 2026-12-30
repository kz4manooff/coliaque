import { useEffect, useMemo, useState } from 'react';
import { Loader2, Search, ShieldCheck } from 'lucide-react';
import { subscribeAdminLogs } from '../../services/firestoreService';
import { AdminLogRecord } from '../../types';
import { formatOrderDate } from '../../utils/format';

interface AdminLogsProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function AdminLogs({ onNotify }: AdminLogsProps) {
  const [logs, setLogs] = useState<AdminLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [colFilter, setColFilter] = useState('all');

  useEffect(() => {
    const unsub = subscribeAdminLogs(
      (list) => {
        setLogs(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        onNotify('error', err.message || 'Impossible de charger le journal.');
      }
    );
    return unsub;
  }, [onNotify]);

  const collections = useMemo(() => {
    return Array.from(new Set(logs.map((l) => l.targetCollection))).sort();
  }, [logs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      const matchCol = colFilter === 'all' || l.targetCollection === colFilter;
      const matchSearch =
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.targetId.toLowerCase().includes(q) ||
        l.targetCollection.toLowerCase().includes(q) ||
        l.adminUid.toLowerCase().includes(q);
      return matchCol && matchSearch;
    });
  }, [logs, search, colFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
          Journal d’activité admin
        </h1>
        <p className="text-sm text-[#4E6056] mt-1">
          Historique immuable (ajout seul) des opérations effectuées depuis le panneau d’administration.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#07552F]/10 p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-[#4E6056] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrer par action, ID document ou UID admin..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={colFilter}
            onChange={(e) => setColFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          >
            <option value="all">Toutes les collections</option>
            {collections.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#07552F]/10 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#4E6056] flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#07552F]" />
            <span>Chargement du journal...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#4E6056]">
            Aucune action enregistrée pour le moment.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F7F2] text-xs text-[#4E6056]">
                <tr>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Action</th>
                  <th className="px-5 py-3 font-medium">Collection</th>
                  <th className="px-5 py-3 font-medium">Document</th>
                  <th className="px-5 py-3 font-medium">Admin UID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#07552F]/10">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F8F7F2]/50">
                    <td className="px-5 py-3 text-[#4E6056] whitespace-nowrap">
                      {formatOrderDate(log.timestamp)}
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#07552F] bg-[#E6F0D7] px-2 py-0.5 rounded">
                        <ShieldCheck className="w-3 h-3" />
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[#14221B] font-mono text-xs">
                      {log.targetCollection}
                    </td>
                    <td className="px-5 py-3 text-[#4E6056] font-mono text-xs">
                      {log.targetId}
                    </td>
                    <td className="px-5 py-3 text-[#4E6056] font-mono text-xs truncate max-w-[160px]">
                      {log.adminUid}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
