import { FormEvent, useEffect, useState } from 'react';
import { Edit2, Loader2, Plus, Trash2, X } from 'lucide-react';
import {
  adminDeleteRecipe,
  adminSaveRecipe,
  subscribeRecipes,
} from '../../services/firestoreService';
import {
  cleanupRemovedStorageImages,
  deleteStorageImageByUrl,
} from '../../services/storageService';
import { Recipe } from '../../types';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { SingleImageUploader } from '../../components/admin/ImageUploader';

interface AdminRecipesProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

interface RecipeFormState {
  id?: string;
  title: string;
  category: Recipe['category'];
  prepTime: string;
  cookTime: string;
  totalTime: string;
  difficulty: Recipe['difficulty'];
  baseServings: string;
  shortDescription: string;
  intro: string;
  tip: string;
  image: string;
  ingredientsText: string;
  stepsText: string;
  published: boolean;
  visualVariant?: Recipe['visualVariant'];
}

const EMPTY_FORM: RecipeFormState = {
  title: '',
  category: 'Pâtisserie',
  prepTime: '15 min',
  cookTime: '25 min',
  totalTime: '40 min',
  difficulty: 'Facile',
  baseServings: '4',
  shortDescription: '',
  intro: '',
  tip: '',
  image: '',
  ingredientsText: '200 g de farine sans gluten\n2 œufs',
  stepsText: 'Mélanger les ingrédients | Fouetter jusqu’à obtenir une pâte homogène.',
  published: true,
};

function ingredientsToText(ingredients: Recipe['ingredients']): string {
  return ingredients
    .map((ing) => {
      const parts = [ing.amount !== undefined ? String(ing.amount) : '', ing.unit || '', ing.item]
        .filter(Boolean)
        .join(' ');
      return parts.trim();
    })
    .join('\n');
}

function parseIngredientsText(text: string): Recipe['ingredients'] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({ item: line }));
}

function stepsToText(steps: Recipe['steps']): string {
  return steps.map((s) => `${s.title} | ${s.detail}`).join('\n');
}

function parseStepsText(text: string): Recipe['steps'] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, idx) => {
      const [title, ...rest] = line.split('|');
      if (rest.length === 0) {
        return { title: `Étape ${idx + 1}`, detail: line };
      }
      return { title: title.trim() || `Étape ${idx + 1}`, detail: rest.join('|').trim() };
    });
}

