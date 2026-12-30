import { useEffect, useMemo, useState } from 'react';
import { Check, Loader2, Star, Trash2, X } from 'lucide-react';
import {
  adminModerateReview,
  deleteProductReview,
  subscribeAllReviewsAdmin,
} from '../../services/firestoreService';
import { ReviewRecord, ReviewStatus } from '../../types';
import { formatOrderDate } from '../../utils/format';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';

interface AdminReviewsProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

const STATUS_BADGES: Record<ReviewStatus, { label: string; cls: string }> = {
  pending: { label: 'En attente', cls: 'bg-[#FEF0C7] text-[#B54708]' },
  approved: { label: 'Approuvé', cls: 'bg-[#E6F0D7] text-[#07552F]' },
  rejected: { label: 'Refusé', cls: 'bg-[#FEF3F2] text-[#B42318]' },
};

export function AdminReviews({ onNotify }: AdminReviewsProps) {
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | ReviewStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ReviewRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const unsub = subscribeAllReviewsAdmin(
      (list) => {
        setReviews(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        onNotify('error', err.message || 'Erreur lors du chargement des avis.');
      }
    );
    return unsub;
  }, [onNotify]);

  const filtered = useMemo(() => {
    return filter === 'all' ? reviews : reviews.filter((r) => r.status === filter);
  }, [reviews, filter]);

  const handleModerate = async (review: ReviewRecord, status: ReviewStatus) => {
    setBusyId(review.id);
    try {
      await adminModerateReview(review.id, status);
      onNotify(
        'success',
        status === 'approved' ? 'Avis approuvé et publié.' : 'Avis refusé.'
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Modération impossible.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProductReview(deleteTarget.id, true);
      setDeleteTarget(null);
      onNotify('success', 'Avis supprimé.');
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
            Modération des avis
          </h1>
          <p className="text-sm text-[#4E6056] mt-1">
            Validez ou refusez les avis clients avant leur publication sur les fiches produits.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `Tous (${reviews.length})` },
              {
                id: 'pending',
                label: `En attente (${reviews.filter((r) => r.status === 'pending').length})`,
              },
              { id: 'approved', label: 'Approuvés' },
              { id: 'rejected', label: 'Refusés' },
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
          <span>Chargement des avis...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#07552F]/10 p-12 text-center text-sm text-[#4E6056]">
          Aucun avis dans cette catégorie.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((review) => {
            const badge = STATUS_BADGES[review.status] || STATUS_BADGES.pending;
            const busy = busyId === review.id;
            return (
              <div
                key={review.id}
                className="bg-white rounded-2xl border border-[#07552F]/10 p-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-semibold text-[#14221B]">{review.userName}</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <span className="text-xs text-[#4E6056]">
                      Produit : <code className="text-[#07552F]">{review.productId}</code>
                    </span>
                    <span className="text-xs text-[#4E6056]">
                      · {formatOrderDate(review.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= review.rating
                            ? 'text-[#78B943] fill-[#78B943]'
                            : 'text-[#07552F]/20'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#4E6056] leading-relaxed">{review.comment}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {review.status !== 'approved' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleModerate(review, 'approved')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#07552F] hover:bg-[#053E22] text-white disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approuver</span>
                    </button>
                  )}
                  {review.status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleModerate(review, 'rejected')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[#07552F]/20 text-[#4E6056] hover:bg-[#F8F7F2] disabled:opacity-50"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Refuser</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(review)}
                    className="p-2 rounded-lg text-[#B42318] hover:bg-[#FEF3F2]"
                    aria-label="Supprimer l'avis"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cet avis ?"
        description="Cet avis client sera définitivement supprimé de Firestore."
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
