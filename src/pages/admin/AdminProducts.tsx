import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Edit2,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  adminDeleteProduct,
  adminSaveProduct,
  adminToggleProductField,
  subscribeAllProductsAdmin,
  subscribeCategories,
} from '../../services/firestoreService';
import {
  cleanupRemovedStorageImages,
  deleteStorageImageByUrl,
} from '../../services/storageService';
import { CategoryRecord, Product } from '../../types';
import { formatDH } from '../../utils/format';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { MultiImageUploader } from '../../components/admin/ImageUploader';

interface AdminProductsProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

interface ProductFormState {
  id?: string;
  name: string;
  brand: string;
  weight: string;
  price: string;
  compareAtPrice: string;
  sku: string;
  tagsText: string;
  stock: string;
  categories: string[];
  featured: boolean;
  isNew: boolean;
  active: boolean;
  shortDescription: string;
  description: string;
  ingredients: string;
  allergens: string;
  usageTips: string;
  origin: string;
  images: string[];
  visualVariant?: Product['visualVariant'];
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  brand: '',
  weight: '',
  price: '',
  compareAtPrice: '',
  sku: '',
  tagsText: '',
  stock: '10',
  categories: ['Farines'],
  featured: false,
  isNew: true,
  active: true,
  shortDescription: '',
  description: '',
  ingredients: '',
  allergens: 'Sans gluten.',
  usageTips: '',
  origin: '',
  images: [],
};

const DEFAULT_CAT_NAMES = [
  'Farines',
  'Pâtes',
  'Biscuits',
  'Pains',
  'Snacks',
  'Produits sucrés',
  'Nouveautés',
];

