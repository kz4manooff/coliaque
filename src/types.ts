export type RouteView =
  | 'home'
  | 'boutique'
  | 'produit'
  | 'checkout'
  | 'recettes'
  | 'recette'
  | 'annuaire'
  | 'medecin'
  | 'livraison'
  | 'a-propos'
  | 'connexion'
  | 'compte'
  | 'mes-commandes'
  | 'admin';

export interface RouteState {
  view: RouteView;
  slug?: string;
}

export type ProductCategory = string;

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  weight: string;
  price: number;
  compareAtPrice?: number;
  stock?: number;
  sku?: string;
  category?: string;
  categoryId?: string;
  categories: ProductCategory[];
  tags?: string[];
  published?: boolean;
  active?: boolean;
  featured?: boolean;
  isNew?: boolean;
  inStock: boolean;
  shortDescription: string;
  description: string;
  ingredients: string;
  allergens: string;
  usageTips: string;
  origin: string;
  imageUrl?: string;
  image?: string;
  gallery?: string[];
  images?: string[];
  createdAt?: string;
  updatedAt?: string;
  visualVariant?: 'flour-c' | 'pasta-spaghetti' | 'bread-rustic' | 'bread-brioche' | 'snack-crackers' | 'snack-grissini' | 'sweet-hazelnut' | 'sweet-muffins';
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  imageUrl?: string;
  published?: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CartRecord {
  userId: string;
  items: CartItem[];
  updatedAt: string;
}

export interface WishlistRecord {
  userId: string;
  productIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type RecipeCategory =
  | 'Toutes'
  | 'Petit-déjeuner'
  | 'Pâtisserie'
  | 'Boulangerie'
  | 'Plats salés';

export interface RecipeIngredient {
  amount?: number;
  unit?: string;
  item: string;
  note?: string;
}

export interface Recipe {
  id: string;
  slug: string;
  title: string;
  category: Exclude<RecipeCategory, 'Toutes'>;
  prepTime: string;
  cookTime: string;
  totalTime: string;
  preparationTime?: string;
  cookingTime?: string;
  difficulty: 'Facile' | 'Intermédiaire' | 'Avancé';
  baseServings: number;
  shortDescription: string;
  description?: string;
  intro: string;
  content?: string;
  ingredients: RecipeIngredient[];
  steps: { title: string; detail: string }[];
  instructions?: { title: string; detail: string }[];
  tip: string;
  relatedProductIds: string[];
  image?: string;
  imageUrl?: string;
  published?: boolean;
  createdAt?: string;
  updatedAt?: string;
  visualVariant?: 'pancakes' | 'pizza' | 'cookies' | 'baghrir';
}

export type MedicalSpecialty =
  | 'Gastro-entérologue'
  | 'Nutritionniste'
  | 'Pédiatre'
  | 'Allergologue'
  | 'Médecin généraliste';

export interface Doctor {
  id: string;
  slug: string;
  name: string;
  specialty: MedicalSpecialty;
  city: string;
  neighborhood: string;
  addressDemo: string;
  phoneDemo: string;
  emailDemo: string;
  languages: string[];
  hoursDemo: string;
  summary: string;
  celiacFocus: string[];
  consultationTypes: string[];
  preparationNotes: string;
}

export type OrderStatus =
  | 'confirmée'
  | 'préparation'
  | 'expédiée'
  | 'livraison'
  | 'livrée';

export type ManagedOrderStatus =
  | 'en_attente'
  | 'confirmee'
  | 'expediee'
  | 'livree'
  | 'annulee';

export type PaymentStatus = 'en_attente' | 'paye' | 'echoue' | 'rembourse';

export interface OrderTimelineEvent {
  status: OrderStatus | ManagedOrderStatus;
  label: string;
  description: string;
  dateLabel?: string;
  completed: boolean;
  current?: boolean;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  weight: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderRecord {
  id?: string;
  orderCode: string;
  orderNumber?: string;
  customerUid?: string;
  userId?: string;
  createdAt: string;
  updatedAt?: string;
  customerName: string;
  phone: string;
  customerPhone?: string;
  email?: string;
  customerEmail?: string;
  city: string;
  address: string;
  shippingAddress?: string;
  notes?: string;
  paymentMethod: 'Paiement à la livraison';
  paymentStatus?: PaymentStatus;
  orderStatus?: ManagedOrderStatus;
  subtotal: number;
  shippingFee: number;
  deliveryFee?: number;
  total: number;
  estimatedWindow: string;
  status: OrderStatus | ManagedOrderStatus;
  items: OrderItemSnapshot[];
  isDemo?: boolean;
}

export interface AddressRecord {
  id: string;
  userId: string;
  fullName: string;
  phoneNumber: string;
  city: string;
  address: string;
  postalCode?: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface ReviewRecord {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  createdAt: string;
  updatedAt: string;
}

export type ContactMessageStatus = 'nouveau' | 'lu' | 'traite';

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: ContactMessageStatus;
  createdAt: string;
}

export interface AdminLogRecord {
  id: string;
  adminUid: string;
  action: string;
  targetCollection: string;
  targetId: string;
  timestamp: string;
}

export interface WebsiteSettings {
  websiteName?: string;
  logoUrl?: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  heroImageUrl: string;
  bannerText: string;
  bannerEnabled: boolean;
  bannerImageUrl: string;
  aboutTitle: string;
  aboutHistory: string;
  aboutMission: string;
  contactEmail: string;
  contactPhone: string;
  phoneNumber?: string;
  whatsApp?: string;
  contactHours: string;
  contactLocation: string;
  address?: string;
  deliveryIntro: string;
  freeShippingThreshold: number;
  currency?: string;
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    tiktok?: string;
  };
  catalogSeeded?: boolean;
  updatedAt?: string;
}

export interface AdminRecord {
  uid: string;
  email: string;
  displayName?: string;
  grantedBy?: string;
  createdAt: string;
}

export interface UserPreferences {
  newsletterOptIn?: boolean;
  language?: string;
}

export interface UserProfileRecord {
  uid: string;
  displayName?: string;
  email: string;
  photoURL?: string;
  phoneNumber?: string;
  addresses?: string[];
  preferences?: UserPreferences;
  role: 'customer';
  accountStatus: 'active' | 'suspended';
  createdAt: string;
  updatedAt?: string;
  lastLoginAt: string;
}

export interface ShippingZone {
  region: string;
  cities: string[];
  delay: string;
  fee: number;
}
