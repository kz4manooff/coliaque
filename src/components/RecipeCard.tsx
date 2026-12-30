import { ArrowRight } from 'lucide-react';
import { Recipe } from '../types';
import { RecipeVisual } from './VisualCardMedia';

interface RecipeCardProps {
  recipe: Recipe;
  onOpen: (slug: string) => void;
}

export function RecipeCard({ recipe, onOpen }: RecipeCardProps) {
  return (
    <article className="group bg-white rounded-xl overflow-hidden border border-[#07552F]/10 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#07552F]/25">
      <button
        type="button"
        onClick={() => onOpen(recipe.slug)}
        className="text-left flex flex-col flex-1 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#78B943]"
      >
        <div className="aspect-[4/3] w-full overflow-hidden">
          <RecipeVisual recipe={recipe} className="w-full h-full" />
        </div>
        <div className="p-5 flex-1 flex flex-col">
          <p className="text-xs text-[#4E6056]">
            <span>{recipe.category}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{recipe.totalTime}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{recipe.difficulty}</span>
          </p>
          <h3 className="mt-2 font-display text-xl font-semibold text-[#14221B] group-hover:text-[#07552F] transition-colors leading-snug">
            {recipe.title}
          </h3>
          <p className="mt-2 text-sm text-[#4E6056] line-clamp-2 leading-relaxed">
            {recipe.shortDescription}
          </p>
          <div className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#07552F] group-hover:text-[#78B943] transition-colors">
            <span>Voir la recette</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </button>
    </article>
  );
}
