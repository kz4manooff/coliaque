import { useState } from 'react';
import { ArrowLeft, Check, Clock, Plus } from 'lucide-react';
import { Product, Recipe } from '../types';
import { formatDH } from '../utils/format';
import { RecipeVisual } from '../components/VisualCardMedia';

interface RecipeDetailPageProps {
  slug?: string;
  recipes: Recipe[];
  products: Product[];
  onBack: () => void;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (productId: string) => void;
}

export function RecipeDetailPage({
  slug,
  recipes,
  products,
  onBack,
  onOpenProduct,
  onAddToCart,
}: RecipeDetailPageProps) {
  const recipe = recipes.find((r) => r.slug === slug) || recipes[0];
  const [servings, setServings] = useState(recipe?.baseServings || 4);
  const [checkedIngredients, setCheckedIngredients] = useState<number[]>([]);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [addedId, setAddedId] = useState<string | null>(null);

  if (!recipe) {
    return (
      <div className="page-enter max-w-[900px] mx-auto px-4 py-20 text-center">
        <p className="font-display text-2xl font-semibold text-[#07552F]">Recette introuvable</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 bg-[#07552F] text-white px-5 py-2.5 rounded-lg text-sm font-semibold"
        >
          Retour aux recettes
        </button>
      </div>
    );
  }

  const scale = servings / recipe.baseServings;
  const relatedProducts = products.filter((p) => recipe.relatedProductIds.includes(p.id));

  const toggleIngredient = (idx: number) => {
    setCheckedIngredients((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const formatScaledAmount = (amount?: number, unit?: string) => {
    if (amount === undefined) return '';
    const scaled = Math.round(amount * scale * 10) / 10;
    const formatted = Number.isInteger(scaled)
      ? String(scaled)
      : String(scaled).replace('.', ',');
    return unit ? `${formatted} ${unit}` : formatted;
  };

  const handleQuickAdd = (productId: string) => {
    onAddToCart(productId);
    setAddedId(productId);
    setTimeout(() => setAddedId(null), 1300);
  };

  const servingOptions = [
    Math.max(2, Math.round(recipe.baseServings / 2)),
    recipe.baseServings,
    recipe.baseServings * 2,
  ].filter((v, i, arr) => arr.indexOf(v) === i);

  return (
    <div className="page-enter max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#4E6056] hover:text-[#07552F] transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Retour aux recettes</span>
      </button>

      {/* Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-sm text-[#4E6056]">
            <span>{recipe.category}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>Difficulté : {recipe.difficulty}</span>
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#07552F] leading-tight">
            {recipe.title}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#4E6056]">
            {recipe.intro}
          </p>

          <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-[#07552F]/10 py-5 text-sm">
            <div>
              <dt className="text-xs text-[#4E6056] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Préparation
              </dt>
              <dd className="mt-1 font-semibold text-[#14221B] tabular-nums">{recipe.prepTime}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#4E6056]">Cuisson</dt>
              <dd className="mt-1 font-semibold text-[#14221B] tabular-nums">{recipe.cookTime}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#4E6056]">Total</dt>
              <dd className="mt-1 font-semibold text-[#07552F] tabular-nums">{recipe.totalTime}</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[4/3] lg:h-full rounded-2xl overflow-hidden border border-[#07552F]/10">
            <RecipeVisual recipe={recipe} className="w-full h-full" />
          </div>
        </div>
      </div>

      {/* Ingredients + Steps */}
      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Ingredients panel */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#07552F]/10 p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-[#07552F]">
              Ingrédients
            </h2>
            <div className="flex items-center gap-1 p-1 bg-[#F8F7F2] rounded-lg border border-[#07552F]/10">
              {servingOptions.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setServings(count)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md tabular-nums transition-colors ${
                    servings === count
                      ? 'bg-white text-[#07552F] shadow-sm'
                      : 'text-[#4E6056] hover:text-[#07552F]'
                  }`}
                >
                  {count} pers.
                </button>
              ))}
            </div>
          </div>

          <ul className="divide-y divide-[#07552F]/10">
            {recipe.ingredients.map((ing, idx) => {
              const checked = checkedIngredients.includes(idx);
              const qtyLabel = formatScaledAmount(ing.amount, ing.unit);
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => toggleIngredient(idx)}
                    className="w-full py-3 text-left flex items-start gap-3 group"
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-[#78B943] border-[#78B943] text-white'
                          : 'border-[#07552F]/25 group-hover:border-[#07552F]'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span
                      className={`text-sm leading-relaxed ${
                        checked ? 'line-through text-[#4E6056]/60' : 'text-[#14221B]'
                      }`}
                    >
                      {qtyLabel && (
                        <strong className="font-semibold tabular-nums">{qtyLabel} </strong>
                      )}
                      {ing.item}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Related shop products */}
          {relatedProducts.length > 0 && (
            <div className="pt-5 border-t border-[#07552F]/10 space-y-3">
              <h3 className="text-sm font-semibold text-[#07552F]">
                Produits utilisés dans cette recette
              </h3>
              {relatedProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#F8F7F2] border border-[#07552F]/10"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product.slug)}
                    className="text-left min-w-0 flex-1"
                  >
                    <p className="text-sm font-semibold text-[#14221B] truncate hover:text-[#07552F]">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#4E6056] tabular-nums">
                      {product.weight} · {formatDH(product.price)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(product.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 inline-flex items-center gap-1 transition-colors ${
                      addedId === product.id
                        ? 'bg-[#78B943] text-white'
                        : 'bg-[#07552F] text-white hover:bg-[#053E22]'
                    }`}
                  >
                    {addedId === product.id ? (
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
              ))}
            </div>
          )}
        </aside>

        {/* Preparation steps */}
        <div className="lg:col-span-7 space-y-6">
          <h2 className="font-display text-2xl font-semibold text-[#07552F]">
            Préparation étape par étape
          </h2>
          <p className="text-xs text-[#4E6056]">
            Cliquez sur une étape pour la marquer comme terminée pendant que vous cuisinez.
          </p>

          <ol className="space-y-4">
            {recipe.steps.map((step, idx) => {
              const done = completedSteps.includes(idx);
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => toggleStep(idx)}
                    className={`w-full text-left p-5 rounded-xl border transition-colors flex gap-4 ${
                      done
                        ? 'bg-[#E6F0D7]/55 border-[#78B943]/50'
                        : 'bg-white border-[#07552F]/10 hover:border-[#07552F]/25'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold tabular-nums shrink-0 transition-colors ${
                        done
                          ? 'bg-[#78B943] text-white'
                          : 'bg-[#E6F0D7] text-[#07552F]'
                      }`}
                    >
                      {done ? <Check className="w-4 h-4" /> : idx + 1}
                    </span>
                    <div>
                      <h3
                        className={`text-base font-semibold ${
                          done ? 'text-[#07552F] line-through opacity-80' : 'text-[#14221B]'
                        }`}
                      >
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#4E6056] leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="p-6 rounded-xl bg-[#E6F0D7]/60 border border-[#07552F]/10">
            <h3 className="text-sm font-semibold text-[#07552F]">Astuce Coliaque.ma</h3>
            <p className="mt-1.5 text-sm text-[#14221B] leading-relaxed">{recipe.tip}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
