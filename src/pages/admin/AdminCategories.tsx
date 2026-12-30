import { FormEvent, useEffect, useState } from 'react';
import { Edit2, Loader2, Plus, Trash2, X } from 'lucide-react';
import {
  adminDeleteCategory,
  adminSaveCategory,
  subscribeCategories,
} from '../../services/firestoreService';
import {
  cleanupRemovedStorageImages,
  deleteStorageImageByUrl,
} from '../../services/storageService';
import { CategoryRecord } from '../../types';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { SingleImageUploader } from '../../components/admin/ImageUploader';

interface AdminCategoriesProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function AdminCategories({ onNotify }: AdminCategoriesProps) {
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [initialImage, setInitialImage] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<CategoryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const unsub = subscribeCategories(
      (list) => {
        setCategories(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, []);

  const openCreate = () => {
    setEditingId(undefined);
    setName('');
    setDescription('');
    setImage('');
    setInitialImage('');
    setSortOrder(String(categories.length));
    setPublished(true);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryRecord) => {
    const img = cat.imageUrl || cat.image || '';
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description || '');
    setImage(img);
    setInitialImage(img);
    setSortOrder(String(cat.sortOrder ?? 0));
    setPublished(cat.published !== false);
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Le nom de la catégorie doit contenir au moins 2 caractères.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveCategory({
        id: editingId,
        name,
        description,
        image,
        imageUrl: image,
        published,
        sortOrder: Number(sortOrder) || 0,
      });
      if (editingId) {
        void cleanupRemovedStorageImages([initialImage], [image]);
      }
      setModalOpen(false);
      onNotify(
        'success',
        editingId ? 'Catégorie mise à jour.' : 'Nouvelle catégorie ajoutée.'
      );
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
      await adminDeleteCategory(deleteTarget.id);
      const urls = Array.from(
        new Set([deleteTarget.imageUrl, deleteTarget.image].filter((u): u is string => Boolean(u)))
      );
      for (const u of urls) {
        void deleteStorageImageByUrl(u);
      }
      setDeleteTarget(null);
      onNotify('success', 'Catégorie supprimée.');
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
            Gestion des catégories
          </h1>
          <p className="text-sm text-[#4E6056] mt-1">
            Organisez les rayons de votre boutique sans gluten avec images Firebase Storage.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-4 py-2.5 rounded-lg text-sm font-semibold self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle catégorie</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#07552F]/10 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#4E6056]">Chargement...</div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#4E6056]">
            Aucune catégorie enregistrée dans Firestore pour le moment.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F7F2] text-xs text-[#4E6056]">
                <tr>
                  <th className="px-5 py-3 font-medium">Catégorie</th>
                  <th className="px-5 py-3 font-medium">Description</th>
                  <th className="px-5 py-3 font-medium">Statut</th>
                  <th className="px-5 py-3 font-medium text-right">Ordre</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#07552F]/10">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[#F8F7F2]/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-9 rounded-md overflow-hidden bg-[#E6F0D7] shrink-0 border border-[#07552F]/10">
                          {cat.imageUrl || cat.image ? (
                            <img
                              src={cat.imageUrl || cat.image}
                              alt={cat.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div>
                          <p className="font-semibold text-[#14221B]">{cat.name}</p>
                          <p className="text-xs text-[#4E6056]">/{cat.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-[#4E6056] max-w-md truncate">
                      {cat.description || '—'}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                          cat.published !== false
                            ? 'bg-[#E6F0D7] text-[#07552F]'
                            : 'bg-[#F2EFE6] text-[#4E6056]'
                        }`}
                      >
                        {cat.published !== false ? 'Publiée' : 'Masquée'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-[#14221B]">
                      {cat.sortOrder ?? 0}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          className="p-2 text-[#07552F] hover:bg-[#E6F0D7] rounded-lg"
                          aria-label={`Modifier ${cat.name}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          className="p-2 text-[#B42318] hover:bg-[#FEF3F2] rounded-lg"
                          aria-label={`Supprimer ${cat.name}`}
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
          <div className="relative z-10 w-full max-w-lg bg-white rounded-2xl border border-[#07552F]/15 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#07552F]/10 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#07552F]">
                {editingId ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[#4E6056]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <SingleImageUploader
                folder="categories"
                label="Image de catégorie"
                value={image}
                onChange={setImage}
              />
              <div>
                <label className="block text-sm font-medium text-[#14221B] mb-1">Nom *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex. Farines"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#14221B] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                />
              </div>
              <div className="flex flex-wrap items-end gap-6">
                <div>
                  <label className="block text-sm font-medium text-[#14221B] mb-1">Ordre d’affichage</label>
                  <input
                    type="number"
                    min="0"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-32 px-3.5 py-2 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-sm text-[#14221B] pb-2">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    className="w-4 h-4 accent-[#07552F]"
                  />
                  <span>Catégorie publiée</span>
                </label>
              </div>
              {error && <p className="text-xs font-medium text-[#B42318]">{error}</p>}
              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#07552F]/10">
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
                  <span>Enregistrer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette catégorie ?"
        description={`La catégorie « ${deleteTarget?.name || ''} » sera supprimée de Firestore.`}
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
