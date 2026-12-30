import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Loader2, Mail, MailOpen, Trash2 } from 'lucide-react';
import {
  adminDeleteContactMessage,
  adminUpdateContactMessageStatus,
  subscribeContactMessagesAdmin,
} from '../../services/firestoreService';
import { ContactMessageRecord, ContactMessageStatus } from '../../types';
import { formatOrderDate } from '../../utils/format';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';

interface AdminMessagesProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

const STATUS_BADGES: Record<ContactMessageStatus, { label: string; cls: string }> = {
  nouveau: { label: 'Nouveau', cls: 'bg-[#FEF0C7] text-[#B54708]' },
  lu: { label: 'Lu', cls: 'bg-[#E6F0D7] text-[#07552F]' },
  traite: { label: 'Traité', cls: 'bg-[#F2EFE6] text-[#4E6056]' },
};

export function AdminMessages({ onNotify }: AdminMessagesProps) {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | ContactMessageStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessageRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const unsub = subscribeContactMessagesAdmin(
      (list) => {
        setMessages(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        onNotify('error', err.message || 'Erreur lors du chargement des messages.');
      }
    );
    return unsub;
  }, [onNotify]);

  const filtered = useMemo(() => {
    return filter === 'all' ? messages : messages.filter((m) => m.status === filter);
  }, [messages, filter]);

  const handleStatus = async (msg: ContactMessageRecord, status: ContactMessageStatus) => {
    setBusyId(msg.id);
    try {
      await adminUpdateContactMessageStatus(msg.id, status);
      onNotify(
        'success',
        status === 'lu' ? 'Message marqué comme lu.' : 'Message marqué comme traité.'
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Mise à jour impossible.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDeleteContactMessage(deleteTarget.id);
      setDeleteTarget(null);
      onNotify('success', 'Message supprimé.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
            Messages clients
          </h1>
          <p className="text-sm text-[#4E6056] mt-1">
            Demandes reçues en temps réel depuis le formulaire de contact / support livraison.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `Tous (${messages.length})` },
              {
                id: 'nouveau',
                label: `Nouveaux (${messages.filter((m) => m.status === 'nouveau').length})`,
              },
              { id: 'lu', label: 'Lus' },
              { id: 'traite', label: 'Traités' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-[#07552F] text-white'
                  : 'bg-white border border-[#07552F]/15 text-[#4E6056] hover:text-[#07552F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-[#07552F]/10 p-10 flex items-center justify-center gap-2 text-sm text-[#4E6056]">
          <Loader2 className="w-4 h-4 animate-spin text-[#07552F]" />
          <span>Chargement des messages...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#07552F]/10 p-12 text-center text-sm text-[#4E6056]">
          Aucun message dans cette boîte.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((msg) => {
            const badge = STATUS_BADGES[msg.status] || STATUS_BADGES.nouveau;
            const busy = busyId === msg.id;
            return (
              <div
                key={msg.id}
                className="bg-white rounded-2xl border border-[#07552F]/10 p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <h3 className="font-semibold text-[#14221B]">
                      {msg.subject || 'Support client'}
                    </h3>
                    <span className="text-xs text-[#4E6056]">
                      · {formatOrderDate(msg.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {msg.status === 'nouveau' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleStatus(msg, 'lu')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#07552F]/20 text-[#07552F] hover:bg-[#E6F0D7] disabled:opacity-50"
                      >
                        <MailOpen className="w-3.5 h-3.5" />
                        <span>Marquer lu</span>
                      </button>
                    )}
                    {msg.status !== 'traite' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleStatus(msg, 'traite')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#07552F] hover:bg-[#053E22] text-white disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Traité</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(msg)}
                      className="p-1.5 rounded-lg text-[#B42318] hover:bg-[#FEF3F2]"
                      aria-label="Supprimer le message"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[#4E6056]">
                  <span className="font-medium text-[#14221B]">{msg.name}</span>
                  <a
                    href={`mailto:${msg.email}`}
                    className="inline-flex items-center gap-1 text-[#07552F] hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{msg.email}</span>
                  </a>
                </div>

                <p className="text-sm text-[#4E6056] whitespace-pre-line leading-relaxed bg-[#F8F7F2] rounded-xl p-4">
                  {msg.message}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer ce message ?"
        description={`Le message de « ${deleteTarget?.name || ''} » sera supprimé définitivement.`}
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
