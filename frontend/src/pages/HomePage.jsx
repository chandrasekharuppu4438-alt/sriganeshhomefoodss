import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Flame,
  Leaf,
  ShieldCheck,
  Truck,
  Star,
  Copy,
  Check,
  Send,
  ChevronDown,
  Sparkles,
  MessageCircle,
} from 'lucide-react';
import { StoreAPI } from '../api/client';
import ProductCard from '../components/ProductCard';
import TasteQuiz from '../components/TasteQuiz';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { useSEO } from '../hooks/useSEO';

const FAQS = [
  {
    q: 'How long do the pickles stay fresh?',
    a: 'Veg pickles stay delicious for 6–12 months and non-veg pickles for 2–3 months when stored in an airtight jar and served with a dry spoon. Snacks stay crisp for 3–4 weeks and podis for 3 months.',
  },
  {
    q: 'Do you use any artificial preservatives or colours?',
    a: 'Never. We rely solely on traditional Andhra preservation — pure cold-pressed sesame/groundnut oil, crystal salt, sun-dried Guntur chillies and roasted spices.',
  },
  {
    q: 'Do you courier across India?',
    a: 'Yes! We ship leak-proof, double-sealed food-grade jars across India. Shipping is FREE on orders above ₹999 (flat ₹80 below ₹999) or completely free for Koppuravuru self-pickup.',
  },
  {
    q: 'How quickly are orders prepared and dispatched?',
    a: 'Every jar is cooked in small fresh batches and typically dispatched within 24–72 hours. Express courier delivery takes 2–5 working days depending on your city.',
  },
  {
    q: 'Can we order custom wedding return gifts or bulk packs?',
    a: 'Absolutely! Fill out the Bulk & Gifting form below or WhatsApp us on +91 99487 24440 for custom 250g gift jars, festival hampers, and special function pricing.',
  },
];

