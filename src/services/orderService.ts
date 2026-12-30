import { CartItem, OrderRecord, Product } from '../types';
import { calculateShippingFee, DEMO_ORDERS } from '../data/delivery';
import { createFirestoreOrder } from './firestoreService';

const ORDERS_STORAGE_KEY = 'coliaque_orders_v1';
const NEWSLETTER_STORAGE_KEY = 'coliaque_newsletter_v1';

export interface CreateOrderPayload {
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  notes?: string;
  cartItems: CartItem[];
  catalogProducts?: Product[];
}

export function getStoredOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function createCashOnDeliveryOrder(
  payload: CreateOrderPayload
): Promise<OrderRecord> {
  const sourceCatalog = payload.catalogProducts || [];

  const items = payload.cartItems
    .map((ci) => {
      const product = sourceCatalog.find((p) => p.id === ci.productId);
      if (!product) return null;
      return {
        productId: product.id,
        name: product.name,
        weight: product.weight,
        unitPrice: product.price,
        quantity: ci.quantity,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  if (items.length === 0) {
    throw new Error('Votre panier est vide.');
  }

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const { fee: shippingFee, delay } = calculateShippingFee(payload.city, subtotal);
  const randomSuffix = Math.floor(2000 + Math.random() * 7999);
  const orderCode = `CLQ-2026-${randomSuffix}`;

  const order: OrderRecord = {
    orderCode,
    createdAt: new Date().toISOString(),
    customerName: payload.customerName.trim(),
    phone: payload.phone.trim(),
    email: payload.email?.trim() || undefined,
    city: payload.city,
    address: payload.address.trim(),
    notes: payload.notes?.trim() || undefined,
    paymentMethod: 'Paiement à la livraison',
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    estimatedWindow: delay,
    status: 'en_attente',
    items,
    isDemo: false,
  };

  // Sauvegarde réelle dans Cloud Firestore (statut initial 'en_attente')
  await createFirestoreOrder(order);

  // Copie locale pour le suivi invité immédiat sur cet appareil
  const existing = getStoredOrders();
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([order, ...existing]));

  return order;
}

export function findOrderByCode(rawCode: string): OrderRecord | null {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;

  const userOrders = getStoredOrders();
  const matchUser = userOrders.find((o) => o.orderCode.toUpperCase() === code);
  if (matchUser) return matchUser;

  const matchDemo = DEMO_ORDERS.find((o) => o.orderCode.toUpperCase() === code);
  return matchDemo || null;
}

export function subscribeNewsletter(email: string): { alreadySubscribed: boolean } {
  const normalized = email.trim().toLowerCase();
  try {
    const raw = localStorage.getItem(NEWSLETTER_STORAGE_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (list.includes(normalized)) {
      return { alreadySubscribed: true };
    }
    localStorage.setItem(NEWSLETTER_STORAGE_KEY, JSON.stringify([...list, normalized]));
    return { alreadySubscribed: false };
  } catch {
    return { alreadySubscribed: false };
  }
}
