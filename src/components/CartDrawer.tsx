import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CartItem, Product } from '../types';
import { FREE_SHIPPING_THRESHOLD } from '../data/delivery';
import { formatDH } from '../utils/format';
import { ProductVisual } from './VisualCardMedia';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  products: Product[];
  freeShippingThreshold?: number;
  onClose: () => void;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onCheckout: () => void;
  onBrowseShop: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  products,
  freeShippingThreshold = FREE_SHIPPING_THRESHOLD,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
  onBrowseShop,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const detailedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = detailedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0
  );
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);
  const progressPct = Math.min(100, (subtotal / Math.max(1, freeShippingThreshold)) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Votre panier"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#14221B]/45 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <aside className="relative z-10 w-full max-w-[440px] h-full bg-white flex flex-col drawer-enter shadow-2xl">
        <div className="px-6 py-5 border-b border-[#07552F]/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#07552F]">Votre panier</h2>
            <p className="text-xs text-[#4E6056] mt-0.5 tabular-nums">
              {detailedItems.reduce((sum, i) => sum + i.quantity, 0)} article
              {detailedItems.reduce((sum, i) => sum + i.quantity, 0) > 1 ? 's' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-[#4E6056] hover:bg-[#F8F7F2] hover:text-[#07552F] transition-colors"
            aria-label="Fermer le panier"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {detailedItems.length > 0 && (
          <div className="px-6 py-3.5 bg-[#E6F0D7]/55 border-b border-[#07552F]/10">
            <p className="text-xs font-medium text-[#07552F] tabular-nums">
              {remainingForFree === 0
                ? 'Livraison offerte partout au Maroc débloquée.'
                : `Plus que ${formatDH(remainingForFree)} pour bénéficier de la livraison offerte.`}
            </p>
            <div className="mt-2 h-1.5 w-full bg-white rounded-full overflow-hidden">
              <div
                className="h-full bg-[#78B943] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {detailedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#E6F0D7] flex items-center justify-center text-[#07552F] mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#14221B]">
                Votre panier est vide
              </h3>
              <p className="text-sm text-[#4E6056] mt-1.5 max-w-[260px]">
                Parcourez nos farines, pâtes, pains et biscuits certifiés sans gluten.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseShop();
                }}
                className="mt-6 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
              >
                Découvrir nos produits
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#07552F]/10">
              {detailedItems.map(({ product, quantity }) => (
                <li key={product.id} className="py-4 first:pt-0 flex gap-4">
                  <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 border border-[#07552F]/10">
                    <ProductVisual product={product} className="w-full h-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-[#4E6056]">{product.brand}</p>
                        <h3 className="text-sm font-semibold text-[#14221B] leading-snug">
                          {product.name}
                        </h3>
                        <p className="text-xs text-[#4E6056] mt-0.5">{product.weight}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        className="p-1.5 text-[#4E6056] hover:text-[#B42318] transition-colors rounded-md"
                        aria-label={`Retirer ${product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#07552F]/20 rounded-lg bg-[#F8F7F2]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, quantity - 1)}
                          className="w-8 h-8 inline-flex items-center justify-center text-[#07552F] hover:bg-[#E6F0D7] rounded-l-lg transition-colors"
                          aria-label="Diminuer la quantité"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold tabular-nums text-[#14221B]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, quantity + 1)}
                          className="w-8 h-8 inline-flex items-center justify-center text-[#07552F] hover:bg-[#E6F0D7] rounded-r-lg transition-colors"
                          aria-label="Augmenter la quantité"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-semibold tabular-nums text-[#07552F]">
                        {formatDH(product.price * quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {detailedItems.length > 0 && (
          <div className="px-6 py-5 border-t border-[#07552F]/10 bg-[#F8F7F2] space-y-3">
            <div className="flex items-center justify-between text-sm text-[#4E6056]">
              <span>Sous-total produits</span>
              <span className="text-base font-semibold tabular-nums text-[#14221B]">
                {formatDH(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[#4E6056]">
              Frais de livraison calculés selon votre ville à l’étape suivante. Paiement à la livraison.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onCheckout();
              }}
              className="w-full bg-[#07552F] hover:bg-[#053E22] text-white py-3.5 px-5 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78B943]"
            >
              Passer la commande
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
