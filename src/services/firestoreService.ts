import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  AddressRecord,
  AdminLogRecord,
  AdminRecord,
  CartItem,
  CategoryRecord,
  ContactMessageRecord,
  ContactMessageStatus,
  ManagedOrderStatus,
  OrderRecord,
  PaymentStatus,
  Product,
  Recipe,
  ReviewRecord,
  ReviewStatus,
  UserPreferences,
  UserProfileRecord,
  WebsiteSettings,
} from '../types';
import { HERO_IMAGE } from '../constants/branding';
import { RECIPES } from '../data/recipes';
import { FREE_SHIPPING_THRESHOLD } from '../data/delivery';
import { slugify } from '../utils/format';

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  websiteName: 'Coliaque.ma',
  logoUrl: '',
  heroTitle: 'Le sans gluten, autrement !',
  heroSubtitle: 'Mangez librement. Vivez sereinement.',
  heroDescription:
    'Des produits certifiés sans gluten livrés partout au Maroc, des recettes gourmandes faciles à refaire chez soi et un annuaire dédié à l’accompagnement de la maladie cœliaque.',
  heroImageUrl: HERO_IMAGE,
  bannerText: 'Livraison offerte partout au Maroc dès 350 DH d’achats.',
  bannerEnabled: false,
  bannerImageUrl: '',
  aboutTitle: 'Rendre le quotidien sans gluten plus simple au Maroc',
  aboutHistory:
    'Au Maroc, découvrir un diagnostic de maladie cœliaque s’accompagne souvent de nombreuses questions : où trouver des farines fiables ? Comment adapter le pain, les gâteaux et les repas partagés en famille ? Coliaque.ma réunit au même endroit des produits certifiés sans gluten, des recettes accessibles et une information claire pour redonner goût et sérénité à chaque repas.',
  aboutMission:
    'Nous facilitons la vie quotidienne en rapprochant trois piliers essentiels : l’accès à des essentiels alimentaires sans gluten livrés partout au Maroc, une bibliothèque de recettes éprouvées et un annuaire médical dédié à la maladie cœliaque.',
  contactEmail: 'bonjour@coliaque.ma',
  contactPhone: 'Support lun–sam · 9h00 – 18h30',
  phoneNumber: '',
  whatsApp: '',
  contactHours: 'Du lundi au samedi · 9h00 – 18h30',
  contactLocation: 'Casablanca · Expédition nationale partout au Maroc',
  address: 'Casablanca, Maroc',
  deliveryIntro:
    'Chaque commande sans gluten est emballée séparément avec soin depuis Casablanca et expédiée dans tout le Royaume en 24 à 72 heures ouvrées.',
  freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  currency: 'DH',
  socialLinks: {
    instagram: '',
    facebook: '',
    tiktok: '',
  },
  catalogSeeded: false,
};

function tsToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function docToProduct(id: string, data: Record<string, unknown>): Product {
  const images = Array.isArray(data.images)
    ? data.images.filter((u): u is string => typeof u === 'string' && u.length > 0)
    : [];
  const primaryImage =
    typeof data.imageUrl === 'string' && data.imageUrl.length > 0
      ? data.imageUrl
      : typeof data.image === 'string' && data.image.length > 0
        ? data.image
        : images[0];
  const categories = Array.isArray(data.categories)
    ? data.categories.filter((c): c is string => typeof c === 'string' && c.length > 0)
    : typeof data.category === 'string' && data.category.length > 0
      ? [data.category]
      : ['Farines'];
  const primaryCategory =
    typeof data.category === 'string' && data.category.length > 0
      ? data.category
      : categories[0] || 'Farines';
  const isPublished =
    typeof data.published === 'boolean' ? data.published : data.active !== false;

  const gallery = Array.isArray(data.gallery)
    ? data.gallery.filter((u): u is string => typeof u === 'string' && u.length > 0)
    : images;
  const tags = Array.isArray(data.tags)
    ? data.tags.filter((t): t is string => typeof t === 'string' && t.length > 0)
    : [];

  return {
    id,
    slug: String(data.slug || slugify(String(data.name || id))),
    name: String(data.name || ''),
    brand: String(data.brand || ''),
    weight: String(data.weight || ''),
    price: Number(data.price || 0),
    compareAtPrice: typeof data.compareAtPrice === 'number' ? data.compareAtPrice : undefined,
    stock: typeof data.stock === 'number' ? data.stock : 0,
    sku: typeof data.sku === 'string' ? data.sku : undefined,
    category: primaryCategory,
    categoryId: typeof data.categoryId === 'string' ? data.categoryId : undefined,
    categories,
    tags,
    featured: Boolean(data.featured),
    isNew: Boolean(data.isNew),
    published: isPublished,
    active: isPublished,
    inStock: Boolean(data.inStock ?? (Number(data.stock || 0) > 0)),
    shortDescription: String(data.shortDescription || data.description || ''),
    description: String(data.description || ''),
    ingredients: String(data.ingredients || ''),
    allergens: String(data.allergens || ''),
    usageTips: String(data.usageTips || ''),
    origin: String(data.origin || ''),
    imageUrl: primaryImage,
    image: primaryImage,
    gallery: gallery.length > 0 ? gallery : primaryImage ? [primaryImage] : [],
    images: images.length > 0 ? images : primaryImage ? [primaryImage] : [],
    createdAt: tsToIso(data.createdAt),
    updatedAt: tsToIso(data.updatedAt),
    visualVariant:
      typeof data.visualVariant === 'string'
        ? (data.visualVariant as Product['visualVariant'])
        : undefined,
  };
}

