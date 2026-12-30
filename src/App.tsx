import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import {
  CartItem,
  CategoryRecord,
  OrderRecord,
  Product,
  Recipe,
  RouteState,
  RouteView,
  WebsiteSettings,
} from './types';
import { RECIPES as INITIAL_RECIPES } from './data/recipes';
import {
  DEFAULT_WEBSITE_SETTINGS,
  getUserCart,
  saveUserCart,
  saveUserWishlist,
  subscribeActiveProducts,
  subscribeCategories,
  subscribeRecipes,
  subscribeUserCart,
  subscribeUserWishlist,
  subscribeWebsiteSettings,
} from './services/firestoreService';
import { useAuth } from './contexts/AuthContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { RecipesPage } from './pages/RecipesPage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { DirectoryPage } from './pages/DirectoryPage';
import { DoctorDetailPage } from './pages/DoctorDetailPage';
import { DeliveryPage } from './pages/DeliveryPage';
import { AboutPage } from './pages/AboutPage';
import { LoginPage } from './pages/LoginPage';
import { AccountPage } from './pages/AccountPage';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { AdminApp } from './pages/admin/AdminApp';

const CART_STORAGE_KEY = 'coliaque_cart_v1';

const VALID_VIEWS: RouteView[] = [
  'home',
  'boutique',
  'produit',
  'checkout',
  'recettes',
  'recette',
  'annuaire',
  'medecin',
  'livraison',
  'a-propos',
  'connexion',
  'compte',
  'mes-commandes',
];