export function AdminProducts({ onNotify }: AdminProductsProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Toutes');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [initialImages, setInitialImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    const unsubProducts = subscribeAllProductsAdmin(
      (list) => {
        setProducts(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        onNotify(
          'error',
          err instanceof Error ? err.message : 'Erreur lors du chargement des produits.'
        );
      }
    );
    const unsubCats = subscribeCategories(setCategories);
    return () => {
      unsubProducts();
      unsubCats();
    };
  }, [onNotify]);

  const availableCategories = useMemo(() => {
    const names = categories.length > 0 ? categories.map((c) => c.name) : DEFAULT_CAT_NAMES;
    return Array.from(new Set(names));
  }, [categories]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categories.some((c) => c.toLowerCase().includes(q));
      const matchCat = catFilter === 'Toutes' || p.categories.includes(catFilter);
      const isPub = p.published !== false && p.active !== false;
      const matchStatus =
        statusFilter === 'all' || (statusFilter === 'active' ? isPub : !isPub);
      return matchSearch && matchCat && matchStatus;
    });
  }, [products, search, catFilter, statusFilter]);

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, categories: [availableCategories[0] || 'Farines'] });
    setInitialImages([]);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    const imgs = p.images && p.images.length > 0 ? p.images : p.image ? [p.image] : [];
    setInitialImages(imgs);
    setForm({
      id: p.id,
      name: p.name,
      brand: p.brand,
      weight: p.weight,
      price: String(p.price),
      compareAtPrice: p.compareAtPrice !== undefined ? String(p.compareAtPrice) : '',
      sku: p.sku || '',
      tagsText: (p.tags || []).join(', '),
      stock: String(p.stock ?? 0),
      categories: p.categories.length > 0 ? p.categories : ['Farines'],
      featured: Boolean(p.featured),
      isNew: Boolean(p.isNew),
      active: p.published !== false && p.active !== false,
      shortDescription: p.shortDescription,
      description: p.description,
      ingredients: p.ingredients || '',
      allergens: p.allergens || '',
      usageTips: p.usageTips || '',
      origin: p.origin || '',
      images: imgs,
      visualVariant: p.visualVariant,
    });
    setFormError('');
    setModalOpen(true);
  };

  const toggleCategory = (catName: string) => {
    setForm((prev) => {
      const exists = prev.categories.includes(catName);
      if (exists && prev.categories.length === 1) return prev;
      return {
        ...prev,
        categories: exists
          ? prev.categories.filter((c) => c !== catName)
          : [...prev.categories, catName],
      };
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const priceNum = Number(form.price.replace(',', '.'));
    const stockNum = Number(form.stock);

    if (form.name.trim().length < 2) {
      setFormError('Le nom du produit doit contenir au moins 2 caractères.');
      return;
    }
    if (!form.brand.trim() || !form.weight.trim()) {
      setFormError('Veuillez renseigner la marque et le poids.');
      return;
    }
    if (Number.isNaN(priceNum) || priceNum < 0) {
      setFormError('Veuillez saisir un prix valide en DH.');
      return;
    }
    if (Number.isNaN(stockNum) || stockNum < 0) {
      setFormError('Le stock doit être un nombre positif ou zéro.');
      return;
    }

    setSaving(true);
    try {
      const compareAtNum = form.compareAtPrice.trim()
        ? Number(form.compareAtPrice.replace(',', '.'))
        : undefined;
      const primaryCatName = form.categories[0] || 'Farines';
      const matchedCat = categories.find((c) => c.name === primaryCatName);
      const parsedTags = form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await adminSaveProduct({
        id: form.id,
        name: form.name,
        brand: form.brand,
        weight: form.weight,
        price: priceNum,
        compareAtPrice:
          compareAtNum !== undefined && !Number.isNaN(compareAtNum) && compareAtNum >= 0
            ? compareAtNum
            : undefined,
        sku: form.sku.trim() || undefined,
        tags: parsedTags,
        stock: stockNum,
        categories: form.categories,
        category: primaryCatName,
        categoryId: matchedCat?.id,
        featured: form.featured,
        isNew: form.isNew,
        published: form.active,
        active: form.active,
        shortDescription: form.shortDescription || form.description.slice(0, 160),
        description: form.description || form.shortDescription,
        ingredients: form.ingredients,
        allergens: form.allergens,
        usageTips: form.usageTips,
        origin: form.origin,
        imageUrl: form.images[0] || '',
        image: form.images[0] || '',
        gallery: form.images,
        images: form.images,
        visualVariant: form.visualVariant,
      });
      if (form.id) {
        void cleanupRemovedStorageImages(initialImages, form.images);
      }
      setModalOpen(false);
      onNotify(
        'success',
        form.id
          ? 'Produit mis à jour dans Firestore et sur la boutique.'
          : 'Nouveau produit enregistré dans Firestore.'
      );
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDeleteProduct(deleteTarget.id);
      const urls = Array.from(
        new Set(
          [
            deleteTarget.imageUrl,
            deleteTarget.image,
            ...(deleteTarget.gallery || []),
            ...(deleteTarget.images || []),
          ].filter((u): u is string => Boolean(u))
        )
      );
      for (const u of urls) {
        void deleteStorageImageByUrl(u);
      }
      setDeleteTarget(null);
      onNotify('success', 'Produit supprimé de la boutique.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setDeleting(false);
    }
  };

  const handleQuickToggle = async (
    product: Product,
    field: 'published' | 'featured'
  ) => {
    const currentlyPublished = product.published !== false && product.active !== false;
    const nextVal = field === 'published' ? !currentlyPublished : !product.featured;
    try {
      await adminToggleProductField(
        product.id,
        field === 'published' ? { published: nextVal, active: nextVal } : { featured: nextVal }
      );
      onNotify(
        'success',
        field === 'published'
          ? nextVal
            ? 'Produit publié sur la boutique.'
            : 'Produit repassé en brouillon.'
          : nextVal
            ? 'Produit mis en vedette.'
            : 'Produit retiré de la vedette.'
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Mise à jour impossible.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
            Gestion des produits
          </h1>
          <p className="text-sm text-[#4E6056] mt-1">
            Chaque modification est synchronisée en direct avec la boutique publique.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un produit</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-[#07552F]/10 p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-[#4E6056] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, marque ou catégorie..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          >
            <option value="Toutes">Toutes les catégories</option>
            {availableCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
            className="w-full px-3 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          >
            <option value="all">Tous les statuts</option>
            <option value="active">Publiés uniquement</option>
            <option value="inactive">Brouillons uniquement</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-[#07552F]/10 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#4E6056] flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#07552F]" />
            <span>Chargement des produits...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="font-display text-lg font-semibold text-[#14221B]">
              Aucun produit trouvé
            </p>
            <p className="text-sm text-[#4E6056]">
              Ajoutez votre premier produit ou ajustez les filtres.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F7F2] text-xs text-[#4E6056]">
                <tr>
                  <th className="px-5 py-3 font-medium">Produit</th>
                  <th className="px-5 py-3 font-medium">Catégorie</th>
                  <th className="px-5 py-3 font-medium text-right">Prix</th>
                  <th className="px-5 py-3 font-medium text-right">Stock</th>
                  <th className="px-5 py-3 font-medium">Vedette</th>
                  <th className="px-5 py-3 font-medium">Statut</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#07552F]/10">
                {filtered.map((product) => {
                  const isPub = product.published !== false && product.active !== false;
                  return (
                    <tr key={product.id} className="hover:bg-[#F8F7F2]/50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3 min-w-[210px]">
                          <div className="w-12 h-10 rounded-md overflow-hidden bg-[#EFECE3] shrink-0 border border-[#07552F]/10">
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : null}
                          </div>
                          <div>
                            <p className="font-semibold text-[#14221B]">{product.name}</p>
                            <p className="text-xs text-[#4E6056]">
                              {product.brand} · {product.weight}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-[#4E6056] whitespace-nowrap">
                        {product.categories.join(', ')}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums text-[#07552F] whitespace-nowrap">
                        {formatDH(product.price)}
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-[#14221B]">
                        {product.stock ?? 0}
                      </td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() => void handleQuickToggle(product, 'featured')}
                          className={`p-1.5 rounded-md transition-colors ${
                            product.featured
                              ? 'text-[#78B943] bg-[#E6F0D7]'
                              : 'text-[#4E6056]/40 hover:text-[#4E6056]'
                          }`}
                          aria-label={
                            product.featured ? 'Retirer de la vedette' : 'Mettre en vedette'
                          }
                        >
                          <Star
                            className="w-4 h-4"
                            fill={product.featured ? 'currentColor' : 'none'}
                          />
                        </button>
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => void handleQuickToggle(product, 'published')}
                          className={`text-xs font-semibold px-2.5 py-1 rounded-md transition-colors ${
                            isPub
                              ? 'bg-[#E6F0D7] text-[#07552F]'
                              : 'bg-[#F2EFE6] text-[#4E6056]'
                          }`}
                        >
                          {isPub ? 'Publié' : 'Brouillon'}
                        </button>
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(product)}
                            className="p-2 text-[#07552F] hover:bg-[#E6F0D7] rounded-lg transition-colors"
                            aria-label={`Modifier ${product.name}`}
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            className="p-2 text-[#B42318] hover:bg-[#FEF3F2] rounded-lg transition-colors"
                            aria-label={`Supprimer ${product.name}`}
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={form.id ? 'Modifier le produit' : 'Ajouter un produit'}
        >
          <div
            className="fixed inset-0 bg-[#14221B]/50 backdrop-blur-[2px]"
            onClick={saving ? undefined : () => setModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl border border-[#07552F]/15 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-[#07552F]/10 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#07552F]">
                {form.id ? 'Modifier le produit' : 'Nouveau produit sans gluten'}
              </h2>
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-[#4E6056] hover:text-[#14221B] rounded-lg"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-5">
              <MultiImageUploader
                folder="products"
                subPath={form.id}
                images={form.images}
                onChange={(images) => setForm((prev) => ({ ...prev, images }))}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-[#14221B] mb-1">
                    Nom du produit *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Ex. Farine Schär Mix B"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Marque *</label>
                  <input
                    type="text"
                    required
                    value={form.brand}
                    onChange={(e) => setForm((prev) => ({ ...prev, brand: e.target.value }))}
                    placeholder="Ex. Schär"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Poids / Format *</label>
                  <input
                    type="text"
                    required
                    value={form.weight}
                    onChange={(e) => setForm((prev) => ({ ...prev, weight: e.target.value }))}
                    placeholder="Ex. 1 kg"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Prix (DH) *</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                    placeholder="68.00"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Stock disponible *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm((prev) => ({ ...prev, stock: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">
                    Prix barré (DH, optionnel)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    value={form.compareAtPrice}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, compareAtPrice: e.target.value }))
                    }
                    placeholder="79.00"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">
                    Référence / SKU (optionnel)
                  </label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm((prev) => ({ ...prev, sku: e.target.value }))}
                    placeholder="CLQ-FAR-001"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-[#14221B] mb-1">
                    Mots-clés / Tags (séparés par des virgules)
                  </label>
                  <input
                    type="text"
                    value={form.tagsText}
                    onChange={(e) => setForm((prev) => ({ ...prev, tagsText: e.target.value }))}
                    placeholder="bio, sans lactose, boulangerie"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-[#14221B] mb-2">
                  Catégories *
                </span>
                <div className="flex flex-wrap gap-2">
                  {availableCategories.map((cat) => {
                    const selected = form.categories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          selected
                            ? 'bg-[#07552F] text-white'
                            : 'bg-[#F8F7F2] text-[#4E6056] border border-[#07552F]/15 hover:border-[#07552F]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#14221B] mb-1">
                  Description courte
                </label>
                <input
                  type="text"
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
                  }
                  placeholder="Résumé affiché sur la carte produit"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#14221B] mb-1">
                  Description détaillée
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Ingrédients</label>
                  <textarea
                    rows={2}
                    value={form.ingredients}
                    onChange={(e) => setForm((prev) => ({ ...prev, ingredients: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Allergènes</label>
                  <textarea
                    rows={2}
                    value={form.allergens}
                    onChange={(e) => setForm((prev) => ({ ...prev, allergens: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">
                    Conseils d’utilisation
                  </label>
                  <input
                    type="text"
                    value={form.usageTips}
                    onChange={(e) => setForm((prev) => ({ ...prev, usageTips: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Origine</label>
                  <input
                    type="text"
                    value={form.origin}
                    onChange={(e) => setForm((prev) => ({ ...prev, origin: e.target.value }))}
                    placeholder="Ex. Italie"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2 text-sm text-[#14221B]">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
                    className="w-4 h-4 accent-[#07552F]"
                  />
                  <span>Publié sur la boutique publique</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                    className="w-4 h-4 accent-[#07552F]"
                  />
                  <span>Produit en vedette</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isNew}
                    onChange={(e) => setForm((prev) => ({ ...prev, isNew: e.target.checked }))}
                    className="w-4 h-4 accent-[#07552F]"
                  />
                  <span>Marquer comme nouveauté</span>
                </label>
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#B42318]" role="alert">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#07552F]/10">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium text-[#4E6056] hover:bg-[#F8F7F2]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{form.id ? 'Enregistrer les modifications' : 'Créer le produit'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer ce produit ?"
        description={`Le produit « ${deleteTarget?.name || ''} » sera définitivement retiré de Cloud Firestore et de la boutique publique.`}
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
