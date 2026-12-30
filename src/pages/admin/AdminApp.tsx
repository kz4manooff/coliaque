import { useCallback, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareText,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { BrandLogo } from '../../components/BrandLogo';
import { AdminLoginPage } from './AdminLoginPage';
import { AdminOverview } from './AdminOverview';
import { AdminProducts } from './AdminProducts';
import { AdminCategories } from './AdminCategories';
import { AdminRecipes } from './AdminRecipes';
import { AdminOrders } from './AdminOrders';
import { AdminUsers } from './AdminUsers';
import { AdminReviews } from './AdminReviews';
import { AdminMessages } from './AdminMessages';
import { AdminLogs } from './AdminLogs';
import { AdminSettings } from './AdminSettings';
import { AdminAdmins } from './AdminAdmins';

type AdminSection =
  | 'overview'
  | 'products'
  | 'categories'
  | 'recipes'
  | 'orders'
  | 'users'
  | 'reviews'
  | 'messages'
  | 'logs'
  | 'settings'
  | 'admins';

interface AdminAppProps {
  onBackToSite: () => void;
  onGoToAccount?: () => void;
}

const SIDEBAR_ITEMS: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Vue d’ensemble', icon: LayoutDashboard },
  { id: 'products', label: 'Produits', icon: Package },
  { id: 'categories', label: 'Catégories', icon: FolderTree },
  { id: 'recipes', label: 'Recettes', icon: BookOpen },
  { id: 'orders', label: 'Commandes', icon: ShoppingBag },
  { id: 'users', label: 'Clients', icon: Users },
  { id: 'reviews', label: 'Avis clients', icon: MessageSquareText },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'settings', label: 'Contenus du site', icon: Settings },
  { id: 'logs', label: 'Journal d’activité', icon: ClipboardList },
  { id: 'admins', label: 'Administrateurs', icon: ShieldCheck },
];

export function AdminApp({ onBackToSite, onGoToAccount }: AdminAppProps) {
  const { user, authReady, isAdmin, adminCheckLoading, logout } = useAuth();
  const [section, setSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    setNotice({ type, message });
    window.setTimeout(() => {
      setNotice((curr) => (curr?.message === message ? null : curr));
    }, 3800);
  }, []);

  // Protected route gate
  if (!authReady || adminCheckLoading || !user || !isAdmin) {
    return (
      <AdminLoginPage
        onBackToSite={onBackToSite}
        onGoToAccount={onGoToAccount}
      />
    );
  }

  const handleSelectSection = (id: AdminSection) => {
    setSection(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F8F7F2] text-[#14221B]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#14221B]/45 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Dark Forest Green Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#07552F] text-white flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          <div className="px-5 h-16 flex items-center justify-between border-b border-white/10">
            <BrandLogo variant="light" />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-[#E6F0D7] hover:text-white"
              aria-label="Fermer le menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1 flex-1" aria-label="Navigation administration">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#78B943] text-[#053E22] font-semibold'
                      : 'text-[#E6F0D7]/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-2.5">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Admin'}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-white/25"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#78B943] text-[#053E22] flex items-center justify-center text-xs font-bold">
                {(user.email || 'A')[0].toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {user.displayName || 'Administrateur'}
              </p>
              <p className="text-[11px] text-[#E6F0D7]/75 truncate">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={onBackToSite}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#E6F0D7] hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voir le site public</span>
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#E6F0D7] hover:bg-white/10 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 h-16 bg-white border-b border-[#07552F]/10 px-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-[#07552F] hover:bg-[#E6F0D7]/60"
            aria-label="Ouvrir le menu d’administration"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-semibold text-[#07552F]">Admin Coliaque.ma</span>
          <button
            type="button"
            onClick={onBackToSite}
            className="text-xs font-semibold text-[#07552F]"
          >
            Site
          </button>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-[1320px] w-full mx-auto">
          {notice && (
            <div
              role={notice.type === 'error' ? 'alert' : 'status'}
              className={`mb-6 px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between gap-3 ${
                notice.type === 'success'
                  ? 'bg-[#E6F0D7]/80 border-[#78B943]/60 text-[#07552F]'
                  : 'bg-[#FEF3F2] border-[#FDA29B] text-[#B42318]'
              }`}
            >
              <div className="flex items-center gap-2">
                {notice.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{notice.message}</span>
              </div>
              <button type="button" onClick={() => setNotice(null)} className="p-1 opacity-70 hover:opacity-100">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {section === 'overview' && (
            <AdminOverview
              onNavigateSection={(s) => setSection(s)}
              onNotify={notify}
            />
          )}
          {section === 'products' && <AdminProducts onNotify={notify} />}
          {section === 'categories' && <AdminCategories onNotify={notify} />}
          {section === 'recipes' && <AdminRecipes onNotify={notify} />}
          {section === 'orders' && <AdminOrders onNotify={notify} />}
          {section === 'users' && <AdminUsers onNotify={notify} />}
          {section === 'reviews' && <AdminReviews onNotify={notify} />}
          {section === 'messages' && <AdminMessages onNotify={notify} />}
          {section === 'logs' && <AdminLogs onNotify={notify} />}
          {section === 'settings' && <AdminSettings onNotify={notify} />}
          {section === 'admins' && <AdminAdmins onNotify={notify} />}
        </main>
      </div>
    </div>
  );
}