function docToCategory(id: string, data: Record<string, unknown>): CategoryRecord {
  const imageUrl =
    typeof data.imageUrl === 'string' && data.imageUrl.length > 0
      ? data.imageUrl
      : typeof data.image === 'string'
        ? data.image
        : '';
  return {
    id,
    name: String(data.name || ''),
    slug: String(data.slug || slugify(String(data.name || id))),
    description: typeof data.description === 'string' ? data.description : '',
    image: imageUrl,
    imageUrl,
    published: typeof data.published === 'boolean' ? data.published : true,
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
    createdAt: data.createdAt ? tsToIso(data.createdAt) : undefined,
    updatedAt: data.updatedAt ? tsToIso(data.updatedAt) : undefined,
  };
}

function docToRecipe(id: string, data: Record<string, unknown>): Recipe {
  const imageUrl =
    typeof data.imageUrl === 'string' && data.imageUrl.length > 0
      ? data.imageUrl
      : typeof data.image === 'string' && data.image.length > 0
        ? data.image
        : undefined;
  const prepTime = String(data.prepTime || data.preparationTime || '');
  const cookTime = String(data.cookTime || data.cookingTime || '');
  const shortDescription = String(data.shortDescription || data.description || '');
  const intro = String(data.intro || data.content || '');
  const steps = Array.isArray(data.steps)
    ? (data.steps as Recipe['steps'])
    : Array.isArray(data.instructions)
      ? (data.instructions as Recipe['steps'])
      : [];

  return {
    id,
    slug: String(data.slug || slugify(String(data.title || id))),
    title: String(data.title || ''),
    category: (data.category as Recipe['category']) || 'Petit-déjeuner',
    prepTime,
    cookTime,
    totalTime: String(data.totalTime || ''),
    preparationTime: prepTime,
    cookingTime: cookTime,
    difficulty: (data.difficulty as Recipe['difficulty']) || 'Facile',
    baseServings: Number(data.baseServings || 4),
    shortDescription,
    description: shortDescription,
    intro,
    content: intro,
    ingredients: Array.isArray(data.ingredients)
      ? (data.ingredients as Recipe['ingredients'])
      : [],
    steps,
    instructions: steps,
    tip: String(data.tip || ''),
    relatedProductIds: Array.isArray(data.relatedProductIds)
      ? data.relatedProductIds.filter((i): i is string => typeof i === 'string')
      : [],
    image: imageUrl,
    imageUrl,
    published: typeof data.published === 'boolean' ? data.published : true,
    createdAt: data.createdAt ? tsToIso(data.createdAt) : undefined,
    updatedAt: data.updatedAt ? tsToIso(data.updatedAt) : undefined,
    visualVariant:
      typeof data.visualVariant === 'string'
        ? (data.visualVariant as Recipe['visualVariant'])
        : undefined,
  };
}

function docToOrder(id: string, data: Record<string, unknown>): OrderRecord {
  const status = (data.status || data.orderStatus || 'en_attente') as ManagedOrderStatus;
  const orderCode = String(data.orderCode || data.orderNumber || id);
  const customerUid =
    typeof data.customerUid === 'string'
      ? data.customerUid
      : typeof data.userId === 'string'
        ? data.userId
        : undefined;
  const shippingFee = Number(data.shippingFee ?? data.deliveryFee ?? 0);

  return {
    id,
    orderCode,
    orderNumber: orderCode,
    customerUid,
    userId: customerUid,
    createdAt: tsToIso(data.createdAt),
    updatedAt: data.updatedAt ? tsToIso(data.updatedAt) : undefined,
    customerName: String(data.customerName || ''),
    phone: String(data.phone || data.customerPhone || ''),
    customerPhone: String(data.customerPhone || data.phone || ''),
    email: typeof data.email === 'string' ? data.email : typeof data.customerEmail === 'string' ? data.customerEmail : undefined,
    customerEmail: typeof data.customerEmail === 'string' ? data.customerEmail : typeof data.email === 'string' ? data.email : undefined,
    city: String(data.city || ''),
    address: String(data.address || data.shippingAddress || ''),
    shippingAddress: String(data.shippingAddress || data.address || ''),
    notes: typeof data.notes === 'string' ? data.notes : undefined,
    paymentMethod: 'Paiement à la livraison',
    paymentStatus: (data.paymentStatus as PaymentStatus) || 'en_attente',
    orderStatus: status,
    subtotal: Number(data.subtotal || 0),
    shippingFee,
    deliveryFee: shippingFee,
    total: Number(data.total || 0),
    estimatedWindow: String(data.estimatedWindow || ''),
    status,
    items: Array.isArray(data.items) ? (data.items as OrderRecord['items']) : [],
    isDemo: false,
  };
}

