import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CategoryRecord, Product, ProductCategory } from '../types';
import { ProductCard } from '../components/ProductCard';

interface ShopPageProps {
  products: Product[];
  categories: CategoryRecord[];
  loading?: boolean;
  error?: string;
  wishlistIds?: string[];
  onToggleWishlist?: (productId: string) => void;
  onRetry?: () => void;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (productId: string) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export function ShopPage({
  products,
  categories,
  loading = false,
  error = '',
  wishlistIds = [],
  onToggleWishlist,
  onRetry,
  onOpenProduct,
  onAddToCart,
}: ShopPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Tout' | ProductCategory>('Tout');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const categoryTabs = useMemo(() => {
    if (categories.length > 0) {
      return ['Tout', ...categories.map((c) => c.name)];
    }
    const uniqueFromProducts = Array.from(
      new Set(products.flatMap((p) => p.categories))
    );
    return ['Tout', ...uniqueFromProducts];
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matches = products.filter((product) => {
      const categoryMatch =
        selectedCategory === 'Tout' ||
        (selectedCategory === 'Nouveautés'
          ? Boolean(product.isNew) || product.categories.includes('Nouveautés')
          : product.categories.includes(selectedCategory));

      const searchMatch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.shortDescription.toLowerCase().includes(query) ||
        product.categories.some((c) => c.toLowerCase().includes(query));

      return categoryMatch && searchMatch;
    });

    return [...matches].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'name-asc':
          return a.name.localeCompare(b.name, 'fr');
        case 'featured':
        default:
          return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      }
    });
  }, [products, searchQuery, selectedCategory, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Tout');
    setSortBy('featured');
  };

  return (
    <div className="page-enter max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {/* Page Header */}
      <div className="max-w-2xl">
        <p className="text-sm text-[#4E6056]">Boutique en ligne · Prix en dirhams (DH)</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#07552F]">
          Boutique sans gluten
        </h1>
        <p className="mt-3 text-[15px] text-[#4E6056] leading-relaxed">
          Farines boulangères et pâtissières, pâtes al dente, pains tendres, biscuits et encas sélectionnés pour votre quotidien au Maroc.
        </p>
      </div>

      {/* Toolbar: Search & Sort */}
      <div className="mt-8 flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#4E6056] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="shop-search" className="sr-only">
            Rechercher un produit sans gluten
          </label>
          <input
            id="shop-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher une farine, marque, biscuit..."
            className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-[#07552F]/20 bg-white text-sm text-[#14221B] placeholder:text-[#4E6056]/70 focus:outline-none focus:ring-2 focus:ring-[#78B943] focus:border-[#07552F]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#4E6056] hover:text-[#07552F]"
              aria-label="Effacer la recherche"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-[#4E6056]">
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <label htmlFor="shop-sort" className="whitespace-nowrap">
              Trier par
            </label>
          </div>
          <select
            id="shop-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-white text-sm font-medium text-[#14221B] focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          >
            <option value="featured">Sélection populaire</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
            <option value="name-asc">Nom (A – Z)</option>
          </select>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div
        className="mt-5 flex items-center gap-2 overflow-x-auto pb-2"
        role="group"
        aria-label="Filtrer par catégorie"
      >
        {categoryTabs.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78B943] ${
                active
                  ? 'bg-[#07552F] text-white'
                  : 'bg-white text-[#4E6056] border border-[#07552F]/15 hover:border-[#07552F]/35 hover:text-[#07552F]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Results count */}
      <div className="mt-6 flex items-center justify-between text-sm text-[#4E6056] border-b border-[#07552F]/10 pb-3">
        <p className="tabular-nums">
          {loading
            ? 'Chargement du catalogue...'
            : `${filteredProducts.length} produit${filteredProducts.length > 1 ? 's' : ''} affiché${filteredProducts.length > 1 ? 's' : ''}`}
        </p>
        {(searchQuery || selectedCategory !== 'Tout') && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-medium text-[#07552F] hover:text-[#78B943] transition-colors"
          >
            Réinitialiser les filtres
          </button>
        )}
      </div>

      {/* Grid or Loading / Error / Empty State */}
      {loading ? (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-80 rounded-xl bg-white border border-[#07552F]/10 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-[#B42318]/20 mt-8 px-6 space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#14221B]">
            Impossible de charger la boutique
          </h2>
          <p className="text-sm text-[#4E6056] max-w-md mx-auto">
            {error}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
            >
              Réessayer
            </button>
          )}
        </div>
      ) : products.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-[#07552F]/10 mt-8 px-6">
          <h2 className="font-display text-2xl font-semibold text-[#14221B]">
            Aucun produit publié pour le moment
          </h2>
          <p className="mt-2 text-sm text-[#4E6056] max-w-md mx-auto">
            Le catalogue est mis à jour en temps réel depuis notre base sécurisée. Revenez bientôt pour découvrir nos nouveautés sans gluten.
          </p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-[#07552F]/10 mt-8 px-6">
          <h2 className="font-display text-2xl font-semibold text-[#14221B]">
            Aucun produit trouvé
          </h2>
          <p className="mt-2 text-sm text-[#4E6056] max-w-md mx-auto">
            Essayez un autre mot-clé ou affichez toutes les catégories de la boutique sans gluten.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
          >
            Voir tous les produits
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onOpen={onOpenProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}
