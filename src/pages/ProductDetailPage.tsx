import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, Check, Heart, Loader2, Minus, Plus, ShieldCheck, Star, Trash2, Truck } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD } from '../data/delivery';
import { Product, ReviewRecord } from '../types';
import { formatDH, formatOrderDate } from '../utils/format';
import { ProductVisual } from '../components/VisualCardMedia';
import { ProductCard } from '../components/ProductCard';
import { useAuth } from '../contexts/AuthContext';
import {
  deleteProductReview,
  submitProductReview,
  subscribeApprovedProductReviews,
} from '../services/firestoreService';

interface ProductDetailPageProps {
  slug?: string;
  products: Product[];
  loading?: boolean;
  freeShippingThreshold?: number;
  wishlistIds?: string[];
  onToggleWishlist?: (productId: string) => void;
  onBack: () => void;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (productId: string, quantity: number) => void;
}

export function ProductDetailPage({
  slug,
  products,
  loading = false,
  freeShippingThreshold = FREE_SHIPPING_THRESHOLD,
  wishlistIds = [],
  onToggleWishlist,
  onBack,
  onOpenProduct,
  onAddToCart,
}: ProductDetailPageProps) {
  const { user, profile } = useAuth();
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const product = products.find((p) => p.slug === slug);

  useEffect(() => {
    setActiveImageIdx(0);
    setQty(1);
    setReviewError('');
    setReviewSuccess('');
  }, [slug]);

  useEffect(() => {
    if (!product?.id) {
      setReviews([]);
      return;
    }
    const unsub = subscribeApprovedProductReviews(product.id, setReviews, () => setReviews([]));
    return () => unsub();
  }, [product?.id]);

  if (loading) {
    return (
      <div className="page-enter max-w-[900px] mx-auto px-4 py-24 flex flex-col items-center justify-center gap-3 text-[#07552F]">
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="text-sm font-medium">Chargement du produit...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-enter max-w-[900px] mx-auto px-4 py-20 text-center space-y-3">
        <p className="font-display text-2xl font-semibold text-[#07552F]">
          Produit introuvable ou non publié
        </p>
        <p className="text-sm text-[#4E6056]">
          Ce produit n’est plus disponible ou n’est pas encore publié sur la boutique.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 bg-[#07552F] hover:bg-[#053E22] text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
        >
          Retour à la boutique
        </button>
      </div>
    );
  }

  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : [];
  const displayedProduct =
    gallery.length > 0 ? { ...product, image: gallery[activeImageIdx] || gallery[0] } : product;

  const related = products
    .filter((p) => p.id !== product.id && p.categories.some((c) => product.categories.includes(c)))
    .slice(0, 4);

  const isWishlisted = wishlistIds.includes(product.id);
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const handleAdd = () => {
    onAddToCart(product.id, qty);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');
    if (!user) {
      setReviewError('Connectez-vous avec Google pour publier un avis.');
      return;
    }
    if (reviewComment.trim().length < 5) {
      setReviewError('Veuillez écrire un commentaire d’au moins 5 caractères.');
      return;
    }
    setReviewSubmitting(true);
    try {
      await submitProductReview({
        productId: product.id,
        userName: profile?.displayName || user.displayName || 'Client Coliaque.ma',
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewComment('');
      setReviewRating(5);
      setReviewSuccess('Merci ! Votre avis a été envoyé et sera affiché après modération.');
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Impossible d’envoyer votre avis.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteProductReview(reviewId, false);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Suppression impossible.');
    }
  };

  return (
    <div className="page-enter max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#4E6056] hover:text-[#07552F] transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Retour à la boutique</span>
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 space-y-3">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#07552F]/10 bg-white">
            <ProductVisual product={displayedProduct} className="w-full h-full" />
          </div>
          {gallery.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {gallery.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-colors ${
                    idx === activeImageIdx ? 'border-[#07552F]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={url}
                    alt={`${product.name} ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="text-sm text-[#4E6056]">
              <span>{product.brand}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>{product.categories[0]}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>{product.weight}</span>
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#07552F] leading-tight">
              {product.name}
            </h1>
            <p className="mt-3 text-2xl font-semibold tabular-nums text-[#14221B]">
              {formatDH(product.price)}
            </p>
            <p className="mt-1 text-xs text-[#07552F] font-medium">
              {product.inStock ? 'En stock — prêt pour expédition' : 'Momentanément indisponible'}
            </p>
          </div>

          <p className="text-[15px] leading-relaxed text-[#4E6056]">
            {product.description}
          </p>

          {/* Quantity + Add to cart */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <div className="inline-flex items-center justify-between border border-[#07552F]/25 rounded-lg bg-white h-12 sm:w-36 shrink-0">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-11 h-full inline-flex items-center justify-center text-[#07552F] hover:bg-[#E6F0D7] rounded-l-lg transition-colors"
                aria-label="Diminuer la quantité"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-semibold tabular-nums text-[#14221B]">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="w-11 h-full inline-flex items-center justify-center text-[#07552F] hover:bg-[#E6F0D7] rounded-r-lg transition-colors"
                aria-label="Augmenter la quantité"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`flex-1 h-12 px-6 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78B943] ${
                addedFeedback
                  ? 'bg-[#78B943] text-[#053E22]'
                  : 'bg-[#07552F] hover:bg-[#053E22] text-white'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Ajouté au panier</span>
                </>
              ) : (
                <span className="tabular-nums">
                  Ajouter au panier · {formatDH(product.price * qty)}
                </span>
              )}
            </button>

            {onToggleWishlist && (
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                className={`h-12 w-12 rounded-lg border inline-flex items-center justify-center shrink-0 transition-colors ${
                  isWishlisted
                    ? 'bg-[#07552F] border-[#07552F] text-white'
                    : 'bg-white border-[#07552F]/25 text-[#07552F] hover:bg-[#E6F0D7]'
                }`}
              >
                <Heart className="w-5 h-5" fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#07552F]/10 text-sm">
            <div className="flex items-start gap-2.5 text-[#4E6056]">
              <Truck className="w-4 h-4 text-[#07552F] shrink-0 mt-0.5" />
              <span>Livraison partout au Maroc offerte dès {freeShippingThreshold} DH.</span>
            </div>
            <div className="flex items-start gap-2.5 text-[#4E6056]">
              <ShieldCheck className="w-4 h-4 text-[#07552F] shrink-0 mt-0.5" />
              <span>Paiement à la livraison en dirhams (DH).</span>
            </div>
          </div>

          {/* Product Details Sections */}
          <dl className="divide-y divide-[#07552F]/10 border-y border-[#07552F]/10 text-sm">
            <div className="py-4">
              <dt className="font-semibold text-[#14221B]">Ingrédients</dt>
              <dd className="mt-1 text-[#4E6056] leading-relaxed">{product.ingredients}</dd>
            </div>
            <div className="py-4">
              <dt className="font-semibold text-[#14221B]">Allergènes & garantie sans gluten</dt>
              <dd className="mt-1 text-[#4E6056] leading-relaxed">{product.allergens}</dd>
            </div>
            <div className="py-4">
              <dt className="font-semibold text-[#14221B]">Conseils d’utilisation</dt>
              <dd className="mt-1 text-[#4E6056] leading-relaxed">{product.usageTips}</dd>
            </div>
            <div className="py-4 flex justify-between gap-4">
              <dt className="font-semibold text-[#14221B]">Origine</dt>
              <dd className="text-[#4E6056]">{product.origin}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-16 pt-12 border-t border-[#07552F]/10 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#07552F]">
              Avis clients
            </h2>
            <p className="text-sm text-[#4E6056] mt-1">
              {reviews.length === 0
                ? 'Soyez le premier à partager votre avis sur ce produit.'
                : `${reviews.length} avis vérifié${reviews.length > 1 ? 's' : ''} · Note moyenne ${avgRating} / 5`}
            </p>
          </div>
          {avgRating && (
            <div className="inline-flex items-center gap-1.5 bg-[#E6F0D7] text-[#07552F] px-3 py-1.5 rounded-lg text-sm font-semibold tabular-nums">
              <Star className="w-4 h-4 fill-[#07552F]" />
              <span>{avgRating} / 5</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#07552F]/10 p-6 text-sm text-[#4E6056]">
                Aucun avis publié pour le moment.
              </div>
            ) : (
              reviews.map((review) => (
                <article
                  key={review.id}
                  className="bg-white rounded-xl border border-[#07552F]/10 p-5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#14221B]">{review.userName}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= review.rating
                                ? 'text-[#78B943] fill-[#78B943]'
                                : 'text-[#07552F]/20'
                            }`}
                          />
                        ))}
                        <span className="ml-2 text-xs text-[#4E6056]">
                          {formatOrderDate(review.createdAt)}
                        </span>
                      </div>
                    </div>
                    {user && user.uid === review.userId && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteReview(review.id)}
                        className="text-xs text-[#B42318] hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Supprimer</span>
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-[#4E6056] leading-relaxed">{review.comment}</p>
                </article>
              ))
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-xl border border-[#07552F]/10 p-6">
            <h3 className="font-display text-lg font-semibold text-[#14221B]">
              Laisser un avis
            </h3>
            {!user ? (
              <p className="mt-2 text-sm text-[#4E6056]">
                Connectez-vous avec Google depuis le menu en haut pour publier un avis sur ce produit.
              </p>
            ) : (
              <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
                <div>
                  <span className="block text-xs font-medium text-[#4E6056] mb-1.5">
                    Votre note
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-1"
                        aria-label={`${star} étoile${star > 1 ? 's' : ''}`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= reviewRating
                              ? 'text-[#78B943] fill-[#78B943]'
                              : 'text-[#07552F]/20'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="review-comment" className="block text-xs font-medium text-[#4E6056] mb-1.5">
                    Votre commentaire
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Partagez votre expérience (goût, texture, cuisson...)"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
                  />
                </div>
                {reviewError && (
                  <p className="text-xs font-medium text-[#B42318]" role="alert">
                    {reviewError}
                  </p>
                )}
                {reviewSuccess && (
                  <p className="text-xs font-medium text-[#07552F]" role="status">
                    {reviewSuccess}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="w-full bg-[#07552F] hover:bg-[#053E22] text-white py-2.5 rounded-lg text-sm font-semibold disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  {reviewSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Envoyer mon avis</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#07552F]/10">
          <h2 className="font-display text-2xl font-semibold text-[#07552F] mb-6">
            Vous aimerez aussi
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                isWishlisted={wishlistIds.includes(item.id)}
                onToggleWishlist={onToggleWishlist}
                onOpen={onOpenProduct}
                onAddToCart={(id) => onAddToCart(id, 1)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