function docToSettings(data: Record<string, unknown>): WebsiteSettings {
  const socialRaw =
    data.socialLinks && typeof data.socialLinks === 'object'
      ? (data.socialLinks as Record<string, unknown>)
      : {};
  return {
    websiteName: String(data.websiteName || DEFAULT_WEBSITE_SETTINGS.websiteName || 'Coliaque.ma'),
    logoUrl: typeof data.logoUrl === 'string' ? data.logoUrl : '',
    heroTitle: String(data.heroTitle || DEFAULT_WEBSITE_SETTINGS.heroTitle),
    heroSubtitle: String(data.heroSubtitle || DEFAULT_WEBSITE_SETTINGS.heroSubtitle),
    heroDescription: String(data.heroDescription || DEFAULT_WEBSITE_SETTINGS.heroDescription),
    heroImageUrl:
      typeof data.heroImageUrl === 'string' && data.heroImageUrl.length > 0
        ? data.heroImageUrl
        : DEFAULT_WEBSITE_SETTINGS.heroImageUrl,
    bannerText: String(data.bannerText || DEFAULT_WEBSITE_SETTINGS.bannerText),
    bannerEnabled: Boolean(data.bannerEnabled),
    bannerImageUrl: typeof data.bannerImageUrl === 'string' ? data.bannerImageUrl : '',
    aboutTitle: String(data.aboutTitle || DEFAULT_WEBSITE_SETTINGS.aboutTitle),
    aboutHistory: String(data.aboutHistory || DEFAULT_WEBSITE_SETTINGS.aboutHistory),
    aboutMission: String(data.aboutMission || DEFAULT_WEBSITE_SETTINGS.aboutMission),
    contactEmail: String(data.contactEmail || DEFAULT_WEBSITE_SETTINGS.contactEmail),
    contactPhone: String(data.contactPhone || DEFAULT_WEBSITE_SETTINGS.contactPhone),
    phoneNumber: typeof data.phoneNumber === 'string' ? data.phoneNumber : '',
    whatsApp: typeof data.whatsApp === 'string' ? data.whatsApp : '',
    contactHours: String(data.contactHours || DEFAULT_WEBSITE_SETTINGS.contactHours),
    contactLocation: String(data.contactLocation || DEFAULT_WEBSITE_SETTINGS.contactLocation),
    address: typeof data.address === 'string' ? data.address : '',
    deliveryIntro: String(data.deliveryIntro || DEFAULT_WEBSITE_SETTINGS.deliveryIntro),
    freeShippingThreshold:
      typeof data.freeShippingThreshold === 'number'
        ? data.freeShippingThreshold
        : DEFAULT_WEBSITE_SETTINGS.freeShippingThreshold,
    currency: typeof data.currency === 'string' && data.currency ? data.currency : 'DH',
    socialLinks: {
      instagram: typeof socialRaw.instagram === 'string' ? socialRaw.instagram : '',
      facebook: typeof socialRaw.facebook === 'string' ? socialRaw.facebook : '',
      tiktok: typeof socialRaw.tiktok === 'string' ? socialRaw.tiktok : '',
    },
    catalogSeeded: Boolean(data.catalogSeeded),
    updatedAt: data.updatedAt ? tsToIso(data.updatedAt) : undefined,
  };
}

// ==========================================
// REAL-TIME PUBLIC LISTENERS (STOREFRONT)
// ==========================================

