import { useEffect, useMemo, useState } from 'react';
import { Eye, Loader2, Search, Trash2, X } from 'lucide-react';
import {
  adminDeleteOrder,
  adminUpdateOrderStatus,
  subscribeAllOrdersAdmin,
} from '../../services/firestoreService';
import { getOrderStatusLabel } from '../../data/delivery';
import { ManagedOrderStatus, OrderRecord, PaymentStatus } from '../../types';
import { formatDH, formatOrderDate } from '../../utils/format';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';

interface AdminOrdersProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

const STATUS_OPTIONS: { value: ManagedOrderStatus; label: string }[] = [
  { value: 'en_attente', label: 'En attente' },
  { value: 'confirmee', label: 'Confirmée' },
  { value: 'expediee', label: 'Expédiée' },
  { value: 'livree', label: 'Livrée' },
  { value: 'annulee', label: 'Annulée' },
];

const PAYMENT_OPTIONS: { value: PaymentStatus; label: string }[] = [
  { value: 'en_attente', label: 'À encaisser' },
  { value: 'paye', label: 'Payé' },
  { value: 'echoue', label: 'Échoué' },
  { value: 'rembourse', label: 'Remboursé' },
];

export function AdminOrders({ onNotify }: AdminOrdersProps) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ManagedOrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OrderRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    const unsub = subscribeAllOrdersAdmin(
      (list) => {
        setOrders(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        onNotify(
          'error',
          err instanceof Error ? err.message : 'Erreur lors du chargement des commandes.'
        );
      }
    );
    return unsub;
  }, [onNotify]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchSearch =
        !q ||
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [orders, search, statusFilter]);

  const handleStatusChange = async (
    order: OrderRecord,
    nextStatus: ManagedOrderStatus,
    nextPayment?: PaymentStatus
  ) => {
    const id = order.id || order.orderCode;
    setUpdatingId(id);
    try {
      await adminUpdateOrderStatus(id, nextStatus, nextPayment);
      if (selectedOrder && (selectedOrder.id || selectedOrder.orderCode) === id) {
        setSelectedOrder({
          ...selectedOrder,
          status: nextStatus,
          paymentStatus: nextPayment || selectedOrder.paymentStatus,
        });
      }
      onNotify(
        'success',
        nextPayment
          ? 'Statut de paiement mis à jour.'
          : `Statut mis à jour : ${getOrderStatusLabel(nextStatus)}.`
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Mise à jour impossible.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id || deleteTarget.orderCode;
    setDeleting(true);
    try {
      await adminDeleteOrder(id);
      setDeleteTarget(null);
      if (selectedOrder && (selectedOrder.id || selectedOrder.orderCode) === id) {
        setSelectedOrder(null);
      }
      onNotify('success', 'Commande supprimée.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
          Gestion des commandes
        </h1>
        <p className="text-sm text-[#4E6056] mt-1">
          Suivez les commandes en paiement à la livraison et mettez à jour leur statut.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#07552F]/10 p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-[#4E6056] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par numéro, client, ville ou téléphone..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ManagedOrderStatus)}
            className="w-full px-3 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          >
            <option value="all">Tous les statuts</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#07552F]/10 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#4E6056] flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#07552F]" />
            <span>Chargement des commandes...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#4E6056]">
            Aucune commande ne correspond à votre recherche.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F7F2] text-xs text-[#4E6056]">
                <tr>
                  <th className="px-5 py-3 font-medium">Référence</th>
                  <th className="px-5 py-3 font-medium">Client & téléphone</th>
                  <th className="px-5 py-3 font-medium">Ville</th>
                  <th className="px-5 py-3 font-medium">Statut</th>
                  <th className="px-5 py-3 font-medium">Paiement</th>
                  <th className="px-5 py-3 font-medium text-right">Total</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#07552F]/10">
                {filtered.map((order) => {
                  const id = order.id || order.orderCode;
                  return (
                    <tr key={id} className="hover:bg-[#F8F7F2]/50">
                      <td className="px-5 py-3 whitespace-nowrap">
                        <p className="font-semibold text-[#07552F] tabular-nums">
                          {order.orderCode}
                        </p>
                        <p className="text-xs text-[#4E6056]">
                          {formatOrderDate(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-[#14221B]">{order.customerName}</p>
                        <p className="text-xs text-[#4E6056] tabular-nums">{order.phone}</p>
                      </td>
                      <td className="px-5 py-3 text-[#4E6056] whitespace-nowrap">{order.city}</td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        <select
                          disabled={updatingId === id}
                          value={order.status}
                          onChange={(e) =>
                            void handleStatusChange(order, e.target.value as ManagedOrderStatus)
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-xs font-semibold text-[#07552F] focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        <select
                          disabled={updatingId === id}
                          value={order.paymentStatus || 'en_attente'}
                          onChange={(e) =>
                            void handleStatusChange(
                              order,
                              order.status as ManagedOrderStatus,
                              e.target.value as PaymentStatus
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-[#07552F]/15 bg-white text-xs font-medium text-[#14221B] focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                        >
                          {PAYMENT_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums text-[#07552F] whitespace-nowrap">
                        {formatDH(order.total)}
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="p-2 text-[#07552F] hover:bg-[#E6F0D7] rounded-lg"
                            aria-label={`Voir ${order.orderCode}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(order)}
                            className="p-2 text-[#B42318] hover:bg-[#FEF3F2] rounded-lg"
                            aria-label={`Supprimer ${order.orderCode}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order detail modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#14221B]/50 backdrop-blur-[2px]" onClick={() => setSelectedOrder(null)} />
          <div className="relative z-10 w-full max-w-xl max-h-[90vh] bg-white rounded-2xl border border-[#07552F]/15 shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-[#07552F]/10 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#07552F] tabular-nums">
                Commande {selectedOrder.orderCode}
              </h2>
              <button type="button" onClick={() => setSelectedOrder(null)} className="p-1 text-[#4E6056]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <dl className="grid grid-cols-2 gap-4 pb-4 border-b border-[#07552F]/10">
                <div>
                  <dt className="text-xs text-[#4E6056]">Client</dt>
                  <dd className="font-semibold text-[#14221B]">{selectedOrder.customerName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#4E6056]">Téléphone</dt>
                  <dd className="font-semibold tabular-nums text-[#14221B]">{selectedOrder.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#4E6056]">Ville</dt>
                  <dd className="text-[#14221B]">{selectedOrder.city}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#4E6056]">Statut actuel</dt>
                  <dd className="font-semibold text-[#07552F]">
                    {getOrderStatusLabel(selectedOrder.status)}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-[#4E6056]">Adresse de livraison</dt>
                  <dd className="text-[#14221B]">
                    {selectedOrder.shippingAddress || `${selectedOrder.address} — ${selectedOrder.city}`}
                  </dd>
                </div>
                {selectedOrder.notes && (
                  <div className="col-span-2">
                    <dt className="text-xs text-[#4E6056]">Instructions</dt>
                    <dd className="text-[#4E6056]">{selectedOrder.notes}</dd>
                  </div>
                )}
              </dl>

              <div>
                <h3 className="font-semibold text-[#14221B] mb-2">Articles commandés</h3>
                <ul className="divide-y divide-[#07552F]/10">
                  {selectedOrder.items.map((item) => (
                    <li key={item.productId} className="py-2 flex justify-between gap-4">
                      <span className="text-[#4E6056]">
                        {item.name} ({item.weight}) × {item.quantity}
                      </span>
                      <span className="font-medium tabular-nums text-[#14221B]">
                        {formatDH(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                  <li className="py-2 flex justify-between gap-4">
                    <span className="text-[#4E6056]">Livraison</span>
                    <span className="tabular-nums text-[#14221B]">
                      {selectedOrder.shippingFee === 0
                        ? 'Offerte'
                        : formatDH(selectedOrder.shippingFee)}
                    </span>
                  </li>
                  <li className="pt-3 flex justify-between gap-4 text-base font-semibold text-[#07552F]">
                    <span>Total TTC</span>
                    <span className="tabular-nums">{formatDH(selectedOrder.total)}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette commande ?"
        description={`La commande « ${deleteTarget?.orderCode || ''} » sera supprimée de Firestore.`}
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
