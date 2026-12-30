import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Loader2, MapPin, Package, ShoppingBag } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { subscribeUserOrders } from '../services/firestoreService';
import { getOrderStatusLabel } from '../data/delivery';
import { OrderRecord, RouteView } from '../types';
import { formatDH, formatOrderDate } from '../utils/format';
import { LoginPage } from './LoginPage';

interface MyOrdersPageProps {
  onNavigate: (view: RouteView, slug?: string) => void;
  onTrackOrder: (orderCode: string) => void;
}

const STATUS_BADGE_STYLES: Record<string, string> = {
  en_attente: 'bg-[#FEF6E7] text-[#B54708] border-[#FEDF89]',
  confirmee: 'bg-[#E6F0D7] text-[#07552F] border-[#78B943]/40',
  expediee: 'bg-[#EEF4FF] text-[#1D4ED8] border-[#BFDBFE]',
  livree: 'bg-[#E6F0D7] text-[#053E22] border-[#78B943]',
  annulee: 'bg-[#FEF3F2] text-[#B42318] border-[#FDA29B]',
};

export function MyOrdersPage({ onNavigate, onTrackOrder }: MyOrdersPageProps) {
  const { user, authReady } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authReady || !user) return;
    setLoading(true);
    setError('');
    const unsub = subscribeUserOrders(
      user.uid,
      (list) => {
        setOrders(list);
        setLoading(false);
      },
      () => {
        setError('Impossible de charger vos commandes pour le moment.');
        setLoading(false);
      }
    );
    return unsub;
  }, [authReady, user]);

  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 gap-3 text-[#07552F]">
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="text-sm font-medium">Chargement de vos commandes...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginPage
        title="Connectez-vous pour voir vos commandes"
        subtitle="Retrouvez l’historique complet et le statut de livraison de toutes vos commandes Coliaque.ma."
        redirectTo="mes-commandes"
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <div className="page-enter max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('compte')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4E6056] hover:text-[#07552F] transition-colors mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Mon compte</span>
          </button>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#07552F]">
            Mes commandes
          </h1>
          <p className="mt-1.5 text-sm text-[#4E6056]">
            Historique de vos achats sans gluten liés à votre compte Google ({user.email}).
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('boutique')}
          className="inline-flex items-center justify-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors self-start sm:self-auto"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Nouvelle commande</span>
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-[#07552F]/10 p-12 flex flex-col items-center gap-3 text-[#07552F]">
          <Loader2 className="w-6 h-6 animate-spin" />
          <p className="text-sm">Récupération de vos commandes...</p>
        </div>
      ) : error ? (
        <div className="bg-[#FEF3F2] border border-[#FDA29B] text-[#B42318] rounded-xl p-5 text-sm" role="alert">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#07552F]/10 p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#E6F0D7] text-[#07552F] flex items-center justify-center mx-auto">
            <Package className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-display text-2xl font-semibold text-[#14221B]">
              Aucune commande pour le moment
            </h2>
            <p className="text-sm text-[#4E6056]">
              Vos prochaines commandes passées en étant connecté s’afficheront automatiquement ici avec leur statut de livraison.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('boutique')}
            className="inline-flex items-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-6 py-3 rounded-lg text-sm font-semibold transition-colors"
          >
            <span>Découvrir nos produits</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article
              key={order.id || order.orderCode}
              className="bg-white rounded-2xl border border-[#07552F]/10 p-6 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#07552F]/10">
                <div>
                  <p className="font-display text-lg font-semibold text-[#07552F] tabular-nums">
                    Commande {order.orderCode}
                  </p>
                  <p className="text-xs text-[#4E6056] mt-0.5">
                    Passée le {formatOrderDate(order.createdAt)} · {order.paymentMethod}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                    STATUS_BADGE_STYLES[order.status] ||
                    'bg-[#F8F7F2] text-[#14221B] border-[#07552F]/15'
                  }`}
                >
                  {getOrderStatusLabel(order.status)}
                </span>
              </div>

              <ul className="divide-y divide-[#07552F]/10 text-sm">
                {order.items.map((item) => (
                  <li
                    key={`${order.orderCode}-${item.productId}`}
                    className="py-2 flex justify-between gap-4"
                  >
                    <span className="text-[#4E6056]">
                      <strong className="text-[#14221B] font-medium">{item.name}</strong>
                      {item.weight ? ` (${item.weight})` : ''} × {item.quantity}
                    </span>
                    <span className="font-medium tabular-nums text-[#14221B] shrink-0">
                      {formatDH(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-[#07552F]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-2 text-xs text-[#4E6056]">
                  <MapPin className="w-4 h-4 text-[#07552F] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#14221B]">{order.city}</strong> — {order.address}
                  </span>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5">
                  <div className="text-right">
                    <p className="text-xs text-[#4E6056]">Total TTC</p>
                    <p className="text-lg font-semibold text-[#07552F] tabular-nums">
                      {formatDH(order.total)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTrackOrder(order.orderCode)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#07552F] hover:text-[#78B943] whitespace-nowrap transition-colors"
                  >
                    <span>Suivre</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
