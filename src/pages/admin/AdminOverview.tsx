import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Database,
  Loader2,
  Mail,
  MessageSquareText,
  Package,
  RefreshCw,
  ShoppingBag,
  Users,
} from 'lucide-react';
import {
  adminFetchOverviewStats,
  adminListOrders,
  OverviewStats,
  seedInitialCatalogToFirestore,
} from '../../services/firestoreService';
import { getOrderStatusLabel } from '../../data/delivery';
import { OrderRecord } from '../../types';
import { formatDH, formatOrderDate } from '../../utils/format';

interface AdminOverviewProps {
  onNavigateSection: (
    section:
      | 'products'
      | 'categories'
      | 'recipes'
      | 'orders'
      | 'users'
      | 'reviews'
      | 'messages'
      | 'settings'
  ) => void;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function AdminOverview({ onNavigateSection, onNotify }: AdminOverviewProps) {
  const [stats, setStats] = useState<OverviewStats>({
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalRecipes: 0,
  });
  const [recentOrders, setRecentOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [s, orders] = await Promise.all([
        adminFetchOverviewStats(),
        adminListOrders(),
      ]);
      setStats(s);
      setRecentOrders(orders.slice(0, 6));
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error ? err.message : 'Impossible de charger les indicateurs.'
      );
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialCatalogToFirestore();
      onNotify(
        'success',
        'Catégories, recettes et paramètres par défaut importés dans Firestore. Ajoutez vos produits depuis l’onglet Produits.'
      );
      await loadData();
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error ? err.message : 'Échec de l’initialisation du catalogue.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const kpis = [
    {
      label: 'Produits',
      value: stats.totalProducts,
      icon: Package,
      section: 'products' as const,
    },
    {
      label: 'Commandes',
      value: stats.totalOrders,
      icon: ShoppingBag,
      section: 'orders' as const,
    },
    {
      label: 'Clients inscrits',
      value: stats.totalCustomers,
      icon: Users,
      section: 'users' as const,
    },
    {
      label: 'Recettes',
      value: stats.totalRecipes,
      icon: BookOpen,
      section: 'recipes' as const,
    },
    {
      label: 'Avis en attente',
      value: stats.pendingReviews ?? 0,
      icon: MessageSquareText,
      section: 'reviews' as const,
    },
    {
      label: 'Messages non lus',
      value: stats.unreadMessages ?? 0,
      icon: Mail,
      section: 'messages' as const,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
            Vue d’ensemble
          </h1>
          <p className="text-sm text-[#4E6056] mt-1">
            Activité en direct de votre boutique et plateforme Coliaque.ma.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white border border-[#07552F]/20 text-[#07552F] hover:bg-[#E6F0D7]/50 transition-colors self-start"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualiser</span>
        </button>
      </div>

      {/* One-time catalog initialization callout when Firestore is empty */}
      {!loading && stats.totalProducts === 0 && stats.totalRecipes === 0 && (
        <div className="bg-[#E6F0D7]/70 border border-[#07552F]/20 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-6 h-6 text-[#07552F] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#07552F]">
                Initialiser votre base Firestore
              </h2>
              <p className="text-sm text-[#4E6056] mt-1 max-w-2xl">
                Votre base Cloud Firestore est vide. Importez en un clic les 7 catégories, les 6 recettes et les paramètres du site. Les produits sont ensuite ajoutés et publiés directement depuis l’onglet Produits.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeed}
            className="inline-flex items-center justify-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-3 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors disabled:opacity-60"
          >
            {seeding ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Import en cours...</span>
              </>
            ) : (
              <span>Importer le catalogue initial</span>
            )}
          </button>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {kpis.map(({ label, value, icon: Icon, section }) => (
          <button
            key={label}
            type="button"
            onClick={() => onNavigateSection(section)}
            className="text-left bg-white rounded-xl border border-[#07552F]/10 p-5 hover:border-[#07552F]/30 transition-colors flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#4E6056] font-medium">{label}</span>
              <span className="w-9 h-9 rounded-lg bg-[#E6F0D7] text-[#07552F] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </span>
            </div>
            <p className="font-display text-3xl font-semibold text-[#07552F] tabular-nums">
              {loading ? '—' : value}
            </p>
          </button>
        ))}
      </div>

      {/* Recent orders & Latest activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#07552F]/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#07552F]/10 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#07552F]">
              Commandes récentes
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('orders')}
              className="text-xs font-semibold text-[#07552F] hover:text-[#78B943] inline-flex items-center gap-1"
            >
              <span>Tout gérer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-[#4E6056]">
              Chargement des commandes...
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#4E6056]">
              Aucune commande enregistrée pour le moment.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8F7F2] text-xs text-[#4E6056]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Référence</th>
                    <th className="px-5 py-3 font-medium">Client</th>
                    <th className="px-5 py-3 font-medium">Ville</th>
                    <th className="px-5 py-3 font-medium">Statut</th>
                    <th className="px-5 py-3 font-medium text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#07552F]/10">
                  {recentOrders.map((order) => (
                    <tr key={order.orderCode} className="hover:bg-[#F8F7F2]/60">
                      <td className="px-5 py-3 font-semibold text-[#07552F] tabular-nums whitespace-nowrap">
                        {order.orderCode}
                      </td>
                      <td className="px-5 py-3 text-[#14221B]">{order.customerName}</td>
                      <td className="px-5 py-3 text-[#4E6056]">{order.city}</td>
                      <td className="px-5 py-3 text-[#14221B] whitespace-nowrap">
                        {getOrderStatusLabel(order.status)}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums text-[#07552F] whitespace-nowrap">
                        {formatDH(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#07552F]/10 p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#07552F]">
            Activité récente
          </h2>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-[#4E6056]">
              Les nouvelles commandes et mises à jour apparaîtront ici automatiquement.
            </p>
          ) : (
            <ul className="space-y-3 text-sm">
              {recentOrders.slice(0, 5).map((order) => (
                <li key={order.orderCode} className="pb-3 border-b border-[#07552F]/10 last:border-0 last:pb-0">
                  <p className="font-medium text-[#14221B]">
                    Commande {order.orderCode} — {order.city}
                  </p>
                  <p className="text-xs text-[#4E6056] mt-0.5 tabular-nums">
                    {formatOrderDate(order.createdAt)} · {getOrderStatusLabel(order.status)} · {formatDH(order.total)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
