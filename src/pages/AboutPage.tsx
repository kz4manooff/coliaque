import { ArrowRight, HeartHandshake, Leaf, ShieldCheck, Users } from 'lucide-react';
import { HERO_IMAGE } from '../constants/branding';
import { RouteView, WebsiteSettings } from '../types';

interface AboutPageProps {
  settings?: WebsiteSettings;
  onNavigate: (view: RouteView) => void;
}

export function AboutPage({ settings, onNavigate }: AboutPageProps) {
  return (
    <div className="page-enter">
      {/* Editorial Intro */}
      <section className="bg-white border-b border-[#07552F]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-sm text-[#4E6056]">À propos · Notre histoire</p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#07552F] leading-[1.1]">
              {settings?.aboutTitle || 'Rendre le quotidien sans gluten plus simple au Maroc'}
            </h1>
            <p className="font-display italic text-xl text-[#4E6056]">
              {settings?.heroSubtitle || 'Mangez librement. Vivez sereinement.'}
            </p>
            <p className="text-[15px] leading-relaxed text-[#4E6056]">
              Coliaque.ma est une plateforme numérique créée pour accompagner les personnes vivant avec la maladie cœliaque, ainsi que leurs proches et toute personne souhaitant cuisiner sans gluten au Maroc.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-[#E6F0D7]">
              <img
                src={settings?.heroImageUrl || HERO_IMAGE}
                alt="Table conviviale sans gluten Coliaque.ma"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Notre histoire & Notre mission */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
        <div className="space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
            Notre histoire
          </h2>
          <p className="text-[15px] leading-relaxed text-[#4E6056] whitespace-pre-line">
            {settings?.aboutHistory ||
              'Au Maroc, découvrir un diagnostic de maladie cœliaque s’accompagne souvent de nombreuses questions : où trouver des farines fiables ? Comment adapter le pain, les gâteaux et les repas partagés en famille ? Quel spécialiste consulter pour un suivi adapté ? Coliaque.ma est né de cette volonté très concrète : réunir au même endroit des produits certifiés sans gluten, des recettes accessibles et une information claire pour redonner goût et sérénité à chaque repas.'}
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
            Notre mission
          </h2>
          <p className="text-[15px] leading-relaxed text-[#4E6056] whitespace-pre-line">
            {settings?.aboutMission ||
              'Nous facilitons la vie quotidienne en rapprochant trois piliers essentiels : l’accès à des essentiels alimentaires sans gluten livrés partout au Maroc, une bibliothèque de recettes éprouvées et un annuaire médical dédié à la maladie cœliaque.'}
          </p>
        </div>
      </section>

      {/* Nos valeurs */}
      <section className="bg-[#E6F0D7]/55 border-y border-[#07552F]/10 py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F] mb-10">
            Nos valeurs
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-2.5">
              <ShieldCheck className="w-6 h-6 text-[#07552F]" />
              <h3 className="font-display text-xl font-semibold text-[#14221B]">Confiance</h3>
              <p className="text-sm text-[#4E6056] leading-relaxed">
                Transparence sur les ingrédients, les allergènes et la traçabilité de chaque référence.
              </p>
            </div>
            <div className="space-y-2.5">
              <Leaf className="w-6 h-6 text-[#07552F]" />
              <h3 className="font-display text-xl font-semibold text-[#14221B]">Naturel & goût</h3>
              <p className="text-sm text-[#4E6056] leading-relaxed">
                Le plaisir de la table marocaine et méditerranéenne, sans compromis sur la texture.
              </p>
            </div>
            <div className="space-y-2.5">
              <HeartHandshake className="w-6 h-6 text-[#07552F]" />
              <h3 className="font-display text-xl font-semibold text-[#14221B]">Bienveillance</h3>
              <p className="text-sm text-[#4E6056] leading-relaxed">
                Un accompagnement clair dès les premiers pas après un diagnostic cœliaque.
              </p>
            </div>
            <div className="space-y-2.5">
              <Users className="w-6 h-6 text-[#07552F]" />
              <h3 className="font-display text-xl font-semibold text-[#14221B]">Proximité</h3>
              <p className="text-sm text-[#4E6056] leading-relaxed">
                Une logistique pensée pour livrer toutes les villes du Royaume avec paiement à la livraison.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pourquoi Coliaque.ma */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 lg:pt-20">
        <div className="bg-white rounded-2xl border border-[#07552F]/10 p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
              Pourquoi Coliaque.ma ?
            </h2>
            <p className="text-[15px] text-[#4E6056] leading-relaxed">
              Parce que nous connaissons les réalités locales du sans gluten au Maroc : des prix affichés clairement en dirhams, des marques internationales de confiance comme Schär, Barilla et Gullón, des recettes pensées pour nos cuisines et un espace médical en construction avec rigueur.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('boutique')}
              className="inline-flex items-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-6 py-3.5 rounded-lg text-sm font-semibold transition-colors"
            >
              <span>Visiter la boutique</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('recettes')}
              className="bg-[#E6F0D7] hover:bg-[#d8e7c3] text-[#07552F] px-6 py-3.5 rounded-lg text-sm font-semibold transition-colors"
            >
              Nos recettes
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
