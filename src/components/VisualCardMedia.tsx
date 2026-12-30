import { useState } from 'react';
import { WheatOff } from 'lucide-react';
import { Product, Recipe } from '../types';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

function ProductIllustration({ product }: { product: Product }) {
  const variant = product.visualVariant;

  const palettes: Record<
    NonNullable<Product['visualVariant']>,
    { bg: string; accent: string; secondary: string; label: string; sub: string }
  > = {
    'flour-c': {
      bg: '#F3F1E8',
      accent: '#07552F',
      secondary: '#78B943',
      label: product.brand,
      sub: product.weight,
    },
    'pasta-spaghetti': {
      bg: '#F5F0E1',
      accent: '#9A6F22',
      secondary: '#07552F',
      label: product.brand,
      sub: product.weight,
    },
    'bread-rustic': {
      bg: '#EFECE3',
      accent: '#5B432C',
      secondary: '#78B943',
      label: product.brand,
      sub: product.weight,
    },
    'bread-brioche': {
      bg: '#F6F1E6',
      accent: '#7A5424',
      secondary: '#78B943',
      label: product.brand,
      sub: product.weight,
    },
    'snack-crackers': {
      bg: '#EDF3E4',
      accent: '#07552F',
      secondary: '#78B943',
      label: product.brand,
      sub: product.weight,
    },
    'snack-grissini': {
      bg: '#F2EFE6',
      accent: '#6E552F',
      secondary: '#78B943',
      label: product.brand,
      sub: product.weight,
    },
    'sweet-hazelnut': {
      bg: '#EFECE6',
      accent: '#4A2F22',
      secondary: '#78B943',
      label: product.brand,
      sub: product.weight,
    },
    'sweet-muffins': {
      bg: '#F4F0E9',
      accent: '#4F3424',
      secondary: '#78B943',
      label: product.brand,
      sub: product.weight,
    },
  };

  const p = palettes[variant || 'flour-c'];

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center p-6 relative overflow-hidden"
      style={{ backgroundColor: p.bg }}
    >
      {/* Subtle botanical arch backdrop */}
      <svg
        viewBox="0 0 280 210"
        className="w-full h-full max-w-[260px]"
        aria-hidden="true"
      >
        <ellipse cx="140" cy="176" rx="76" ry="12" fill="rgba(7,85,47,0.08)" />

        {/* Stylized packaging silhouettes per variant */}
        {variant === 'flour-c' && (
          <g>
            <path d="M90 54L190 54L198 168L82 168Z" fill="#FFFFFF" stroke="#DCD8CB" strokeWidth="1.5" />
            <path d="M90 54L190 54L187 38L93 38Z" fill="#E6F0D7" stroke="#CBD8B8" strokeWidth="1.2" />
            <rect x="86" y="88" width="108" height="46" fill={p.accent} />
            <text x="140" y="109" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="Fraunces, Georgia, serif" fontWeight="600">
              {product.brand}
            </text>
            <text x="140" y="125" textAnchor="middle" fill="#E6F0D7" fontSize="9" fontFamily="DM Sans, sans-serif">
              Sans gluten · {product.weight}
            </text>
            <circle cx="140" cy="68" r="7" fill="#E6F0D7" stroke={p.secondary} strokeWidth="1.2" />
            <path d="M136 72L144 64" stroke={p.secondary} strokeWidth="1.5" strokeLinecap="round" />
            {/* Botanical sprig */}
            <path d="M210 158C214 142 224 134 232 132C228 144 220 154 210 158Z" fill={p.secondary} opacity="0.5" />
          </g>
        )}

        {variant === 'pasta-spaghetti' && (
          <g>
            <rect x="104" y="34" width="72" height="136" rx="8" fill="#FFFFFF" stroke="#DCD8CB" strokeWidth="1.5" />
            <g stroke="#D9A844" strokeWidth="2.5" strokeLinecap="round">
              <line x1="118" y1="48" x2="118" y2="156" />
              <line x1="126" y1="46" x2="126" y2="158" />
              <line x1="134" y1="48" x2="134" y2="156" />
              <line x1="142" y1="46" x2="142" y2="158" />
              <line x1="150" y1="48" x2="150" y2="156" />
              <line x1="158" y1="46" x2="158" y2="158" />
            </g>
            <rect x="104" y="84" width="72" height="42" fill={p.secondary} />
            <text x="140" y="103" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="Fraunces, Georgia, serif" fontWeight="600">
              Maïs & Riz
            </text>
            <text x="140" y="117" textAnchor="middle" fill="#E6F0D7" fontSize="8.5" fontFamily="DM Sans, sans-serif">
              {product.weight}
            </text>
          </g>
        )}

        {(variant === 'bread-rustic' || variant === 'bread-brioche') && (
          <g>
            <rect x="66" y="70" width="148" height="96" rx="18" fill="#FFFFFF" stroke="#D8D2C5" strokeWidth="1.5" />
            <path d="M84 128C84 96 106 86 140 86C174 86 196 96 196 128Z" fill={variant === 'bread-rustic' ? '#A47849' : '#C99652'} />
            <path d="M108 100C114 96 124 96 128 100" stroke="#F8F3E8" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
            <path d="M148 100C154 96 164 96 168 100" stroke="#F8F3E8" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
            <rect x="78" y="126" width="124" height="30" rx="6" fill={p.accent} />
            <text x="140" y="145" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontFamily="Fraunces, Georgia, serif" fontWeight="600">
              {variant === 'bread-rustic' ? 'Pain de campagne' : 'Pains briochés'}
            </text>
            <circle cx="204" cy="78" r="10" fill="#E6F0D7" stroke={p.secondary} strokeWidth="1.4" />
            <path d="M199 83L209 73" stroke={p.secondary} strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {(variant === 'snack-crackers' || variant === 'snack-grissini') && (
          <g>
            <rect x="86" y="54" width="108" height="114" rx="8" fill="#FFFFFF" stroke="#D2DBC6" strokeWidth="1.5" />
            <rect x="86" y="54" width="108" height="36" rx="8" fill={p.accent} />
            <text x="140" y="76" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="Fraunces, Georgia, serif" fontWeight="600">
              {variant === 'snack-crackers' ? 'Crackers' : 'Gressins'}
            </text>
            {variant === 'snack-crackers' ? (
              <g transform="translate(106 105)">
                <rect x="0" y="0" width="32" height="32" rx="4" fill="#DCBD7E" stroke="#C09F5E" />
                <rect x="36" y="6" width="32" height="32" rx="4" fill="#E5C88B" stroke="#C09F5E" />
                <circle cx="10" cy="10" r="1.4" fill="#9E7E43" />
                <circle cx="22" cy="10" r="1.4" fill="#9E7E43" />
                <circle cx="16" cy="22" r="1.4" fill="#9E7E43" />
              </g>
            ) : (
              <g stroke="#C69D57" strokeWidth="5" strokeLinecap="round">
                <line x1="112" y1="152" x2="124" y2="102" />
                <line x1="132" y1="154" x2="140" y2="98" />
                <line x1="152" y1="152" x2="158" y2="104" />
                <line x1="168" y1="154" x2="174" y2="108" />
              </g>
            )}
            <text x="140" y="159" textAnchor="middle" fill="#4E6056" fontSize="8.5" fontFamily="DM Sans, sans-serif">
              Sans gluten · {product.weight}
            </text>
          </g>
        )}

        {(variant === 'sweet-hazelnut' || variant === 'sweet-muffins') && (
          <g>
            {variant === 'sweet-hazelnut' ? (
              <g>
                <rect x="96" y="42" width="88" height="16" rx="4" fill="#07552F" />
                <rect x="92" y="58" width="96" height="110" rx="18" fill="#4B2F21" />
                <rect x="92" y="84" width="96" height="58" fill="#FAF7F0" />
                <text x="140" y="109" textAnchor="middle" fill="#3B2418" fontSize="11.5" fontFamily="Fraunces, Georgia, serif" fontWeight="600">
                  Noisettes
                </text>
                <text x="140" y="124" textAnchor="middle" fill="#07552F" fontSize="9" fontFamily="DM Sans, sans-serif">
                  Cacao · {product.weight}
                </text>
              </g>
            ) : (
              <g>
                <path d="M98 118L110 164L170 164L182 118Z" fill="#E6DFD1" stroke="#CEC4B1" strokeWidth="1.5" />
                <path d="M92 118C92 86 112 72 140 72C168 72 188 86 188 118Z" fill="#B8834B" />
                <circle cx="122" cy="96" r="4" fill="#3E2519" />
                <circle cx="146" cy="88" r="4" fill="#3E2519" />
                <circle cx="162" cy="102" r="3.5" fill="#3E2519" />
                <circle cx="136" cy="106" r="3.5" fill="#3E2519" />
                <rect x="112" y="132" width="56" height="20" rx="4" fill="#07552F" />
                <text x="140" y="145" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontFamily="DM Sans, sans-serif">
                  Sans gluten
                </text>
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}

export function ProductVisual({ product, className = '' }: ProductVisualProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgSrc = product.image || '';

  if (imgSrc && failedSrc !== imgSrc) {
    return (
      <div className={`relative overflow-hidden bg-[#EFECE3] ${className}`}>
        <img
          src={imgSrc}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailedSrc(imgSrc)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EFECE3] ${className}`}>
      <ProductIllustration product={product} />
    </div>
  );
}

interface RecipeVisualProps {
  recipe: Recipe;
  className?: string;
}

export function RecipeVisual({ recipe, className = '' }: RecipeVisualProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgSrc = recipe.image || '';

  if (imgSrc && failedSrc !== imgSrc) {
    return (
      <div className={`relative overflow-hidden bg-[#EFECE3] ${className}`}>
        <img
          src={imgSrc}
          alt={recipe.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailedSrc(imgSrc)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const themeByVariant = {
    pancakes: { bg: '#E6F0D7', plate: '#FFFFFF', food: '#D19954', food2: '#E1B06C', accent: '#07552F' },
    pizza: { bg: '#F2EFE6', plate: '#FFFFFF', food: '#CF9A5B', food2: '#B54B34', accent: '#07552F' },
    cookies: { bg: '#EFECE3', plate: '#FFFFFF', food: '#C49257', food2: '#462C1E', accent: '#07552F' },
    baghrir: { bg: '#E9F0DE', plate: '#FFFFFF', food: '#E5BF78', food2: '#C29848', accent: '#07552F' },
  };
  const t = themeByVariant[recipe.visualVariant || 'pancakes'];

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center p-6 ${className}`}
      style={{ backgroundColor: t.bg }}
    >
      <svg viewBox="0 0 280 200" className="w-full h-full max-w-[260px]" aria-hidden="true">
        <ellipse cx="140" cy="128" rx="88" ry="44" fill="rgba(7,85,47,0.08)" />
        <ellipse cx="140" cy="120" rx="84" ry="40" fill={t.plate} stroke="#DCD8CB" strokeWidth="1.5" />

        {recipe.visualVariant === 'pancakes' && (
          <g>
            <ellipse cx="140" cy="124" rx="52" ry="18" fill={t.food} />
            <ellipse cx="140" cy="108" rx="50" ry="17" fill={t.food2} />
            <ellipse cx="140" cy="92" rx="48" ry="16" fill="#E8BA78" />
            <ellipse cx="140" cy="84" rx="14" ry="6" fill="#F8E7B2" />
            <path d="M108 92C116 102 120 112 122 124" stroke="#A76822" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <path d="M168 92C162 100 158 106 156 116" stroke="#A76822" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          </g>
        )}

        {recipe.visualVariant === 'pizza' && (
          <g>
            <ellipse cx="140" cy="116" rx="66" ry="30" fill={t.food} />
            <ellipse cx="140" cy="114" rx="56" ry="24" fill={t.food2} />
            <ellipse cx="122" cy="108" rx="12" ry="6" fill="#FAF5E6" />
            <ellipse cx="156" cy="118" rx="14" ry="6" fill="#FAF5E6" />
            <ellipse cx="142" cy="104" rx="10" ry="5" fill="#FAF5E6" />
            <path d="M138 118C144 110 154 108 158 112C152 120 144 122 138 118Z" fill="#3E7A3E" />
            <circle cx="116" cy="120" r="3.5" fill="#2A2622" />
            <circle cx="164" cy="108" r="3.5" fill="#2A2622" />
          </g>
        )}

        {recipe.visualVariant === 'cookies' && (
          <g>
            <circle cx="114" cy="120" r="24" fill={t.food} />
            <circle cx="158" cy="122" r="25" fill="#CF9E62" />
            <circle cx="136" cy="102" r="24" fill="#D5A66B" />
            <circle cx="128" cy="98" r="3.2" fill={t.food2} />
            <circle cx="144" cy="104" r="3" fill={t.food2} />
            <circle cx="138" cy="92" r="2.8" fill={t.food2} />
            <circle cx="106" cy="122" r="3" fill={t.food2} />
            <circle cx="122" cy="126" r="2.6" fill={t.food2} />
            <circle cx="156" cy="118" r="3.2" fill={t.food2} />
            <circle cx="166" cy="130" r="2.8" fill={t.food2} />
          </g>
        )}

        {recipe.visualVariant === 'baghrir' && (
          <g>
            <ellipse cx="140" cy="124" rx="56" ry="20" fill="#D8AD60" />
            <ellipse cx="140" cy="112" rx="54" ry="19" fill={t.food} />
            <ellipse cx="140" cy="100" rx="52" ry="18" fill="#EDD092" />
            <g fill={t.food2} opacity="0.7">
              <circle cx="116" cy="98" r="1.8" />
              <circle cx="128" cy="94" r="2" />
              <circle cx="142" cy="96" r="1.7" />
              <circle cx="154" cy="94" r="2" />
              <circle cx="166" cy="100" r="1.6" />
              <circle cx="124" cy="104" r="1.7" />
              <circle cx="138" cy="106" r="2" />
              <circle cx="152" cy="104" r="1.8" />
              <circle cx="132" cy="99" r="1.4" />
              <circle cx="148" cy="101" r="1.4" />
            </g>
          </g>
        )}

        {/* Small leaf accent */}
        <path d="M214 54C202 52 194 60 192 70C202 70 212 64 214 54Z" fill="#78B943" opacity="0.85" />
      </svg>
      <div className="sr-only">
        <WheatOff className="w-4 h-4" />
      </div>
    </div>
  );
}