export function AdminRecipes({ onNotify }: AdminRecipesProps) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<RecipeFormState>(EMPTY_FORM);
  const [initialImage, setInitialImage] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Recipe | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const unsub = subscribeRecipes(
      (list) => {
        setRecipes(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setInitialImage('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (r: Recipe) => {
    const img = r.imageUrl || r.image || '';
    setInitialImage(img);
    setForm({
      id: r.id,
      title: r.title,
      category: r.category,
      prepTime: r.prepTime,
      cookTime: r.cookTime,
      totalTime: r.totalTime,
      difficulty: r.difficulty,
      baseServings: String(r.baseServings),
      shortDescription: r.shortDescription,
      intro: r.intro || '',
      tip: r.tip || '',
      image: img,
      ingredientsText: ingredientsToText(r.ingredients),
      stepsText: stepsToText(r.steps),
      published: r.published !== false,
      visualVariant: r.visualVariant,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const ingredients = parseIngredientsText(form.ingredientsText);
    const steps = parseStepsText(form.stepsText);

    if (form.title.trim().length < 2) {
      setError('Veuillez indiquer un titre de recette.');
      return;
    }
    if (ingredients.length === 0) {
      setError('Ajoutez au moins un ingrédient (un par ligne).');
      return;
    }
    if (steps.length === 0) {
      setError('Ajoutez au moins une étape de préparation.');
      return;
    }

    setSaving(true);
    try {
      await adminSaveRecipe({
        id: form.id,
        title: form.title,
        category: form.category,
        prepTime: form.prepTime,
        cookTime: form.cookTime,
        totalTime: form.totalTime,
        difficulty: form.difficulty,
        baseServings: Number(form.baseServings) || 4,
        shortDescription: form.shortDescription || form.intro.slice(0, 160),
        intro: form.intro,
        ingredients,
        steps,
        tip: form.tip,
        image: form.image,
        imageUrl: form.image,
        published: form.published,
        visualVariant: form.visualVariant,
      });
      if (form.id) {
        void cleanupRemovedStorageImages([initialImage], [form.image]);
      }
      setModalOpen(false);
      onNotify('success', form.id ? 'Recette mise à jour.' : 'Nouvelle recette publiée.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDeleteRecipe(deleteTarget.id);
      const urls = Array.from(
        new Set([deleteTarget.imageUrl, deleteTarget.image].filter((u): u is string => Boolean(u)))
      );
      for (const u of urls) {
        void deleteStorageImageByUrl(u);
      }
      setDeleteTarget(null);
      onNotify('success', 'Recette supprimée.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
            Gestion des recettes
          </h1>
          <p className="text-sm text-[#4E6056] mt-1">
            Publiez et mettez à jour les recettes sans gluten avec photos Firebase Storage.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-4 py-2.5 rounded-lg text-sm font-semibold self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter une recette</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#07552F]/10 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#4E6056]">Chargement...</div>
        ) : recipes.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#4E6056]">
            Aucune recette enregistrée dans Firestore pour le moment.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F7F2] text-xs text-[#4E6056]">
                <tr>
                  <th className="px-5 py-3 font-medium">Recette</th>
                  <th className="px-5 py-3 font-medium">Catégorie</th>
                  <th className="px-5 py-3 font-medium">Temps</th>
                  <th className="px-5 py-3 font-medium">Difficulté</th>
                  <th className="px-5 py-3 font-medium">Statut</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#07552F]/10">
                {recipes.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F8F7F2]/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <div className="w-12 h-10 rounded-md overflow-hidden bg-[#E6F0D7] shrink-0 border border-[#07552F]/10">
                          {r.imageUrl || r.image ? (
                            <img
                              src={r.imageUrl || r.image}
                              alt={r.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : null}
                        </div>
                        <p className="font-semibold text-[#14221B]">{r.title}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-[#4E6056] whitespace-nowrap">{r.category}</td>
                    <td className="px-5 py-3 text-[#14221B] whitespace-nowrap tabular-nums">
                      {r.totalTime}
                    </td>
                    <td className="px-5 py-3 text-[#4E6056]">{r.difficulty}</td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                          r.published !== false
                            ? 'bg-[#E6F0D7] text-[#07552F]'
                            : 'bg-[#F2EFE6] text-[#4E6056]'
                        }`}
                      >
                        {r.published !== false ? 'Publiée' : 'Brouillon'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(r)}
                          className="p-2 text-[#07552F] hover:bg-[#E6F0D7] rounded-lg"
                          aria-label={`Modifier ${r.title}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(r)}
                          className="p-2 text-[#B42318] hover:bg-[#FEF3F2] rounded-lg"
                          aria-label={`Supprimer ${r.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#14221B]/50 backdrop-blur-[2px]" onClick={saving ? undefined : () => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl border border-[#07552F]/15 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-[#07552F]/10 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#07552F]">
                {form.id ? 'Modifier la recette' : 'Nouvelle recette sans gluten'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[#4E6056]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-4">
              <SingleImageUploader
                folder="recipes"
                label="Photographie de la recette"
                value={form.image}
                onChange={(image) => setForm((prev) => ({ ...prev, image }))}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Titre *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Catégorie</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as Recipe['category'],
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  >
                    <option value="Petit-déjeuner">Petit-déjeuner</option>
                    <option value="Pâtisserie">Pâtisserie</option>
                    <option value="Boulangerie">Boulangerie</option>
                    <option value="Plats salés">Plats salés</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Difficulté</label>
                  <select
                    value={form.difficulty}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        difficulty: e.target.value as Recipe['difficulty'],
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  >
                    <option value="Facile">Facile</option>
                    <option value="Intermédiaire">Intermédiaire</option>
                    <option value="Avancé">Avancé</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Préparation</label>
                  <input
                    type="text"
                    value={form.prepTime}
                    onChange={(e) => setForm((prev) => ({ ...prev, prepTime: e.target.value }))}
                    placeholder="15 min"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Cuisson</label>
                  <input
                    type="text"
                    value={form.cookTime}
                    onChange={(e) => setForm((prev) => ({ ...prev, cookTime: e.target.value }))}
                    placeholder="30 min"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Temps total</label>
                  <input
                    type="text"
                    value={form.totalTime}
                    onChange={(e) => setForm((prev) => ({ ...prev, totalTime: e.target.value }))}
                    placeholder="45 min"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Portions</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={form.baseServings}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, baseServings: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm tabular-nums"
                  />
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
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#14221B] mb-1">
                  Ingrédients (un ingrédient par ligne) *
                </label>
                <textarea
                  rows={5}
                  value={form.ingredientsText}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, ingredientsText: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#14221B] mb-1">
                  Étapes (une étape par ligne, format : Titre | Détail) *
                </label>
                <textarea
                  rows={5}
                  value={form.stepsText}
                  onChange={(e) => setForm((prev) => ({ ...prev, stepsText: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#14221B] mb-1">Astuce</label>
                <input
                  type="text"
                  value={form.tip}
                  onChange={(e) => setForm((prev) => ({ ...prev, tip: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-[#14221B]">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm((prev) => ({ ...prev, published: e.target.checked }))}
                  className="w-4 h-4 accent-[#07552F]"
                />
                <span>Publier cette recette sur le site</span>
              </label>

              {error && <p className="text-xs font-medium text-[#B42318]">{error}</p>}

              <div className="flex justify-end gap-2.5 pt-4 border-t border-[#07552F]/10">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-[#4E6056] hover:bg-[#F8F7F2]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-2 rounded-lg text-sm font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{form.id ? 'Enregistrer' : 'Publier la recette'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette recette ?"
        description={`La recette « ${deleteTarget?.title || ''} » sera supprimée définitivement.`}
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