export function subscribeActiveProducts(
  onData: (products: Product[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'products';
  const q = query(collection(db, path), where('published', '==', true), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        docToProduct(d.id, d.data() as Record<string, unknown>)
      );
      list.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
      onData(list);
    },
    (error) => {
      console.error('Public products listener error:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeAllProductsAdmin(
  onData: (products: Product[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'products';
  const q = query(collection(db, path), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        docToProduct(d.id, d.data() as Record<string, unknown>)
      );
      list.sort((a, b) => {
        const aTime = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const bTime = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return bTime - aTime;
      });
      onData(list);
    },
    (error) => {
      console.error('Admin products listener error:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeCategories(
  onData: (categories: CategoryRecord[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'categories';
  const q = query(collection(db, path), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        docToCategory(d.id, d.data() as Record<string, unknown>)
      );
      list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      onData(list);
    },
    (error) => {
      console.error('Categories listener error:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeRecipes(
  onData: (recipes: Recipe[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'recipes';
  const q = query(collection(db, path), limit(60));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        docToRecipe(d.id, d.data() as Record<string, unknown>)
      );
      onData(list);
    },
    (error) => {
      console.error('Recipes listener error:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeWebsiteSettings(
  onData: (settings: WebsiteSettings, exists: boolean) => void,
  onError?: (err: Error) => void
) {
  const ref = doc(db, 'website_settings', 'main');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onData(docToSettings(snap.data() as Record<string, unknown>), true);
      } else {
        onData(DEFAULT_WEBSITE_SETTINGS, false);
      }
    },
    (error) => {
      console.error('Settings listener error:', error);
      if (onError) onError(error);
    }
  );
}

// ==========================================
// ADMIN CRUD: PRODUCTS
// ==========================================

export async function adminListAllProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => docToProduct(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface SaveProductInput {
  id?: string;
  name: string;
  slug?: string;
  brand: string;
  weight: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  sku?: string;
  category?: string;
  categoryId?: string;
  categories: string[];
  tags?: string[];
  featured: boolean;
  isNew?: boolean;
  published?: boolean;
  active: boolean;
  shortDescription: string;
  description: string;
  ingredients?: string;
  allergens?: string;
  usageTips?: string;
  origin?: string;
  imageUrl?: string;
  image?: string;
  gallery?: string[];
  images?: string[];
  visualVariant?: Product['visualVariant'];
}

function buildProductPayload(input: SaveProductInput) {
  const cleanImages = (input.gallery || input.images || [])
    .filter((u) => typeof u === 'string' && u.trim().length > 0)
    .slice(0, 12);
  const primaryImage = (input.imageUrl || input.image || cleanImages[0] || '').trim().slice(0, 1000);
  const safeSlug = slugify(input.slug || input.name).slice(0, 160) || `produit-${Date.now()}`;
  const cleanCategories =
    input.categories.length > 0
      ? input.categories.slice(0, 10)
      : input.category
        ? [input.category]
        : ['Farines'];
  const primaryCategory = (input.category || cleanCategories[0] || 'Farines').trim().slice(0, 80);
  const isPublished =
    typeof input.published === 'boolean' ? input.published : Boolean(input.active);
  const galleryList = cleanImages.length > 0 ? cleanImages : primaryImage ? [primaryImage] : [];

  const base: Record<string, unknown> = {
    slug: safeSlug,
    name: input.name.trim().slice(0, 160),
    brand: input.brand.trim().slice(0, 100),
    weight: input.weight.trim().slice(0, 60),
    price: Math.max(0, Math.min(100000, Number(input.price) || 0)),
    stock: Math.max(0, Math.min(100000, Math.round(Number(input.stock) || 0))),
    category: primaryCategory,
    categories: cleanCategories,
    featured: Boolean(input.featured),
    isNew: Boolean(input.isNew),
    published: isPublished,
    active: isPublished,
    inStock: Number(input.stock) > 0,
    shortDescription: input.shortDescription.trim().slice(0, 400),
    description: input.description.trim().slice(0, 4000),
    ingredients: (input.ingredients || '').trim().slice(0, 2000),
    allergens: (input.allergens || '').trim().slice(0, 1000),
    usageTips: (input.usageTips || '').trim().slice(0, 1500),
    origin: (input.origin || '').trim().slice(0, 120),
    imageUrl: primaryImage,
    image: primaryImage,
    gallery: galleryList,
    images: galleryList,
    updatedAt: serverTimestamp(),
  };

  if (typeof input.compareAtPrice === 'number' && !Number.isNaN(input.compareAtPrice) && input.compareAtPrice >= 0) {
    base.compareAtPrice = Math.min(100000, input.compareAtPrice);
  }
  if (input.sku && input.sku.trim()) {
    base.sku = input.sku.trim().slice(0, 64);
  }
  if (input.categoryId && input.categoryId.trim()) {
    base.categoryId = input.categoryId.trim().slice(0, 128);
  }
  if (Array.isArray(input.tags)) {
    base.tags = input.tags.map((t) => t.trim()).filter(Boolean).slice(0, 15);
  }
  if (input.visualVariant) {
    base.visualVariant = input.visualVariant;
  }

  return base;
}

export async function logAdminAction(
  action: string,
  targetCollection: string,
  targetId: string
): Promise<void> {
  const adminUid = auth.currentUser?.uid;
  if (!adminUid) return;
  try {
    await addDoc(collection(db, 'adminLogs'), {
      adminUid,
      action: action.slice(0, 120),
      targetCollection: targetCollection.slice(0, 80),
      targetId: (targetId || 'unknown').slice(0, 128),
      timestamp: serverTimestamp(),
    });
  } catch (err) {
    console.error('Admin log write failed:', err);
  }
}

export async function adminSaveProduct(input: SaveProductInput): Promise<string> {
  const id = input.id || `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `products/${id}`;
  const payload = buildProductPayload(input);
  try {
    if (input.id) {
      await updateDoc(doc(db, 'products', id), payload);
      void logAdminAction('update_product', 'products', id);
    } else {
      await setDoc(doc(db, 'products', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      void logAdminAction('create_product', 'products', id);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function adminToggleProductField(
  id: string,
  patch: Partial<Pick<Product, 'active' | 'published' | 'featured' | 'stock' | 'inStock'>>
): Promise<void> {
  const path = `products/${id}`;
  const normalized: Record<string, unknown> = { ...patch, updatedAt: serverTimestamp() };
  if (typeof patch.published === 'boolean') {
    normalized.active = patch.published;
  } else if (typeof patch.active === 'boolean') {
    normalized.published = patch.active;
  }
  try {
    await updateDoc(doc(db, 'products', id), normalized);
    void logAdminAction('toggle_product', 'products', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteProduct(id: string): Promise<void> {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
    void logAdminAction('delete_product', 'products', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// ADMIN CRUD: CATEGORIES
// ==========================================

export async function adminSaveCategory(input: {
  id?: string;
  name: string;
  description?: string;
  image?: string;
  imageUrl?: string;
  published?: boolean;
  sortOrder?: number;
}): Promise<string> {
  const id = input.id || `cat-${slugify(input.name)}-${Date.now().toString(36).slice(-4)}`;
  const path = `categories/${id}`;
  const img = (input.imageUrl || input.image || '').trim().slice(0, 1000);
  const payload: Record<string, unknown> = {
    name: input.name.trim().slice(0, 80),
    slug: slugify(input.name).slice(0, 100) || `cat-${Date.now()}`,
    description: (input.description || '').trim().slice(0, 400),
    image: img,
    imageUrl: img,
    published: typeof input.published === 'boolean' ? input.published : true,
    sortOrder: Math.max(0, Math.min(1000, Number(input.sortOrder) || 0)),
    updatedAt: serverTimestamp(),
  };
  try {
    if (input.id) {
      await updateDoc(doc(db, 'categories', id), payload);
      void logAdminAction('update_category', 'categories', id);
    } else {
      await setDoc(doc(db, 'categories', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      void logAdminAction('create_category', 'categories', id);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function adminDeleteCategory(id: string): Promise<void> {
  const path = `categories/${id}`;
  try {
    await deleteDoc(doc(db, 'categories', id));
    void logAdminAction('delete_category', 'categories', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// ADMIN CRUD: RECIPES
// ==========================================

export interface SaveRecipeInput {
  id?: string;
  title: string;
  category: Recipe['category'];
  prepTime: string;
  cookTime: string;
  totalTime: string;
  difficulty: Recipe['difficulty'];
  baseServings: number;
  shortDescription: string;
  intro?: string;
  ingredients: Recipe['ingredients'];
  steps: Recipe['steps'];
  tip?: string;
  relatedProductIds?: string[];
  image?: string;
  imageUrl?: string;
  published?: boolean;
  visualVariant?: Recipe['visualVariant'];
}

export async function adminSaveRecipe(input: SaveRecipeInput): Promise<string> {
  const id = input.id || `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `recipes/${id}`;
  const img = (input.imageUrl || input.image || '').trim().slice(0, 1000);
  const prep = input.prepTime.trim().slice(0, 40);
  const cook = input.cookTime.trim().slice(0, 40);
  const desc = input.shortDescription.trim().slice(0, 400);
  const intro = (input.intro || '').trim().slice(0, 2000);
  const stepsList = input.steps.slice(0, 40);

  const payload: Record<string, unknown> = {
    slug: slugify(input.title).slice(0, 160) || `recette-${Date.now()}`,
    title: input.title.trim().slice(0, 160),
    category: input.category,
    prepTime: prep,
    cookTime: cook,
    preparationTime: prep,
    cookingTime: cook,
    totalTime: input.totalTime.trim().slice(0, 40),
    difficulty: input.difficulty,
    baseServings: Math.max(1, Math.min(50, Math.round(Number(input.baseServings) || 4))),
    shortDescription: desc,
    description: desc,
    intro,
    content: intro,
    ingredients: input.ingredients.slice(0, 60),
    steps: stepsList,
    instructions: stepsList,
    tip: (input.tip || '').trim().slice(0, 1000),
    relatedProductIds: (input.relatedProductIds || []).slice(0, 20),
    image: img,
    imageUrl: img,
    published: typeof input.published === 'boolean' ? input.published : true,
    updatedAt: serverTimestamp(),
  };

  if (input.visualVariant) {
    payload.visualVariant = input.visualVariant;
  }

  try {
    if (input.id) {
      await updateDoc(doc(db, 'recipes', id), payload);
      void logAdminAction('update_recipe', 'recipes', id);
    } else {
      await setDoc(doc(db, 'recipes', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      void logAdminAction('create_recipe', 'recipes', id);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function adminDeleteRecipe(id: string): Promise<void> {
  const path = `recipes/${id}`;
  try {
    await deleteDoc(doc(db, 'recipes', id));
    void logAdminAction('delete_recipe', 'recipes', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// ORDERS (PUBLIC CREATE + REAL-TIME SYNC)
// ==========================================

export async function createFirestoreOrder(order: OrderRecord): Promise<string> {
  const docId = order.orderCode.replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `orders/${docId}`;
  const uid = auth.currentUser?.uid;
  const payload: Record<string, unknown> = {
    orderCode: order.orderCode,
    orderNumber: order.orderCode,
    customerName: order.customerName.trim().slice(0, 120),
    phone: order.phone.trim().slice(0, 30),
    customerPhone: order.phone.trim().slice(0, 30),
    city: order.city.trim().slice(0, 80),
    address: order.address.trim().slice(0, 500),
    shippingAddress: `${order.address.trim()} — ${order.city.trim()}`.slice(0, 600),
    paymentMethod: 'Paiement à la livraison',
    paymentStatus: 'en_attente',
    orderStatus: 'en_attente',
    subtotal: Number(order.subtotal.toFixed(2)),
    shippingFee: Number(order.shippingFee.toFixed(2)),
    deliveryFee: Number(order.shippingFee.toFixed(2)),
    total: Number(order.total.toFixed(2)),
    estimatedWindow: order.estimatedWindow.slice(0, 80),
    status: 'en_attente',
    items: order.items.slice(0, 40),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (order.email) {
    const cleanEmail = order.email.trim().slice(0, 180);
    payload.email = cleanEmail;
    payload.customerEmail = cleanEmail;
  }
  if (order.notes) payload.notes = order.notes.trim().slice(0, 500);
  if (uid) {
    payload.customerUid = uid;
    payload.userId = uid;
  }

  try {
    await setDoc(doc(db, 'orders', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminListOrders(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => docToOrder(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeAllOrdersAdmin(
  onData: (orders: OrderRecord[]) => void,
  onError?: (err: Error) => void
) {
  const q = query(collection(db, 'orders'), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => docToOrder(d.id, d.data() as Record<string, unknown>));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(list);
    },
    (err) => {
      console.error('Admin orders listener error:', err);
      if (onError) onError(err);
    }
  );
}

export async function adminUpdateOrderStatus(
  orderId: string,
  status: ManagedOrderStatus,
  paymentStatus?: PaymentStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  const patch: Record<string, unknown> = {
    status,
    orderStatus: status,
    updatedAt: serverTimestamp(),
  };
  if (paymentStatus) {
    patch.paymentStatus = paymentStatus;
  }
  try {
    await updateDoc(doc(db, 'orders', orderId), patch);
    void logAdminAction(`update_order_status:${status}`, 'orders', orderId);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
    void logAdminAction('delete_order', 'orders', orderId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function findFirestoreOrderByCodeForSignedIn(
  orderCode: string
): Promise<OrderRecord | null> {
  if (!auth.currentUser) return null;
  const docId = orderCode.trim().toUpperCase().replace(/[^a-zA-Z0-9_-]/g, '');
  if (!docId) return null;
  try {
    const snap = await getDoc(doc(db, 'orders', docId));
    if (!snap.exists()) return null;
    return docToOrder(snap.id, snap.data() as Record<string, unknown>);
  } catch {
    return null;
  }
}

export async function listUserOrders(uid: string): Promise<OrderRecord[]> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return [];
  const path = 'orders';
  try {
    const q = query(collection(db, path), where('customerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => docToOrder(d.id, d.data() as Record<string, unknown>));
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeUserOrders(
  uid: string,
  onData: (orders: OrderRecord[]) => void,
  onError?: (err: Error) => void
) {
  const q = query(collection(db, 'orders'), where('customerUid', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => docToOrder(d.id, d.data() as Record<string, unknown>));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(list);
    },
    (err) => {
      console.error('User orders listener error:', err);
      if (onError) onError(err);
    }
  );
}

// ==========================================
// CARTS (AUTHENTICATED REAL-TIME SYNC)
// ==========================================

export async function getUserCart(uid: string): Promise<CartItem[] | null> {
  try {
    const snap = await getDoc(doc(db, 'carts', uid));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    if (!Array.isArray(data.items)) return [];
    return data.items.filter(
      (i): i is CartItem =>
        Boolean(i) &&
        typeof (i as CartItem).productId === 'string' &&
        typeof (i as CartItem).quantity === 'number' &&
        (i as CartItem).quantity > 0
    );
  } catch (err) {
    console.error('Cart load error:', err);
    return null;
  }
}

export async function saveUserCart(uid: string, items: CartItem[]): Promise<void> {
  try {
    const clean = items
      .filter((i) => i.productId && i.quantity > 0)
      .slice(0, 60)
      .map((i) => ({ productId: i.productId, quantity: Math.max(1, Math.round(i.quantity)) }));
    await setDoc(doc(db, 'carts', uid), {
      userId: uid,
      items: clean,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.error('Cart sync error:', err);
  }
}

export function subscribeUserCart(
  uid: string,
  onData: (items: CartItem[]) => void
) {
  return onSnapshot(
    doc(db, 'carts', uid),
    (snap) => {
      if (!snap.exists()) {
        onData([]);
        return;
      }
      const data = snap.data() as Record<string, unknown>;
      const items = Array.isArray(data.items)
        ? data.items.filter(
            (i): i is CartItem =>
              Boolean(i) &&
              typeof (i as CartItem).productId === 'string' &&
              typeof (i as CartItem).quantity === 'number' &&
              (i as CartItem).quantity > 0
          )
        : [];
      onData(items);
    },
    (err) => {
      console.error('Cart listener error:', err);
    }
  );
}

// ==========================================
// WISHLISTS (AUTHENTICATED REAL-TIME SYNC)
// ==========================================

export function subscribeUserWishlist(
  uid: string,
  onData: (productIds: string[]) => void
) {
  return onSnapshot(
    doc(db, 'wishlists', uid),
    (snap) => {
      if (!snap.exists()) {
        onData([]);
        return;
      }
      const data = snap.data() as Record<string, unknown>;
      const ids = Array.isArray(data.productIds)
        ? data.productIds.filter((id): id is string => typeof id === 'string')
        : [];
      onData(ids);
    },
    (err) => {
      console.error('Wishlist listener error:', err);
    }
  );
}

export async function saveUserWishlist(uid: string, productIds: string[]): Promise<void> {
  const uniqueIds = Array.from(new Set(productIds.filter(Boolean))).slice(0, 100);
  const ref = doc(db, 'wishlists', uid);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        userId: uid,
        productIds: uniqueIds,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        productIds: uniqueIds,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `wishlists/${uid}`);
  }
}

// ==========================================
// USER SAVED ADDRESSES
// ==========================================

function docToAddress(id: string, data: Record<string, unknown>): AddressRecord {
  return {
    id,
    userId: String(data.userId || ''),
    fullName: String(data.fullName || ''),
    phoneNumber: String(data.phoneNumber || ''),
    city: String(data.city || ''),
    address: String(data.address || ''),
    postalCode: typeof data.postalCode === 'string' ? data.postalCode : '',
    isDefault: Boolean(data.isDefault),
    createdAt: tsToIso(data.createdAt),
    updatedAt: tsToIso(data.updatedAt),
  };
}

export function subscribeUserAddresses(
  uid: string,
  onData: (addresses: AddressRecord[]) => void,
  onError?: (err: Error) => void
) {
  const q = query(collection(db, 'addresses'), where('userId', '==', uid), limit(25));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => docToAddress(d.id, d.data() as Record<string, unknown>));
      list.sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
      onData(list);
    },
    (err) => {
      console.error('Addresses listener error:', err);
      if (onError) onError(err);
    }
  );
}

export async function saveUserAddress(input: {
  id?: string;
  userId: string;
  fullName: string;
  phoneNumber: string;
  city: string;
  address: string;
  postalCode?: string;
  isDefault?: boolean;
}): Promise<string> {
  const id = input.id || `addr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `addresses/${id}`;
  const payload: Record<string, unknown> = {
    userId: input.userId,
    fullName: input.fullName.trim().slice(0, 120),
    phoneNumber: input.phoneNumber.trim().slice(0, 30),
    city: input.city.trim().slice(0, 80),
    address: input.address.trim().slice(0, 500),
    postalCode: (input.postalCode || '').trim().slice(0, 20),
    isDefault: Boolean(input.isDefault),
    updatedAt: serverTimestamp(),
  };

  try {
    if (input.isDefault) {
      const existingSnap = await getDocs(
        query(collection(db, 'addresses'), where('userId', '==', input.userId), limit(25))
      );
      const batch = writeBatch(db);
      existingSnap.docs.forEach((d) => {
        if (d.id !== id && d.data().isDefault) {
          batch.update(d.ref, { isDefault: false, updatedAt: serverTimestamp() });
        }
      });
      await batch.commit();
    }

    if (input.id) {
      await updateDoc(doc(db, 'addresses', id), payload);
    } else {
      await setDoc(doc(db, 'addresses', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteUserAddress(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'addresses', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `addresses/${id}`);
  }
}

// ==========================================
// PRODUCT REVIEWS (OWNERSHIP + MODERATION)
// ==========================================

function docToReview(id: string, data: Record<string, unknown>): ReviewRecord {
  return {
    id,
    productId: String(data.productId || ''),
    userId: String(data.userId || ''),
    userName: String(data.userName || 'Client'),
    rating: Math.max(1, Math.min(5, Number(data.rating || 5))),
    comment: String(data.comment || ''),
    status: (data.status as ReviewStatus) || 'pending',
    createdAt: tsToIso(data.createdAt),
    updatedAt: tsToIso(data.updatedAt),
  };
}

export function subscribeApprovedProductReviews(
  productId: string,
  onData: (reviews: ReviewRecord[]) => void,
  onError?: (err: Error) => void
) {
  const q = query(
    collection(db, 'reviews'),
    where('status', '==', 'approved'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => docToReview(d.id, d.data() as Record<string, unknown>))
        .filter((r) => r.productId === productId);
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(list);
    },
    (err) => {
      console.error('Product reviews listener error:', err);
      if (onError) onError(err);
    }
  );
}

export function subscribeAllReviewsAdmin(
  onData: (reviews: ReviewRecord[]) => void,
  onError?: (err: Error) => void
) {
  const q = query(collection(db, 'reviews'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => docToReview(d.id, d.data() as Record<string, unknown>));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(list);
    },
    (err) => {
      console.error('Admin reviews listener error:', err);
      if (onError) onError(err);
    }
  );
}

export async function submitProductReview(input: {
  productId: string;
  userName: string;
  rating: number;
  comment: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Connectez-vous avec Google pour publier un avis.');
  }
  const id = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'reviews', id), {
      productId: input.productId,
      userId: uid,
      userName: input.userName.trim().slice(0, 120) || 'Client Coliaque.ma',
      rating: Math.max(1, Math.min(5, Math.round(input.rating))),
      comment: input.comment.trim().slice(0, 1500),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
  }
}

export async function adminModerateReview(id: string, status: ReviewStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'reviews', id), {
      status,
      updatedAt: serverTimestamp(),
    });
    void logAdminAction(`moderate_review:${status}`, 'reviews', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${id}`);
  }
}

export async function deleteProductReview(id: string, isAdminAction = false): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reviews', id));
    if (isAdminAction) {
      void logAdminAction('delete_review', 'reviews', id);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
  }
}

// ==========================================
// CONTACT MESSAGES (PUBLIC CREATE, ADMIN READ)
// ==========================================

function docToContactMessage(id: string, data: Record<string, unknown>): ContactMessageRecord {
  return {
    id,
    name: String(data.name || ''),
    email: String(data.email || ''),
    subject: typeof data.subject === 'string' ? data.subject : '',
    message: String(data.message || ''),
    status: (data.status as ContactMessageStatus) || 'nouveau',
    createdAt: tsToIso(data.createdAt),
  };
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  subject?: string;
  message: string;
}): Promise<string> {
  const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      name: input.name.trim().slice(0, 120),
      email: input.email.trim().slice(0, 180),
      subject: (input.subject || 'Support client').trim().slice(0, 160),
      message: input.message.trim().slice(0, 3000),
      status: 'nouveau',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `contactMessages/${id}`);
  }
}

export function subscribeContactMessagesAdmin(
  onData: (messages: ContactMessageRecord[]) => void,
  onError?: (err: Error) => void
) {
  const q = query(collection(db, 'contactMessages'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) =>
        docToContactMessage(d.id, d.data() as Record<string, unknown>)
      );
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(list);
    },
    (err) => {
      console.error('Admin contactMessages listener error:', err);
      if (onError) onError(err);
    }
  );
}

export async function adminUpdateContactMessageStatus(
  id: string,
  status: ContactMessageStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactMessages', id), { status });
    void logAdminAction(`update_message_status:${status}`, 'contactMessages', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${id}`);
  }
}

export async function adminDeleteContactMessage(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'contactMessages', id));
    void logAdminAction('delete_message', 'contactMessages', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `contactMessages/${id}`);
  }
}

// ==========================================
// ADMIN ACTIVITY LOGS (APPEND-ONLY)
// ==========================================

export function subscribeAdminLogs(
  onData: (logs: AdminLogRecord[]) => void,
  onError?: (err: Error) => void
) {
  const q = query(collection(db, 'adminLogs'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          adminUid: String(data.adminUid || ''),
          action: String(data.action || ''),
          targetCollection: String(data.targetCollection || ''),
          targetId: String(data.targetId || ''),
          timestamp: tsToIso(data.timestamp),
        };
      });
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      onData(list);
    },
    (err) => {
      console.error('Admin logs listener error:', err);
      if (onError) onError(err);
    }
  );
}

// ==========================================
// WEBSITE SETTINGS
// ==========================================

export async function adminSaveWebsiteSettings(
  settings: Partial<WebsiteSettings>
): Promise<void> {
  const path = 'website_settings/main';
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  const strLimits: Record<string, number> = {
    websiteName: 100,
    logoUrl: 1000,
    heroTitle: 160,
    heroSubtitle: 160,
    heroDescription: 800,
    heroImageUrl: 1000,
    bannerText: 300,
    bannerImageUrl: 1000,
    aboutTitle: 160,
    aboutHistory: 3000,
    aboutMission: 3000,
    contactEmail: 180,
    contactPhone: 80,
    phoneNumber: 80,
    whatsApp: 80,
    contactHours: 120,
    contactLocation: 200,
    address: 300,
    deliveryIntro: 1000,
    currency: 16,
  };

  for (const [key, max] of Object.entries(strLimits)) {
    const val = settings[key as keyof WebsiteSettings];
    if (typeof val === 'string') {
      payload[key] = val.trim().slice(0, max);
    }
  }
  if (typeof settings.bannerEnabled === 'boolean') {
    payload.bannerEnabled = settings.bannerEnabled;
  }
  if (typeof settings.freeShippingThreshold === 'number') {
    payload.freeShippingThreshold = Math.max(0, Math.min(100000, settings.freeShippingThreshold));
  }
  if (settings.socialLinks && typeof settings.socialLinks === 'object') {
    payload.socialLinks = {
      instagram: (settings.socialLinks.instagram || '').trim().slice(0, 300),
      facebook: (settings.socialLinks.facebook || '').trim().slice(0, 300),
      tiktok: (settings.socialLinks.tiktok || '').trim().slice(0, 300),
    };
  }
  if (typeof settings.catalogSeeded === 'boolean') {
    payload.catalogSeeded = settings.catalogSeeded;
  }

  try {
    await setDoc(doc(db, 'website_settings', 'main'), payload, { merge: true });
    void logAdminAction('update_settings', 'website_settings', 'main');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ==========================================
// USER PROFILE EDITING & ADMIN MANAGEMENT
// ==========================================

export async function updateOwnUserProfile(
  uid: string,
  patch: {
    displayName?: string;
    phoneNumber?: string;
    photoURL?: string;
    preferences?: UserPreferences;
  }
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) {
    throw new Error('Action non autorisée.');
  }
  const updateData: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (typeof patch.displayName === 'string') {
    updateData.displayName = patch.displayName.trim().slice(0, 120);
  }
  if (typeof patch.phoneNumber === 'string') {
    updateData.phoneNumber = patch.phoneNumber.trim().slice(0, 30);
  }
  if (typeof patch.photoURL === 'string') {
    updateData.photoURL = patch.photoURL.trim().slice(0, 500);
  }
  if (patch.preferences && typeof patch.preferences === 'object') {
    updateData.preferences = {
      newsletterOptIn: Boolean(patch.preferences.newsletterOptIn),
      language: String(patch.preferences.language || 'fr').slice(0, 12),
    };
  }
  try {
    await updateDoc(doc(db, 'users', uid), updateData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function adminUpdateUserStatus(
  uid: string,
  accountStatus: 'active' | 'suspended'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      accountStatus,
      updatedAt: serverTimestamp(),
    });
    void logAdminAction(`update_user_status:${accountStatus}`, 'users', uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

// ==========================================
// OVERVIEW METRICS, USERS & ADMINS
// ==========================================

export interface OverviewStats {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  totalRecipes: number;
  pendingReviews?: number;
  unreadMessages?: number;
}

export async function adminFetchOverviewStats(): Promise<OverviewStats> {
  try {
    const [prodSnap, ordSnap, userSnap, recSnap, revSnap, msgSnap] = await Promise.all([
      getCountFromServer(collection(db, 'products')),
      getCountFromServer(collection(db, 'orders')),
      getCountFromServer(collection(db, 'users')),
      getCountFromServer(collection(db, 'recipes')),
      getCountFromServer(query(collection(db, 'reviews'), where('status', '==', 'pending'))),
      getCountFromServer(query(collection(db, 'contactMessages'), where('status', '==', 'nouveau'))),
    ]);
    return {
      totalProducts: prodSnap.data().count,
      totalOrders: ordSnap.data().count,
      totalCustomers: userSnap.data().count,
      totalRecipes: recSnap.data().count,
      pendingReviews: revSnap.data().count,
      unreadMessages: msgSnap.data().count,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'overview_counts');
  }
}

export async function adminListUsers(): Promise<UserProfileRecord[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        uid: d.id,
        displayName: String(data.displayName || ''),
        email: String(data.email || ''),
        photoURL: String(data.photoURL || ''),
        phoneNumber: typeof data.phoneNumber === 'string' ? data.phoneNumber : '',
        preferences:
          data.preferences && typeof data.preferences === 'object'
            ? (data.preferences as UserPreferences)
            : undefined,
        role: 'customer',
        accountStatus: data.accountStatus === 'suspended' ? 'suspended' : 'active',
        createdAt: tsToIso(data.createdAt),
        updatedAt: data.updatedAt ? tsToIso(data.updatedAt) : undefined,
        lastLoginAt: tsToIso(data.lastLoginAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminListAdmins(): Promise<AdminRecord[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        uid: d.id,
        email: String(data.email || ''),
        displayName: String(data.displayName || ''),
        grantedBy: String(data.grantedBy || ''),
        createdAt: tsToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminAddAdmin(input: {
  uid: string;
  email: string;
  displayName?: string;
}): Promise<void> {
  const uid = input.uid.trim();
  const path = `admins/${uid}`;
  try {
    await setDoc(doc(db, 'admins', uid), {
      uid,
      email: input.email.trim().slice(0, 180),
      displayName: (input.displayName || '').trim().slice(0, 120),
      grantedBy: auth.currentUser?.uid || 'bootstrap',
      createdAt: serverTimestamp(),
    });
    void logAdminAction('add_admin', 'admins', uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminRemoveAdmin(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
    void logAdminAction('remove_admin', 'admins', uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// ONE-TIME INITIAL CATALOG SEED (ADMIN ACTION)
// ==========================================

export async function seedInitialCatalogToFirestore(): Promise<void> {
  try {
    const batch = writeBatch(db);

    const initialCategories = [
      'Farines',
      'Pâtes',
      'Biscuits',
      'Pains',
      'Snacks',
      'Produits sucrés',
      'Nouveautés',
    ];

    initialCategories.forEach((name, idx) => {
      const slug = slugify(name);
      const ref = doc(db, 'categories', `cat-${slug}`);
      batch.set(
        ref,
        {
          name,
          slug,
          description: `Produits sans gluten de la gamme ${name}.`,
          image: '',
          imageUrl: '',
          published: true,
          sortOrder: idx,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    });

    RECIPES.forEach((r) => {
      const ref = doc(db, 'recipes', r.id);
      const payload: Record<string, unknown> = {
        slug: r.slug,
        title: r.title,
        category: r.category,
        prepTime: r.prepTime,
        cookTime: r.cookTime,
        preparationTime: r.prepTime,
        cookingTime: r.cookTime,
        totalTime: r.totalTime,
        difficulty: r.difficulty,
        baseServings: r.baseServings,
        shortDescription: r.shortDescription,
        description: r.shortDescription,
        intro: r.intro,
        content: r.intro,
        ingredients: r.ingredients,
        steps: r.steps,
        instructions: r.steps,
        tip: r.tip,
        relatedProductIds: r.relatedProductIds,
        image: r.image || '',
        imageUrl: r.image || '',
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (r.visualVariant) {
        payload.visualVariant = r.visualVariant;
      }
      batch.set(ref, payload, { merge: true });
    });

    const settingsRef = doc(db, 'website_settings', 'main');
    batch.set(
      settingsRef,
      {
        ...DEFAULT_WEBSITE_SETTINGS,
        catalogSeeded: true,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    await batch.commit();
    void logAdminAction('seed_catalog', 'website_settings', 'main');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_initial_catalog');
  }
}