export default function HomePage() {
  useSEO({
    title: 'Sri Ganesh Home Foods | Buy Authentic Homemade Andhra Pickles, Snacks & Podis Online',
    description:
      'Authentic homemade Andhra veg & non-veg pickles (Mango Avakaya, Gongura, Boneless Chicken, Mutton, Prawns), Murukulu, Chekkalu & Guntur Kandi Podi from Koppuravuru. Zero preservatives, Pan-India delivery.',
    path: '/',
  });
  const { pushToast } = useToast();
  const { t } = useLanguage();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [activeTab, setActiveTab] = useState('bestsellers');
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const [inquiry, setInquiry] = useState({
    name: '',
    phone: '',
    email: '',
    occasion: 'Wedding / Function Gifting',
    estimatedQty: '',
    message: '',
  });
  const [submittingInquiry, setSubmittingInquiry] = useState(false);

  useEffect(() => {
    Promise.all([
      StoreAPI.getCategories(),
      StoreAPI.getProducts(),
      StoreAPI.getReviews(),
      StoreAPI.getCoupons(),
    ])
      .then(([catRes, prodRes, revRes, cpnRes]) => {
        setCategories(catRes.categories || []);
        setProducts(prodRes.products || []);
        setReviews((revRes.reviews || []).slice(0, 6));
        setCoupons(cpnRes.coupons || []);
      })
      .catch(() => pushToast('Unable to load catalog from API.', 'error'))
      .finally(() => setLoading(false));
  }, [pushToast]);

  const filteredProducts =
    activeTab === 'bestsellers'
      ? products.filter((p) => p.isBestseller)
      : products.filter((p) => p.category === activeTab);

  const copyCoupon = (code) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    pushToast(`Copied promo code ${code}! Apply it at checkout.`);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setSubmittingInquiry(true);
    try {
      const res = await StoreAPI.createInquiry(inquiry);
      pushToast(res.message || 'Inquiry submitted!');
      setInquiry({
        name: '',
        phone: '',
        email: '',
        occasion: 'Wedding / Function Gifting',
        estimatedQty: '',
        message: '',
      });
    } catch (err) {
      pushToast(err.response?.data?.message || 'Failed to send inquiry.', 'error');
    } finally {
      setSubmittingInquiry(false);
    }
  };

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden text-white">
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{ backgroundImage: "url('/images/hero.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#240b06]/95 via-[#3d120a]/82 to-[#240b06]/45" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 lg:pt-24 lg:pb-32">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-turmeric/20 border border-turmeric/40 text-turmeric text-xs font-bold uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                {t('heroBadge')}
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.2rem] font-black leading-[1.04] tracking-tight">
                {t('heroTitle1')} <span className="italic text-turmeric">{t('heroTitleEm')}</span>
                {t('heroTitle2')}
              </h1>

              <p className="font-telugu text-xl sm:text-2xl text-turmeric-soft">
                అమ్మ చేతి రుచి, ఇంటి నుండి మీ ఇంటికి
              </p>

              <p className="text-base sm:text-lg text-cream/85 max-w-xl leading-relaxed">
                {t('heroLead')}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-turmeric hover:bg-amber-400 text-espresso font-bold text-sm sm:text-base shadow-lg transition-all hover:-translate-y-0.5"
                >
                  {t('ctaMenu')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/combos"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/15 hover:bg-white/25 border border-turmeric/50 text-white font-semibold text-sm sm:text-base shadow-lg transition-all hover:-translate-y-0.5"
                >
                  🎁 {t('ctaCombos')}
                </Link>
                <a
                  href="https://wa.me/919948724440?text=Namaskaram%20Sri%20Ganesh%20Home%20Foods%2C%20I%20would%20like%20to%20place%20an%20order."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#1fa855] hover:bg-[#19934a] text-white font-semibold text-sm sm:text-base shadow-lg transition-all hover:-translate-y-0.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  {t('ctaWa')}
                </a>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-3">
                {['🌶️ Authentic Guntur Spice', '🫙 Small-Batch Fresh', '🚚 Free Shipping ₹999+'].map((badge) => (
                  <span
                    key={badge}
                    className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm text-xs sm:text-sm font-medium text-cream"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Floating Highlight Card */}
            <div className="lg:col-span-5 hidden lg:block">
              <div className="bg-cream/95 text-espresso rounded-3xl p-6 shadow-2xl border border-turmeric/40 backdrop-blur-md space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-chilli">
                    Chef’s Signature Jar
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-turmeric/25 text-espresso text-xs font-bold">
                    ★ 4.9 Rated
                  </span>
                </div>
                <div className="flex gap-4 items-center">
                  <img
                    src="/images/avakaya.jpg"
                    alt="Mango Avakaya"
                    className="w-24 h-24 rounded-2xl object-cover shadow-md"
                  />
                  <div>
                    <h3 className="font-display text-xl font-bold text-espresso">Mango Avakaya</h3>
                    <p className="font-telugu text-chilli-light text-sm">ఆవకాయ · Raw Mango &amp; Mustard</p>
                    <p className="text-xs text-cocoa mt-1">Starting at <strong className="text-espresso text-sm">₹200</strong> / 250g</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-cream-deep text-center">
                  <div className="bg-white rounded-xl p-2.5">
                    <div className="font-display font-black text-lg text-chilli">19+</div>
                    <div className="text-[11px] text-cocoa">Recipes</div>
                  </div>
                  <div className="bg-white rounded-xl p-2.5">
                    <div className="font-display font-black text-lg text-chilli">0%</div>
                    <div className="text-[11px] text-cocoa">Preservatives</div>
                  </div>
                  <div className="bg-white rounded-xl p-2.5">
                    <div className="font-display font-black text-lg text-chilli">24h</div>
                    <div className="text-[11px] text-cocoa">Fresh Prep</div>
                  </div>
                </div>
                <Link
                  to="/product/avakaya"
                  className="w-full py-2.5 rounded-full bg-chilli hover:bg-chilli-light text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  Order Signature Avakaya <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VALUES BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Leaf,
              title: 'Pure Cold-Pressed Oils',
              desc: 'Hand-picked raw mangoes, red gongura, Guntur mirchi & pure gingelly/groundnut oil.',
            },
            {
              icon: Flame,
              title: 'Cooked Fresh to Order',
              desc: 'Every jar is prepared in small home batches — never factory-stored on shelves.',
            },
            {
              icon: ShieldCheck,
              title: 'Zero Preservatives',
              desc: 'Preserved strictly the traditional Andhra way using oil, rock salt and spices.',
            },
            {
              icon: Truck,
              title: 'Leak-Proof Pan-India',
              desc: 'Double-sealed food-grade jars shipped safely to Hyderabad, Bengaluru, Chennai & beyond.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-white rounded-2xl p-5 shadow-warm border border-chilli/10 flex flex-col gap-2"
            >
              <div className="w-10 h-10 rounded-xl bg-chilli/10 text-chilli flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-espresso">{title}</h3>
              <p className="text-xs sm:text-sm text-cocoa leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light mb-2">
              Shop By Category
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-espresso">
              Our Kitchen Menu{' '}
              <span className="font-telugu text-xl sm:text-2xl text-chilli font-normal ml-1">
                మా వంటకాలు
              </span>
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-chilli hover:underline"
          >
            View all {products.length} delicacies <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/shop?category=${cat.slug}`}
              className="group relative aspect-[4/5] rounded-3xl overflow-hidden shadow-warm flex items-end"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1f0804]/95 via-[#1f0804]/35 to-transparent" />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-cream/95 text-espresso text-xs font-bold shadow">
                {cat.productCount} items
              </span>
              <div className="relative z-10 p-5 text-white">
                <span className="font-telugu text-turmeric text-sm">{cat.teluguName}</span>
                <h3 className="font-display text-2xl font-bold leading-tight mt-0.5">{cat.name}</h3>
                <p className="text-xs text-cream/80 mt-1.5 line-clamp-2">{cat.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* INTERACTIVE MENU EXPLORER & BESTSELLERS */}
      <section className="bg-cream-deep/65 border-y border-chilli/10 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light mb-2">
                Handcrafted Delicacies
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-espresso">
                Customer Favourites &amp; Fresh Batches
              </h2>
            </div>

            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'bestsellers', label: '★ Bestsellers' },
                { id: 'veg-pickles', label: 'Veg Pickles' },
                { id: 'nonveg-pickles', label: 'Non-Veg Pickles' },
                { id: 'snacks', label: 'Snacks' },
                { id: 'podis', label: 'Podis & Vadiyalu' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                    activeTab === tab.id
                      ? 'bg-chilli text-white shadow-sm'
                      : 'bg-white text-espresso hover:bg-chilli/10 border border-chilli/15'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-[420px] rounded-3xl bg-white/70 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-espresso hover:bg-chilli text-white font-semibold text-sm transition-colors shadow-warm"
            >
              Browse Complete Catalog &amp; Filters <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* LIVE COUPONS STRIP */}
      {coupons.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="bg-espresso text-cream rounded-3xl p-7 sm:p-10 shadow-warm relative overflow-hidden">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-turmeric mb-1">
                  Kitchen Offers
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Save on your homemade Andhra hamper
                </h2>
                <p className="text-sm text-cream/75 mt-1">
                  Tap any code to copy and apply directly at checkout.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {coupons.map((cpn) => (
                  <button
                    key={cpn.code}
                    type="button"
                    onClick={() => copyCoupon(cpn.code)}
                    className="text-left p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-turmeric/35 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-turmeric text-sm tracking-wider">
                        {cpn.code}
                      </span>
                      {copiedCode === cpn.code ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-cream/65" />
                      )}
                    </div>
                    <p className="text-xs text-cream/80 mt-1.5 leading-snug">{cpn.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* INTERACTIVE 15-SECOND TASTE QUIZ */}
      <TasteQuiz products={products} />

      {/* OUR STORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 relative">
            <img
              src="/images/hero.jpg"
              alt="Koppuravuru home kitchen pickles and snacks"
              className="rounded-3xl shadow-warm w-full aspect-[4/5] object-cover"
            />
            <div className="absolute -bottom-4 -right-4 sm:right-4 w-28 h-28 rounded-full bg-turmeric text-espresso flex flex-col items-center justify-center shadow-xl border-4 border-dashed border-espresso/30 -rotate-6">
              <span className="font-display text-2xl font-black leading-none">100%</span>
              <span className="text-[10px] font-bold uppercase tracking-wider mt-0.5">Homemade</span>
            </div>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light">Our Story</p>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-espresso">
              A family kitchen in Koppuravuru, Andhra Pradesh
            </h2>
            <p className="text-base text-cocoa leading-relaxed">
              Sri Ganesh Home Foods began the way the finest Telugu food always does: in a warm family kitchen with recipes passed down across generations. Friends and relatives kept asking for &ldquo;just one more jar&rdquo; of our mango avakaya, red gongura and boneless chicken pickle — and those requests never stopped.
            </p>
            <p className="text-base text-cocoa leading-relaxed">
              Today we still cook every single order in small home batches. We sun-dry our chillies, mill mustard fresh, fry our snacks in clean single-use oil, and pack every jar with the same care we give our own family table.
            </p>
            <p className="font-telugu text-xl text-chilli font-medium pt-1">
              రుచి, శుచి, నమ్మకం — ఇదే మా సంప్రదాయం.
            </p>
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      {reviews.length > 0 && (
        <section className="bg-cream-deep/60 border-y border-chilli/10 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light mb-2">
                Verified Tasting Notes
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-espresso">
                Loved by Telugu homes across India
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="bg-white rounded-3xl p-6 shadow-card border border-chilli/10 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-1 text-turmeric mb-2">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-turmeric text-turmeric" />
                      ))}
                    </div>
                    <h4 className="font-display font-bold text-base text-espresso">{rev.title}</h4>
                    <p className="text-sm text-cocoa mt-1.5 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-3 border-t border-cream-deep">
                    <div>
                      <strong className="text-espresso">{rev.authorName}</strong>
                      <span className="text-cocoa"> · {rev.city}</span>
                    </div>
                    <Link
                      to={`/product/${rev.productSlug}`}
                      className="text-chilli font-semibold hover:underline capitalize"
                    >
                      {rev.productSlug}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* BULK INQUIRY + FAQ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* FAQ */}
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light mb-2">
              Good To Know
            </p>
            <h2 className="font-display text-3xl font-black text-espresso mb-6">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-chilli/15 border-t border-b border-chilli/15">
              {FAQS.map((item, idx) => (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left font-semibold text-espresso"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-chilli shrink-0 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="text-sm text-cocoa mt-2.5 leading-relaxed">{item.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Bulk Order Inquiry Form */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 shadow-warm border border-chilli/15">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light mb-1">
              Weddings · Return Gifts · Corporate Hampers
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-espresso mb-2">
              Bulk &amp; Function Inquiry
            </h3>
            <p className="text-sm text-cocoa mb-6">
              Send your requirement directly to our Koppuravuru kitchen desk (saved in our backend CRM).
            </p>

            <form onSubmit={handleInquirySubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-espresso mb-1">Full Name *</label>
                  <input
                    required
                    value={inquiry.name}
                    onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })}
                    placeholder="e.g. Padma Rao"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm focus:outline-none focus:ring-2 focus:ring-turmeric"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-espresso mb-1">Phone / WhatsApp *</label>
                  <input
                    required
                    value={inquiry.phone}
                    onChange={(e) => setInquiry({ ...inquiry, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm focus:outline-none focus:ring-2 focus:ring-turmeric"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-espresso mb-1">Occasion</label>
                  <select
                    value={inquiry.occasion}
                    onChange={(e) => setInquiry({ ...inquiry, occasion: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm focus:outline-none focus:ring-2 focus:ring-turmeric"
                  >
                    <option>Wedding / Function Gifting</option>
                    <option>Festival Family Hamper</option>
                    <option>Corporate Gifting</option>
                    <option>International / NRI Packing</option>
                    <option>General Question</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-espresso mb-1">Estimated Quantity</label>
                  <input
                    value={inquiry.estimatedQty}
                    onChange={(e) => setInquiry({ ...inquiry, estimatedQty: e.target.value })}
                    placeholder="e.g. 25 jars / 10 kg"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm focus:outline-none focus:ring-2 focus:ring-turmeric"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-espresso mb-1">Message / Items Required *</label>
                <textarea
                  required
                  rows={3}
                  value={inquiry.message}
                  onChange={(e) => setInquiry({ ...inquiry, message: e.target.value })}
                  placeholder="Tell us which pickles/snacks you need and your target date..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm focus:outline-none focus:ring-2 focus:ring-turmeric"
                />
              </div>
              <button
                type="submit"
                disabled={submittingInquiry}
                className="w-full py-3 rounded-full bg-chilli hover:bg-chilli-light disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Send className="w-4 h-4" />
                {submittingInquiry ? 'Sending Inquiry...' : 'Submit Bulk Quote Request'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
