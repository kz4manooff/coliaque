import { FormEvent, useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import {
  adminSaveWebsiteSettings,
  DEFAULT_WEBSITE_SETTINGS,
  subscribeWebsiteSettings,
} from '../../services/firestoreService';
import { WebsiteSettings } from '../../types';
import { cleanupRemovedStorageImages } from '../../services/storageService';
import { SingleImageUploader } from '../../components/admin/ImageUploader';

interface AdminSettingsProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function AdminSettings({ onNotify }: AdminSettingsProps) {
  const [form, setForm] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [savedImages, setSavedImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = subscribeWebsiteSettings((settings) => {
      setForm(settings);
      setSavedImages(
        [settings.logoUrl || '', settings.heroImageUrl || '', settings.bannerImageUrl || ''].filter(
          Boolean
        )
      );
      setLoading(false);
    });
    return unsub;
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const nextImages = [
        form.logoUrl || '',
        form.heroImageUrl || '',
        form.bannerImageUrl || '',
      ].filter(Boolean);
      await adminSaveWebsiteSettings(form);
      void cleanupRemovedStorageImages(savedImages, nextImages);
      setSavedImages(nextImages);
      onNotify(
        'success',
        'Contenus du site mis à jour et visibles immédiatement sur Coliaque.ma.'
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-sm text-[#4E6056]">Chargement des paramètres...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
            Contenus du site
          </h1>
          <p className="text-sm text-[#4E6056] mt-1">
            Modifiez la page d’accueil, les bannières, la page À propos, les contacts et la livraison.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-2.5 rounded-lg text-sm font-semibold self-start disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Enregistrer tout</span>
        </button>
      </div>

      {/* Brand Identity */}
      <section className="bg-white rounded-2xl border border-[#07552F]/10 p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#07552F]">
          Identité du site
        </h2>
        <SingleImageUploader
          folder="logos"
          label="Logo Coliaque.ma (optionnel)"
          value={form.logoUrl || ''}
          onChange={(logoUrl) => setForm((prev) => ({ ...prev, logoUrl }))}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">Nom du site</label>
            <input
              type="text"
              value={form.websiteName || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, websiteName: e.target.value }))}
              placeholder="Coliaque.ma"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">Devise</label>
            <input
              type="text"
              value={form.currency || 'DH'}
              onChange={(e) => setForm((prev) => ({ ...prev, currency: e.target.value }))}
              placeholder="DH"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="bg-white rounded-2xl border border-[#07552F]/10 p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#07552F]">
          Section Héro (Accueil)
        </h2>
        <SingleImageUploader
          folder="banners"
          label="Image principale du héro"
          value={form.heroImageUrl}
          onChange={(heroImageUrl) => setForm((prev) => ({ ...prev, heroImageUrl }))}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">Slogan principal</label>
            <input
              type="text"
              value={form.heroTitle}
              onChange={(e) => setForm((prev) => ({ ...prev, heroTitle: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">Message clé</label>
            <input
              type="text"
              value={form.heroSubtitle}
              onChange={(e) => setForm((prev) => ({ ...prev, heroSubtitle: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-[#14221B] mb-1">Description d’accroche</label>
          <textarea
            rows={3}
            value={form.heroDescription}
            onChange={(e) => setForm((prev) => ({ ...prev, heroDescription: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
          />
        </div>
      </section>

      {/* Promotional banner */}
      <section className="bg-white rounded-2xl border border-[#07552F]/10 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#07552F]">
            Bannière d’annonce
          </h2>
          <label className="inline-flex items-center gap-2 text-sm text-[#14221B]">
            <input
              type="checkbox"
              checked={form.bannerEnabled}
              onChange={(e) => setForm((prev) => ({ ...prev, bannerEnabled: e.target.checked }))}
              className="w-4 h-4 accent-[#07552F]"
            />
            <span>Afficher sur le site</span>
          </label>
        </div>
        <div>
          <label className="block text-sm font-medium text-[#14221B] mb-1">Texte de la bannière</label>
          <input
            type="text"
            value={form.bannerText}
            onChange={(e) => setForm((prev) => ({ ...prev, bannerText: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
          />
        </div>
        <SingleImageUploader
          folder="banners"
          label="Image de bannière (optionnelle)"
          value={form.bannerImageUrl}
          onChange={(bannerImageUrl) => setForm((prev) => ({ ...prev, bannerImageUrl }))}
        />
      </section>

      {/* About Us */}
      <section className="bg-white rounded-2xl border border-[#07552F]/10 p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#07552F]">
          Page À propos (Notre histoire)
        </h2>
        <div>
          <label className="block text-sm font-medium text-[#14221B] mb-1">Titre</label>
          <input
            type="text"
            value={form.aboutTitle}
            onChange={(e) => setForm((prev) => ({ ...prev, aboutTitle: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#14221B] mb-1">Notre histoire</label>
          <textarea
            rows={4}
            value={form.aboutHistory}
            onChange={(e) => setForm((prev) => ({ ...prev, aboutHistory: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#14221B] mb-1">Notre mission</label>
          <textarea
            rows={4}
            value={form.aboutMission}
            onChange={(e) => setForm((prev) => ({ ...prev, aboutMission: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
          />
        </div>
      </section>

      {/* Contact & Delivery */}
      <section className="bg-white rounded-2xl border border-[#07552F]/10 p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#07552F]">
          Contact & livraison
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">E-mail de contact</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm((prev) => ({ ...prev, contactEmail: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">Téléphone / Support</label>
            <input
              type="text"
              value={form.contactPhone}
              onChange={(e) => setForm((prev) => ({ ...prev, contactPhone: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">Horaires</label>
            <input
              type="text"
              value={form.contactHours}
              onChange={(e) => setForm((prev) => ({ ...prev, contactHours: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">
              Seuil livraison offerte (DH)
            </label>
            <input
              type="number"
              min="0"
              value={form.freeShippingThreshold}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  freeShippingThreshold: Number(e.target.value) || 0,
                }))
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-[#14221B] mb-1">Localisation</label>
            <input
              type="text"
              value={form.contactLocation}
              onChange={(e) => setForm((prev) => ({ ...prev, contactLocation: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-[#14221B] mb-1">
              Introduction de la page Livraison
            </label>
            <textarea
              rows={2}
              value={form.deliveryIntro}
              onChange={(e) => setForm((prev) => ({ ...prev, deliveryIntro: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">WhatsApp</label>
            <input
              type="text"
              value={form.whatsApp || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, whatsApp: e.target.value }))}
              placeholder="+212 6 00 00 00 00"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">Adresse complète</label>
            <input
              type="text"
              value={form.address || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              placeholder="Casablanca, Maroc"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
        </div>
      </section>

      {/* Social Links */}
      <section className="bg-white rounded-2xl border border-[#07552F]/10 p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#07552F]">
          Réseaux sociaux
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">Instagram</label>
            <input
              type="url"
              value={form.socialLinks?.instagram || ''}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  socialLinks: { ...prev.socialLinks, instagram: e.target.value },
                }))
              }
              placeholder="https://instagram.com/..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">Facebook</label>
            <input
              type="url"
              value={form.socialLinks?.facebook || ''}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  socialLinks: { ...prev.socialLinks, facebook: e.target.value },
                }))
              }
              placeholder="https://facebook.com/..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#14221B] mb-1">TikTok</label>
            <input
              type="url"
              value={form.socialLinks?.tiktok || ''}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  socialLinks: { ...prev.socialLinks, tiktok: e.target.value },
                }))
              }
              placeholder="https://tiktok.com/@..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm"
            />
          </div>
        </div>
      </section>
    </form>
  );
}
