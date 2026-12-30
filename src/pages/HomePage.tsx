import { FormEvent, useState } from 'react';
import { ArrowRight, Check, Leaf, ShieldCheck, Stethoscope, Truck } from 'lucide-react';
import { HERO_IMAGE } from '../constants/branding';
import { DOCTORS_DEMO } from '../data/doctors';
import { Product, Recipe, RouteView, WebsiteSettings } from '../types';
import { ProductCard } from '../components/ProductCard';
import { RecipeCard } from '../components/RecipeCard';
import { subscribeNewsletter } from '../services/orderService';
import { validateEmail } from '../utils/format';

interface HomePageProps {
  products: Product[];
  recipes: Recipe[];
  settings: WebsiteSettings;
  productsLoading?: boolean;
  productsError?: string;
  wishlistIds?: string[];
  onToggleWishlist?: (productId: string) => void;
  onRetryProducts?: () => void;
  onNavigate: (view: RouteView, slug?: string) => void;
  onAddToCart: (productId: string) => void;
}

export function HomePage({
  products,
  recipes,
  settings,
  productsLoading = false,
  productsError = '',
  wishlistIds = [],
  onToggleWishlist,
  onRetryProducts,
  onNavigate,
  onAddToCart,
}: HomePageProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [email, setEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'success' | 'exists'>('idle');

  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);
  const displayProducts =
    featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4);
  const popularRecipes = recipes.slice(0, 3);
  const previewDoctors = DOCTORS_DEMO.slice(0, 3);

  const handleNewsletter = (e: FormEvent) => {
    e.preventDefault();
    setNewsletterError('');
    if (!validateEmail(email)) {
      setNewsletterError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    const result = subscribeNewsletter(email);
    setNewsletterState(result.alreadySubscribed ? 'exists' : 'success');
    setEmail('');
  };

  return (
    <div className="page-enter">
      {/* Optional admin-managed banner */}
      {settings.bannerEnabled && settings.bannerText && (
        <div className="bg-[#07552F] text-[#E6F0D7] px-4 py-2 text-center text-xs sm:text-sm font-medium">
          {settings.bannerText}
        </div>
      )}

      {/* Hero section — split editorial with sunlit Moroccan table */}
      <section className="bg-white border-b border-[#07552F]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#07552F] tracking-wide">
                Coliaque.ma · Maroc
              </p>
              <h1 className="mt-3 font-display text-[clamp(2.35rem,4.4vw,3.75rem)] font-semibold leading-[1.08] text-[#07552F] tracking-tight">
                {settings.heroTitle || 'Le sans gluten, autrement !'}
              </h1>
              <p className="mt-4 font-display italic text-xl text-[#4E6056]">
                {settings.heroSubtitle || 'Mangez librement. Vivez sereinement.'}
              </p>
              <p className="mt-5 text-[16px] leading-relaxed text-[#4E6056] max-w-[46ch]">
                {settings.heroDescription}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('boutique')}
                  className="inline-flex items-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-6 py-3.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78B943]"
                >
                  <span>Découvrir nos produits</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('recettes')}
                  className="inline-flex items-center gap-2 bg-[#E6F0D7] hover:bg-[#d8e7c3] text-[#07552F] px-6 py-3.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78B943]"
                >
                  <span>Nos recettes</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[300px] lg:min-h-[440px] rounded-2xl overflow-hidden bg-[#E6F0D7] relative">
                {!heroImgError ? (
                  <img
                    src={settings.heroImageUrl || HERO_IMAGE}
                    alt="Table marocaine sans gluten avec pain artisanal, farines, pâtes et biscuits"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-[#E6F0D7] text-[#07552F]">
                    <Leaf className="w-10 h-10 mb-3 text-[#78B943]" />
                    <p className="font-display text-2xl font-semibold">
                      {settings.heroSubtitle || 'Mangez librement. Vivez sereinement.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quiet trust strip directly below hero split */}
          <div className="mt-10 pt-8 border-t border-[#07552F]/10 grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
            <div>
              <p className="font-semibold text-[#07552F]">Sélection certifiée</p>
              <p className="text-[#4E6056] mt-0.5">Marques reconnues sans gluten</p>
            </div>
            <div>
              <p className="font-semibold text-[#07552F]">Partout au Maroc</p>
              <p className="text-[#4E6056] mt-0.5">Livraison en 24 à 72 h ouvrées</p>
            </div>
            <div>
              <p className="font-semibold text-[#07552F]">Paiement à la livraison</p>
              <p className="text-[#4E6056] mt-0.5">Réglez en dirhams à réception</p>
            </div>
            <div>
              <p className="font-semibold text-[#07552F]">
                Offert dès {settings.freeShippingThreshold} DH
              </p>
              <p className="text-[#4E6056] mt-0.5">Frais de livraison offerts</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 lg:pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-sm text-[#4E6056]">Boutique sans gluten</p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#07552F]">
              Les indispensables du quotidien
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('boutique')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#07552F] hover:text-[#78B943] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            <span>Voir toute la boutique</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {productsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-80 rounded-xl bg-white border border-[#07552F]/10 animate-pulse"
              />
            ))}
          </div>
        ) : productsError ? (
          <div className="bg-white rounded-2xl border border-[#B42318]/20 p-10 text-center space-y-3">
            <h3 className="font-display text-xl font-semibold text-[#14221B]">
              Impossible de charger les produits
            </h3>
            <p className="text-sm text-[#4E6056] max-w-md mx-auto">
              Une erreur est survenue lors de la récupération du catalogue en direct.
            </p>
            {onRetryProducts && (
              <button
                type="button"
                onClick={onRetryProducts}
                className="inline-flex items-center gap-2 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
              >
                Réessayer
              </button>
            )}
          </div>
        ) : displayProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#07552F]/10 p-10 text-center space-y-2">
            <h3 className="font-display text-xl font-semibold text-[#14221B]">
              Aucun produit publié pour le moment
            </h3>
            <p className="text-sm text-[#4E6056] max-w-md mx-auto">
              Les nouveaux produits sans gluten apparaîtront ici automatiquement dès leur publication.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onOpen={(slug) => onNavigate('produit', slug)}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </section>

      {/* Popular gluten-free recipes */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-sm text-[#4E6056]">Cuisine maison</p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#07552F]">
              Recettes sans gluten populaires
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('recettes')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#07552F] hover:text-[#78B943] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            <span>Explorer toutes les recettes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {popularRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onOpen={(slug) => onNavigate('recette', slug)}
            />
          ))}
        </div>
      </section>

      {/* Why choose Coliaque.ma */}
      <section className="mt-20 bg-[#E6F0D7]/55 border-y border-[#07552F]/10 py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-sm text-[#07552F] font-medium">Pourquoi Coliaque.ma ?</p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#07552F]">
              Un écosystème pensé pour simplifier votre vie sans gluten
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-lg bg-white border border-[#07552F]/10 flex items-center justify-center text-[#07552F]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#14221B]">
                Traçabilité & sérénité
              </h3>
              <p className="text-sm text-[#4E6056] leading-relaxed">
                Chaque produit de notre sélection est choisi auprès de marques reconnues et préparé avec un soin particulier pour limiter tout risque de contamination.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-11 h-11 rounded-lg bg-white border border-[#07552F]/10 flex items-center justify-center text-[#07552F]">
                <Truck className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#14221B]">
                Livraison partout au Maroc
              </h3>
              <p className="text-sm text-[#4E6056] leading-relaxed">
                Que vous soyez à Casablanca, Rabat, Marrakech, Tanger, Fès ou Agadir, vos courses arrivent à domicile avec paiement à la livraison.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-11 h-11 rounded-lg bg-white border border-[#07552F]/10 flex items-center justify-center text-[#07552F]">
                <Stethoscope className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#14221B]">
                Accompagnement & communauté
              </h3>
              <p className="text-sm text-[#4E6056] leading-relaxed">
                Au-delà de la boutique, nous réunissons des recettes testées et un annuaire de professionnels de santé sensibilisés à la maladie cœliaque.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Medical directory preview & Delivery overview */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#07552F]/10 p-6 sm:p-8 flex flex-col">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5 border-b border-[#07552F]/10">
              <div>
                <p className="text-sm text-[#4E6056]">Annuaire médical · Profils de démonstration</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#07552F]">
                  Trouver un professionnel près de chez vous
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('annuaire')}
                className="text-sm font-semibold text-[#07552F] hover:text-[#78B943] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
              >
                <span>Tout voir</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-[#07552F]/10 flex-1">
              {previewDoctors.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onNavigate('medecin', doc.slug)}
                  className="w-full py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8F7F2] -mx-3 px-3 rounded-lg transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#14221B]">{doc.name}</p>
                    <p className="text-xs text-[#4E6056] mt-0.5">
                      <span>{doc.specialty}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{doc.city}</span>
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#07552F] shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#07552F] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-sm text-[#A8DF76] font-medium">Expédition nationale</p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold leading-tight text-white">
                Livraison partout au Maroc
              </h2>
              <p className="mt-3 text-sm text-[#E6F0D7]/90 leading-relaxed">
                Expéditions soignées depuis Casablanca vers toutes les villes du Royaume. Suivez facilement l’avancement de votre commande à tout moment.
              </p>

              <dl className="mt-6 space-y-3 text-sm border-t border-white/15 pt-5">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#E6F0D7]/85">Grand Casablanca</dt>
                  <dd className="font-semibold tabular-nums">24 h · 25,00 DH</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#E6F0D7]/85">Rabat, Tanger, Fès</dt>
                  <dd className="font-semibold tabular-nums">24–48 h · 35,00 DH</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#E6F0D7]/85">Marrakech, Agadir & régions</dt>
                  <dd className="font-semibold tabular-nums">48–72 h · 40,00 DH</dd>
                </div>
              </dl>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => onNavigate('livraison')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#78B943] hover:bg-[#6aa838] text-[#053E22] font-semibold px-5 py-3 rounded-lg text-sm transition-colors"
              >
                <span>Suivre une commande</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="bg-white rounded-2xl border border-[#07552F]/10 p-8 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-lg">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#07552F]">
              Recevez nos nouvelles recettes et arrivages
            </h2>
            <p className="mt-2 text-sm text-[#4E6056] leading-relaxed">
              Une lettre mensuelle sans gluten, simple et utile : idées de repas marocains adaptés, nouveautés boutique et conseils pratiques.
            </p>
          </div>

          <form onSubmit={handleNewsletter} className="w-full lg:max-w-md space-y-2.5" noValidate>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="newsletter-email" className="sr-only">
                Votre adresse e-mail
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (newsletterError) setNewsletterError('');
                  if (newsletterState !== 'idle') setNewsletterState('idle');
                }}
                placeholder="votre@email.ma"
                className="flex-1 px-4 py-3 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm text-[#14221B] placeholder:text-[#4E6056]/70 focus:outline-none focus:ring-2 focus:ring-[#78B943] focus:border-[#07552F]"
              />
              <button
                type="submit"
                className="bg-[#07552F] hover:bg-[#053E22] text-white px-6 py-3 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors"
              >
                S’inscrire
              </button>
            </div>
            {newsletterError && (
              <p className="text-xs font-medium text-[#B42318]" role="alert">
                {newsletterError}
              </p>
            )}
            {newsletterState === 'success' && (
              <p className="text-xs font-medium text-[#07552F] inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#78B943]" />
                <span>Merci, votre inscription à la lettre Coliaque.ma est enregistrée.</span>
              </p>
            )}
            {newsletterState === 'exists' && (
              <p className="text-xs font-medium text-[#07552F]">
                Cette adresse e-mail est déjà inscrite à notre lettre d’information.
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