function parseCurrentRoute(): RouteState {
  // Private Admin Panel is accessible exclusively via /#admin-controle
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (raw === 'admin-controle' || raw.startsWith('admin-controle/')) {
    return { view: 'admin' };
  }

  // Support direct public customer account paths cleanly
  const pathname = window.location.pathname.replace(/\/+$/, '');
  if (pathname === '/connexion') return { view: 'connexion' };
  if (pathname === '/compte') return { view: 'compte' };
  if (pathname === '/mes-commandes') return { view: 'mes-commandes' };

  if (!raw) return { view: 'home' };

  const [segment, slug] = raw.split('/');
  if (VALID_VIEWS.includes(segment as RouteView)) {
    return { view: segment as RouteView, slug };
  }
  return { view: 'home' };
}

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        item &&
        typeof item.productId === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseCurrentRoute());
  const [cart, setCart] = useState<CartItem[]>(() => loadInitialCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [trackingOrderCode, setTrackingOrderCode] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);

  // Live Firestore storefront state (products have NO static fallback)
  const [fsProducts, setFsProducts] = useState<Product[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [productsError, setProductsError] = useState('');
  const [fsCategories, setFsCategories] = useState<CategoryRecord[]>([]);
  const [fsRecipes, setFsRecipes] = useState<Recipe[]>([]);
  const [recipesLoaded, setRecipesLoaded] = useState(false);
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [settingsExists, setSettingsExists] = useState(false);

  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  const { user, authReady } = useAuth();
  const [listenerAttempt, setListenerAttempt] = useState(0);
  const cartRef = useRef<CartItem[]>(cart);
  const hydratedCartUidRef = useRef<string | null>(null);
  const lastRemoteCartJsonRef = useRef<string>('');

  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  // Subscribe to real-time Firestore collections once Auth state is initialized
  useEffect(() => {
    if (!authReady) return;

    let retryTimer: number | undefined;
    const scheduleRetry = (err: Error) => {
      if (
        listenerAttempt === 0 &&
        err.message.toLowerCase().includes('permission') &&
        retryTimer === undefined
      ) {
        retryTimer = window.setTimeout(() => {
          setListenerAttempt(1);
        }, 2000);
      }
    };

    const unsubProducts = subscribeActiveProducts(
      (list) => {
        setFsProducts(list);
        setProductsError('');
        setProductsLoaded(true);
      },
      (err) => {
        setProductsError(
          err.message.toLowerCase().includes('permission')
            ? 'Permissions insuffisantes pour lire le catalogue produits.'
            : 'Erreur lors de la synchronisation avec la base de données.'
        );
        setProductsLoaded(true);
        scheduleRetry(err);
      }
    );
    const unsubCategories = subscribeCategories(setFsCategories, scheduleRetry);
    const unsubRecipes = subscribeRecipes(
      (list) => {
        setFsRecipes(list);
        setRecipesLoaded(true);
      },
      (err) => {
        setRecipesLoaded(true);
        scheduleRetry(err);
      }
    );
    const unsubSettings = subscribeWebsiteSettings((s, exists) => {
      setSettings(s);
      setSettingsExists(exists);
    }, scheduleRetry);

    return () => {
      if (retryTimer !== undefined) {
        window.clearTimeout(retryTimer);
      }
      unsubProducts();
      unsubCategories();
      unsubRecipes();
      unsubSettings();
    };
  }, [authReady, listenerAttempt]);

  // Firestore is the single source of truth for all products — no demo/static fallback.
  const products = fsProducts;

  const retryProducts = () => {
    setProductsLoaded(false);
    setProductsError('');
    setListenerAttempt((n) => n + 1);
  };

  const useLiveRecipes = Boolean(settings.catalogSeeded || settingsExists || fsRecipes.length > 0);
  const recipes = useLiveRecipes ? fsRecipes : recipesLoaded ? INITIAL_RECIPES : [];

  // Sync cart to localStorage for guest continuity
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Sync cart with Firestore carts/{uid} and merge guest items safely on login
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      hydratedCartUidRef.current = null;
      lastRemoteCartJsonRef.current = '';
      setWishlistIds([]);
      return;
    }

    let cancelled = false;
    let unsubCart: (() => void) | undefined;

    const uid = user.uid;
    const unsubWishlist = subscribeUserWishlist(uid, setWishlistIds);

    void (async () => {
      const remoteItems = await getUserCart(uid);
      if (cancelled) return;

      const guestItems = cartRef.current;
      const mergedMap = new Map<string, number>();
      if (remoteItems) {
        remoteItems.forEach((item) => {
          mergedMap.set(item.productId, (mergedMap.get(item.productId) || 0) + item.quantity);
        });
      }
      if (hydratedCartUidRef.current !== uid && guestItems.length > 0) {
        guestItems.forEach((item) => {
          mergedMap.set(item.productId, (mergedMap.get(item.productId) || 0) + item.quantity);
        });
      }

      const merged: CartItem[] = Array.from(mergedMap.entries()).map(([productId, quantity]) => ({
        productId,
        quantity,
      }));
      const mergedJson = JSON.stringify(merged);
      const remoteJson = JSON.stringify(remoteItems || []);

      hydratedCartUidRef.current = uid;
      lastRemoteCartJsonRef.current = mergedJson;
      setCart(merged);

      if (mergedJson !== remoteJson || remoteItems === null) {
        await saveUserCart(uid, merged);
      }

      if (cancelled) return;
      unsubCart = subscribeUserCart(uid, (incoming) => {
        const incomingJson = JSON.stringify(incoming);
        if (incomingJson !== lastRemoteCartJsonRef.current) {
          lastRemoteCartJsonRef.current = incomingJson;
          setCart(incoming);
        }
      });
    })();

    return () => {
      cancelled = true;
      unsubWishlist();
      if (unsubCart) unsubCart();
    };
  }, [authReady, user]);

  // Persist subsequent local cart changes to Firestore when signed in
  useEffect(() => {
    if (!authReady || !user || hydratedCartUidRef.current !== user.uid) return;
    const nextJson = JSON.stringify(cart);
    if (nextJson === lastRemoteCartJsonRef.current) return;
    lastRemoteCartJsonRef.current = nextJson;
    void saveUserCart(user.uid, cart);
  }, [authReady, user, cart]);

  // Listen for browser navigation (hashchange & popstate for /admin)
  useEffect(() => {
    const sync = () => {
      setRoute(parseCurrentRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const navigate = (view: RouteView, slug?: string) => {
    if (view === 'admin') {
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/#admin-controle');
      } else {
        window.location.hash = '#admin-controle';
      }
      setRoute({ view: 'admin' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const nextHash = slug ? `#/${view}/${slug}` : `#/${view}`;
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', `/${nextHash}`);
    } else if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute({ view, slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2400);
  };

  const addToCart = (productId: string, quantity = 1) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { productId, quantity }];
    });

    showToast(`${product.name} ajouté au panier`);
  };

  const updateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleOrderCreated = (_order: OrderRecord) => {
    setCart([]);
    if (user) {
      lastRemoteCartJsonRef.current = '[]';
      void saveUserCart(user.uid, []);
    }
  };

  const handleToggleWishlist = (productId: string) => {
    if (!user) {
      showToast('Connectez-vous avec Google pour enregistrer vos favoris.');
      return;
    }
    const exists = wishlistIds.includes(productId);
    const next = exists
      ? wishlistIds.filter((id) => id !== productId)
      : [...wishlistIds, productId];
    setWishlistIds(next);
    void saveUserWishlist(user.uid, next).catch(() => {
      setWishlistIds(wishlistIds);
      showToast('Impossible de mettre à jour vos favoris.');
    });
    showToast(exists ? 'Produit retiré des favoris' : 'Produit ajouté aux favoris');
  };

  const handleTrackOrder = (orderCode: string) => {
    setTrackingOrderCode(orderCode);
    navigate('livraison');
  };

  // Dedicated protected Admin Dashboard shell
  if (route.view === 'admin') {
    return (
      <AdminApp
        onBackToSite={() => navigate('home')}
        onGoToAccount={() => navigate('compte')}
      />
    );
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F2] text-[#14221B]">
      <Header
        currentView={route.view}
        cartCount={cartCount}
        onNavigate={(view, slug) => {
          if (view !== 'livraison') {
            setTrackingOrderCode(undefined);
          }
          navigate(view, slug);
        }}
        onOpenCart={() => setCartOpen(true)}
        onNotify={showToast}
      />

      <main className="flex-1">
        {route.view === 'home' && (
          <HomePage
            products={products}
            recipes={recipes}
            settings={settings}
            productsLoading={!productsLoaded}
            productsError={productsError}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onRetryProducts={retryProducts}
            onNavigate={navigate}
            onAddToCart={(id) => addToCart(id, 1)}
          />
        )}

        {route.view === 'boutique' && (
          <ShopPage
            products={products}
            categories={fsCategories}
            loading={!productsLoaded}
            error={productsError}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onRetry={retryProducts}
            onOpenProduct={(slug) => navigate('produit', slug)}
            onAddToCart={(id) => addToCart(id, 1)}
          />
        )}

        {route.view === 'produit' && (
          <ProductDetailPage
            slug={route.slug}
            products={products}
            loading={!productsLoaded}
            freeShippingThreshold={settings.freeShippingThreshold}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onBack={() => navigate('boutique')}
            onOpenProduct={(slug) => navigate('produit', slug)}
            onAddToCart={addToCart}
          />
        )}

        {route.view === 'checkout' && (
          <CheckoutPage
            items={cart}
            products={products}
            onBackToShop={() => navigate('boutique')}
            onOrderCreated={handleOrderCreated}
            onTrackOrder={handleTrackOrder}
          />
        )}

        {route.view === 'recettes' && (
          <RecipesPage
            recipes={recipes}
            onOpenRecipe={(slug) => navigate('recette', slug)}
          />
        )}

        {route.view === 'recette' && (
          <RecipeDetailPage
            slug={route.slug}
            recipes={recipes}
            products={products}
            onBack={() => navigate('recettes')}
            onOpenProduct={(slug) => navigate('produit', slug)}
            onAddToCart={(id) => addToCart(id, 1)}
          />
        )}

        {route.view === 'annuaire' && (
          <DirectoryPage onOpenDoctor={(slug) => navigate('medecin', slug)} />
        )}

        {route.view === 'medecin' && (
          <DoctorDetailPage
            slug={route.slug}
            onBack={() => navigate('annuaire')}
          />
        )}

        {route.view === 'livraison' && (
          <DeliveryPage
            initialOrderCode={trackingOrderCode}
            settings={settings}
          />
        )}

        {route.view === 'a-propos' && (
          <AboutPage settings={settings} onNavigate={navigate} />
        )}

        {route.view === 'connexion' && (
          <LoginPage onNavigate={navigate} />
        )}

        {route.view === 'compte' && (
          <AccountPage
            products={products}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(id) => addToCart(id, 1)}
            onNavigate={navigate}
          />
        )}

        {route.view === 'mes-commandes' && (
          <MyOrdersPage
            onNavigate={navigate}
            onTrackOrder={handleTrackOrder}
          />
        )}
      </main>

      <Footer settings={settings} onNavigate={(view) => navigate(view)} />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        products={products}
        freeShippingThreshold={settings.freeShippingThreshold}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onCheckout={() => navigate('checkout')}
        onBrowseShop={() => navigate('boutique')}
      />

      {/* Non-blocking subtle confirmation toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#07552F] text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2.5 text-sm font-medium max-w-sm"
        >
          <Check className="w-4 h-4 text-[#A8DF76] shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
