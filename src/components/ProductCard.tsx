import { Plus, Check, Heart } from 'lucide-react';
import { useState } from 'react';
import { Product } from '../types';
import { formatDH } from '../utils/format';
import { ProductVisual } from './VisualCardMedia';

interface ProductCardProps {
  product: Product;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
  onOpen: (slug: string) => void;
  onAddToCart: (productId: string) => void;
}

export function ProductCard({
  product,
  isWishlisted = false,
  onToggleWishlist,
  onOpen,
  onAddToCart,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product.id);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      className="group bg-white rounded-xl overflow-hidden border border-[#07552F]/10 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#07552F]/25 relative"
    >
      {onToggleWishlist && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-sm ${
            isWishlisted
              ? 'bg-[#07552F] text-white'
              : 'bg-white/90 text-[#4E6056] hover:text-[#07552F]'
          }`}
        >
          <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      )}
      <button
        type="button"
        onClick={() => onOpen(product.slug)}
        className="text-left flex flex-col flex-1 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#78B943]"
      >
        <div className="aspect-[4/3] w-full overflow-hidden">
          <ProductVisual product={product} className="w-full h-full" />
        </div>
        <div className="p-5 pb-3 flex-1 flex flex-col">
          <p className="text-xs text-[#4E6056]">
            <span>{product.categories[0]}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{product.weight}</span>
            {product.isNew && (
              <>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span className="text-[#07552F] font-medium">Nouveau</span>
              </>
            )}
          </p>
          <h3 className="mt-1.5 font-sans text-base font-semibold text-[#14221B] group-hover:text-[#07552F] transition-colors leading-snug">
            {product.name}
          </h3>
          <p className="mt-1.5 text-sm text-[#4E6056] line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>
      </button>

      <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-[#07552F]/6 mt-auto">
        <span className="text-[16px] font-semibold tabular-nums text-[#07552F]">
          {formatDH(product.price)}
        </span>
        <button
          type="button"
          onClick={handleQuickAdd}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78B943] ${
            justAdded
              ? 'bg-[#78B943] text-white'
              : 'bg-[#E6F0D7] text-[#07552F] hover:bg-[#07552F] hover:text-white'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Ajouté</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span>Ajouter</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
