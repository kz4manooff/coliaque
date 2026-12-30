import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { RECIPE_CATEGORIES } from '../data/recipes';
import { Recipe, RecipeCategory } from '../types';
import { RecipeCard } from '../components/RecipeCard';

interface RecipesPageProps {
  recipes: Recipe[];
  onOpenRecipe: (slug: string) => void;
}

export function RecipesPage({ recipes, onOpenRecipe }: RecipesPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<RecipeCategory>('Toutes');

  const filteredRecipes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return recipes.filter((recipe) => {
      const catMatch = selectedCategory === 'Toutes' || recipe.category === selectedCategory;
      const searchMatch =
        !query ||
        recipe.title.toLowerCase().includes(query) ||
        recipe.shortDescription.toLowerCase().includes(query) ||
        recipe.ingredients.some((i) => i.item.toLowerCase().includes(query));
      return catMatch && searchMatch;
    });
  }, [recipes, searchQuery, selectedCategory]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Toutes');
  };

  return (
    <div className="page-enter max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-2xl">
        <p className="text-sm text-[#4E6056]">Cuisine sans gluten</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#07552F]">
          Recettes sans gluten
        </h1>
        <p className="mt-3 text-[15px] text-[#4E6056] leading-relaxed">
          Des idées simples, fiables et gourmandes pour toute la famille : pains maison, pâtisseries fondantes, classiques italiens et douceurs marocaines adaptées.
        </p>
      </div>

      {/* Search & Filter */}
      <div className="mt-8 flex flex-col md:flex-row gap-4 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#4E6056] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="recipe-search" className="sr-only">
            Rechercher une recette
          </label>
          <input
            id="recipe-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher une recette ou un ingrédient..."
            className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-[#07552F]/20 bg-white text-sm text-[#14221B] placeholder:text-[#4E6056]/70 focus:outline-none focus:ring-2 focus:ring-[#78B943]"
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

        <div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrer par catégorie de recette">
          {RECIPE_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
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
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-[#4E6056] border-b border-[#07552F]/10 pb-3">
        <p className="tabular-nums">
          {filteredRecipes.length} recette{filteredRecipes.length > 1 ? 's' : ''}
        </p>
        {(searchQuery || selectedCategory !== 'Toutes') && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-medium text-[#07552F] hover:text-[#78B943]"
          >
            Réinitialiser
          </button>
        )}
      </div>

      {filteredRecipes.length === 0 ? (
        <div className="mt-8 py-20 text-center bg-white rounded-2xl border border-[#07552F]/10 px-6">
          <h2 className="font-display text-2xl font-semibold text-[#14221B]">
            Aucune recette trouvée
          </h2>
          <p className="mt-2 text-sm text-[#4E6056]">
            Modifiez votre recherche ou parcourez toutes nos recettes sans gluten.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-2.5 rounded-lg text-sm font-semibold"
          >
            Voir toutes les recettes
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} onOpen={onOpenRecipe} />
          ))}
        </div>
      )}
    </div>
  );
}
