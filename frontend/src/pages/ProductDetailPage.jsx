import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star,
  Flame,
  Clock,
  ShieldCheck,
  ShoppingBag,
  Heart,
  ChevronLeft,
  CheckCircle2,
  Send,
  Truck,
  MapPin,
  Camera,
  Sparkles,
  Plus,
  AlertTriangle,
  Droplets,
} from 'lucide-react';
import { StoreAPI } from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import FreshBatchCountdown from '../components/FreshBatchCountdown';
import { rupee, formatDate, SPICE_STYLES } from '../utils/format';
import { estimateDeliveryByPincode } from '../utils/pincodeEstimator';
import { useSEO } from '../hooks/useSEO';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem, setDrawerOpen } = useCart();
  const { user, toggleWishlist } = useAuth();
  const { pushToast } = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [bundlePeers, setBundlePeers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pinResult, setPinResult] = useState(null);

  const [revForm, setRevForm] = useState({
    authorName: '',
    city: '',
    rating: 5,
    title: '',
    comment: '',
    photoUrl: '',
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  const minPrice = product?.variants?.length ? Math.min(...product.variants.map((v) => v.price)) : undefined;
  const maxPrice = product?.variants?.length ? Math.max(...product.variants.map((v) => v.price)) : undefined;

  useSEO({
    title: product
      ? `${product.name}${product.teluguName ? ` (${product.teluguName})` : ''} — Buy Homemade Andhra Online | Sri Ganesh Home Foods`
      : 'Product Details | Sri Ganesh Home Foods',
    description: product
      ? `${product.description} Order fresh ${product.name} in 250g, 500g & 1kg jars from Koppuravuru, Andhra Pradesh. Zero preservatives, Pan-India courier.`
      : 'Authentic homemade Andhra pickle, snack, or podi from Sri Ganesh Home Foods.',
    keywords: product
      ? `${product.name}, ${product.teluguName || ''}, buy ${product.name} online, homemade ${product.name}, Andhra pickles Koppuravuru, Sri Ganesh Home Foods`
      : undefined,
    path: `/product/${slug}`,
    image: product?.image || '/images/hero.jpg',
    jsonLd: product
      ? {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          alternateName: product.teluguName || undefined,
          image: `https://sriganeshhomefoods.in${product.image}`,
          description: product.description,
          brand: { '@type': 'Brand', name: 'Sri Ganesh Home Foods' },
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'INR',
            lowPrice: minPrice,
            highPrice: maxPrice,
            offerCount: product.variants?.length || 3,
            availability: 'https://schema.org/InStock',
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating || 4.8,
            reviewCount: Math.max(1, reviews.length || product.reviewCount || 1),
          },
        }
      : null,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    setSelectedIdx(0);
    setQty(1);
    StoreAPI.getProduct(slug)
      .then((res) => {
        setProduct(res.product);
        setReviews(res.reviews || []);
        setRelated(res.related || []);
        // Fetch 2 complementary bestsellers from other categories for "Frequently Bought Together"
        StoreAPI.getProducts({ bestseller: 'true' })
          .then((bRes) => {
            const others = (bRes.products || [])
              .filter((p) => p.slug !== res.product.slug && p.category !== res.product.category)
              .slice(0, 2);
            setBundlePeers(others);
          })
          .catch(() => {});
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (user && !revForm.authorName) {
      setRevForm((prev) => ({ ...prev, authorName: user.name }));
    }
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-[460px] rounded-3xl bg-white animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h2 className="font-display text-3xl font-bold text-espresso">Delicacy not found</h2>
        <Link to="/shop" className="inline-block mt-6 px-6 py-3 rounded-full bg-chilli text-white font-semibold">
          Back to Menu
        </Link>
      </div>
    );
  }

  const variants = product.variants || [];
  const active = variants[selectedIdx] || variants[0];
  const spice = SPICE_STYLES[product.spiceLevel] || SPICE_STYLES.Medium;
  const isWishlisted = user?.wishlist?.includes(product.slug);

  const handleBuyNow = () => {
    addItem(product, selectedIdx, qty);
    navigate('/checkout');
  };

  const handleReviewPhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 700 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        setRevForm((prev) => ({ ...prev, photoUrl: canvas.toDataURL('image/jpeg', 0.8) }));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await StoreAPI.addReview(product.slug, revForm);
      setReviews((prev) => [res.review, ...prev]);
      setRevForm({ authorName: user?.name || '', city: '', rating: 5, title: '', comment: '', photoUrl: '' });
      pushToast('Thank you! Your review is now live.');
    } catch (err) {
      pushToast(err.response?.data?.message || 'Could not post review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleAddFrequentlyBought = () => {
    addItem(product, 0, 1);
    bundlePeers.forEach((peer) => addItem(peer, 0, 1));
    pushToast('Added all 3 paired items to your basket! 🌶️');
    setDrawerOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-semibold text-chilli hover:underline mb-6">
        <ChevronLeft className="w-4 h-4" /> Back to Shop Menu
      </Link>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6">
          <div className="relative rounded-3xl overflow-hidden bg-white shadow-warm border border-chilli/10 aspect-square">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            <span
              className={`absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/95 text-xs font-bold shadow ${
                product.isNonVeg ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full ${product.isNonVeg ? 'bg-red-600' : 'bg-emerald-600'}`} />
              {product.isNonVeg ? 'Non-Veg Special' : '100% Pure Veg'}
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-semibold ${spice.cls}`}>
                <Flame className="w-3.5 h-3.5" /> {spice.label}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-cream-deep text-xs font-semibold text-cocoa">
                <Clock className="w-3.5 h-3.5 text-chilli" /> Shelf life: {product.shelfLife}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-turmeric-soft text-espresso text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-turmeric text-turmeric" /> {product.rating?.toFixed(1)} ({reviews.length} reviews)
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-black text-espresso">{product.name}</h1>
            {product.teluguName && (
              <p className="font-telugu text-xl text-chilli-light mt-1">{product.teluguName}</p>
            )}
          </div>

          <p className="text-base text-cocoa leading-relaxed">{product.description}</p>
          {product.story && (
            <p className="text-sm text-espresso/80 bg-white/80 p-4 rounded-2xl border border-chilli/10 italic">
              &ldquo;{product.story}&rdquo;
            </p>
          )}

          {/* Variant Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa mb-2">
              Choose Jar / Pack Weight
            </label>
            <div className="grid grid-cols-3 gap-3">
              {variants.map((v, idx) => (
                <button
                  key={v.size}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`p-3 rounded-2xl border-2 text-left transition-all ${
                    selectedIdx === idx
                      ? 'border-chilli bg-white shadow-card'
                      : 'border-cream-deep bg-white/60 hover:border-chilli/40'
                  }`}
                >
                  <div className="font-bold text-espresso">{v.size}</div>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="font-display font-bold text-chilli text-lg">{rupee(v.price)}</span>
                    <span className="text-xs text-cocoa/60 line-through">{rupee(v.mrp)}</span>
                  </div>
                  <div className="text-[11px] text-leaf font-semibold mt-0.5">
                    {v.stock > 0 ? `${v.stock} jars ready` : 'Made to order'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity + Actions */}
          <div className="bg-white rounded-3xl p-5 border border-chilli/10 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-cocoa">Total Price</div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-black text-espresso">
                    {rupee(active.price * qty)}
                  </span>
                  <span className="text-sm text-cocoa/60 line-through">{rupee(active.mrp * qty)}</span>
                </div>
              </div>
              <div className="inline-flex items-center rounded-full border-2 border-cream-deep bg-cream">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-10 h-10 font-bold text-lg hover:text-chilli"
                >
                  −
                </button>
                <span className="w-10 text-center font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(qty + 1)}
                  className="w-10 h-10 font-bold text-lg hover:text-chilli"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  addItem(product, selectedIdx, qty);
                  setDrawerOpen(true);
                }}
                className="flex-1 py-3.5 px-6 rounded-full bg-chilli hover:bg-chilli-light text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-warm transition-all"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Cart
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex-1 py-3.5 px-6 rounded-full bg-espresso hover:bg-chilli-dark text-white font-semibold text-sm transition-all"
              >
                Buy Now
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.slug)}
                className="px-4 py-3.5 rounded-full border border-chilli/25 hover:bg-chilli/5 text-chilli"
                aria-label="Toggle wishlist"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-chilli' : ''}`} />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-cocoa pt-2 border-t border-cream-deep">
              <ShieldCheck className="w-4 h-4 text-leaf shrink-0" />
              <span>{product.batchNote || 'Prepared fresh in small batches in Koppuravuru, Andhra Pradesh.'}</span>
            </div>

            <FreshBatchCountdown />

            {/* Pincode Delivery Estimator */}
            <div className="pt-3 border-t border-cream-deep space-y-2">
              <label className="text-xs font-bold text-espresso flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-chilli" /> Check Delivery Time by PIN Code
              </label>
              <div className="flex gap-2">
                <input
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit PIN (e.g. 500033)"
                  className="flex-1 px-3.5 py-2 rounded-xl bg-cream/60 border border-chilli/20 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => setPinResult(estimateDeliveryByPincode(pincode))}
                  className="px-4 py-2 rounded-xl bg-espresso hover:bg-chilli text-white text-xs font-bold transition-colors"
                >
                  Check
                </button>
              </div>
              {pinResult && (
                <div
                  className={`p-3 rounded-xl text-xs border ${
                    pinResult.valid
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  {pinResult.valid ? (
                    <div className="space-y-0.5">
                      <div className="font-bold flex items-center gap-1.5 text-leaf">
                        <Truck className="w-3.5 h-3.5" /> Estimated Delivery: {pinResult.days} ({pinResult.zone})
                      </div>
                      <p className="text-emerald-900/85">{pinResult.note}</p>
                    </div>
                  ) : (
                    <span>{pinResult.message}</span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Ingredients + Allergen & Dry-Spoon Storage Care Guide */}
          {product.ingredients?.length > 0 && (
            <div>
              <h3 className="font-display text-lg font-bold text-espresso mb-2">Kitchen Ingredients</h3>
              <div className="flex flex-wrap gap-2">
                {product.ingredients.map((ing) => (
                  <span
                    key={ing}
                    className="px-3 py-1 rounded-full bg-white border border-chilli/15 text-xs font-medium text-espresso"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Storage, Freshness & Allergen Card */}
          <div className="bg-white rounded-2xl p-5 border border-chilli/15 space-y-3">
            <h3 className="font-display text-base font-bold text-espresso flex items-center gap-2">
              <Droplets className="w-4 h-4 text-chilli" /> Storage, Dry-Spoon Care &amp; Allergen Guide
            </h3>
            <ul className="text-xs text-cocoa space-y-1.5 list-disc pl-4">
              <li>
                <strong>Dry-Spoon Rule:</strong> Always serve using a clean, completely dry spoon — even a single drop of
                water can shorten natural shelf life.
              </li>
              <li>
                <strong>Oil Layer Protection:</strong> Keep pickles topped with a thin natural layer of oil in an
                airtight glass or food-grade jar.
              </li>
              <li>
                <strong>Shelf Life ({product.shelfLife}):</strong>{' '}
                {product.isNonVeg
                  ? 'Refrigerate after opening to preserve tender meat flavour for up to 3 months.'
                  : 'Stays fresh at cool room temperature (or refrigerate in peak summer for year-long freshness).'}
              </li>
            </ul>
            {(() => {
              const ingText = (product.ingredients || []).join(' ').toLowerCase();
              const allergens = [];
              if (ingText.includes('sesame') || ingText.includes('gingelly')) allergens.push('Sesame');
              if (ingText.includes('groundnut') || ingText.includes('peanut')) allergens.push('Peanuts / Groundnut Oil');
              if (ingText.includes('mustard')) allergens.push('Mustard');
              if (ingText.includes('prawn') || ingText.includes('fish')) allergens.push('Seafood / Shellfish');
              if (ingText.includes('garlic')) allergens.push('Garlic');
              if (!allergens.length) return null;
              return (
                <div className="pt-2 border-t border-cream-deep flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-bold text-amber-800 mr-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Allergens:
                  </span>
                  {allergens.map((a) => (
                    <span key={a} className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-semibold">
                      {a}
                    </span>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Frequently Bought Together Upsell */}
      {bundlePeers.length > 0 && (
        <section className="mt-14 bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-chilli/15">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-chilli">
                <Sparkles className="w-3.5 h-3.5 text-turmeric" /> Pairs Best Together
              </span>
              <h2 className="font-display text-2xl font-bold text-espresso">Frequently Bought Together</h2>
            </div>
            <button
              type="button"
              onClick={handleAddFrequentlyBought}
              className="px-6 py-3 rounded-full bg-chilli hover:bg-chilli-light text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              Add All {1 + bundlePeers.length} (250g) ·{' '}
              {rupee(
                (product.variants?.[0]?.price || 0) +
                  bundlePeers.reduce((s, p) => s + (p.variants?.[0]?.price || 0), 0)
              )}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {[product, ...bundlePeers].map((item, idx) => (
              <React.Fragment key={item.slug}>
                {idx > 0 && <Plus className="w-5 h-5 text-cocoa hidden sm:block" />}
                <Link
                  to={`/product/${item.slug}`}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-cream/60 border border-chilli/10 hover:border-chilli/35 transition-colors flex-1 min-w-[200px]"
                >
                  <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-espresso truncate">{item.name}</div>
                    <div className="text-xs text-cocoa">250 g · <strong className="text-chilli">{rupee(item.variants?.[0]?.price)}</strong></div>
                  </div>
                </Link>
              </React.Fragment>
            ))}
          </div>
        </section>
      )}

      {/* Reviews Section */}
      <section className="mt-16 pt-12 border-t border-chilli/15 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-espresso">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-cocoa bg-white p-6 rounded-2xl border border-chilli/10">
              Be the first to review {product.name}!
            </p>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="bg-white p-5 rounded-2xl border border-chilli/10 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-turmeric">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-turmeric text-turmeric" />
                    ))}
                  </div>
                  <span className="text-xs text-cocoa">{formatDate(rev.createdAt)}</span>
                </div>
                <h4 className="font-display font-bold text-espresso">{rev.title}</h4>
                <p className="text-sm text-cocoa leading-relaxed">{rev.comment}</p>
                {rev.photoUrl && (
                  <img
                    src={rev.photoUrl}
                    alt={`Customer photo of ${product.name}`}
                    className="w-28 h-28 rounded-2xl object-cover border border-chilli/15 mt-2"
                  />
                )}
                <div className="flex items-center gap-2 text-xs text-cocoa pt-1">
                  <strong className="text-espresso">{rev.authorName}</strong> · {rev.city}
                  {rev.verifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-leaf font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified Tasting
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-chilli/15 shadow-card h-fit">
          <h3 className="font-display text-xl font-bold text-espresso mb-4">Write a Review</h3>
          <form onSubmit={handleReviewSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Your Name *</label>
                <input
                  required
                  value={revForm.authorName}
                  onChange={(e) => setRevForm({ ...revForm, authorName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-cream/60 border border-chilli/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">City</label>
                <input
                  value={revForm.city}
                  onChange={(e) => setRevForm({ ...revForm, city: e.target.value })}
                  placeholder="e.g. Hyderabad"
                  className="w-full px-3 py-2 rounded-xl bg-cream/60 border border-chilli/15 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRevForm({ ...revForm, rating: star })}
                    className="p-1"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= revForm.rating ? 'fill-turmeric text-turmeric' : 'text-cocoa/30'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Headline *</label>
              <input
                required
                value={revForm.title}
                onChange={(e) => setRevForm({ ...revForm, title: e.target.value })}
                placeholder="e.g. Authentic homemade taste!"
                className="w-full px-3 py-2 rounded-xl bg-cream/60 border border-chilli/15 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Your Tasting Notes *</label>
              <textarea
                required
                rows={3}
                value={revForm.comment}
                onChange={(e) => setRevForm({ ...revForm, comment: e.target.value })}
                placeholder="Share how you enjoyed it..."
                className="w-full px-3 py-2 rounded-xl bg-cream/60 border border-chilli/15 text-sm"
              />
            </div>

            <div>
              <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cream border border-chilli/20 text-xs font-semibold text-espresso hover:border-chilli">
                <Camera className="w-4 h-4 text-chilli" />
                <span>{revForm.photoUrl ? 'Change Jar Photo ✓' : 'Add Photo of Your Jar (optional)'}</span>
                <input type="file" accept="image/*" onChange={handleReviewPhotoChange} className="hidden" />
              </label>
              {revForm.photoUrl && (
                <img src={revForm.photoUrl} alt="Review preview" className="w-20 h-20 rounded-xl object-cover mt-2 border border-chilli/15" />
              )}
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-3 rounded-full bg-chilli hover:bg-chilli-light text-white font-semibold text-sm flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              {submittingReview ? 'Posting...' : 'Post Review'}
            </button>
          </form>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-chilli/15">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-espresso mb-6">
            More from this Category
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
