import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer, MessageCircle, ShoppingBag, Plus } from 'lucide-react';
import { StoreAPI } from '../api/client';
import { useCart } from '../context/CartContext';
import { useSEO } from '../hooks/useSEO';
import { rupee } from '../utils/format';

export default function PriceListPage() {
  useSEO({
    title: 'Menu & Rate Card (250g / 500g / 1kg) | Sri Ganesh Home Foods',
    description:
      'Complete Telugu & English price list for Sri Ganesh Home Foods homemade Andhra veg pickles, non-veg pickles, traditional snacks & spice podis from Koppuravuru.',
    path: '/price-list',
  });

  const { addItem } = useCart();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([StoreAPI.getCategories(), StoreAPI.getProducts()])
      .then(([cRes, pRes]) => {
        setCategories(cRes.categories || []);
        setProducts(pRes.products || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const buildShareMenuUrl = () => {
    const lines = [
      '🌶️ *Sri Ganesh Home Foods — Menu & Price List*',
      'శ్రీ గణేష్ హోమ్ ఫుడ్స్ (Koppuravuru, Andhra Pradesh)',
      '100% Homemade · Cold-Pressed Oils · Zero Preservatives',
      '',
    ];
    for (const cat of categories) {
      lines.push(`*${cat.name} (${cat.teluguName})*`);
      products
        .filter((p) => p.category === cat.slug)
        .forEach((p) => {
          const p250 = p.variants?.[0]?.price || 0;
          const p500 = p.variants?.[1]?.price || 0;
          const p1k = p.variants?.[2]?.price || 0;
          lines.push(`• ${p.name}: ₹${p250} (250g) | ₹${p500} (500g) | ₹${p1k} (1kg)`);
        });
      lines.push('');
    }
    lines.push('🚚 Free Shipping ₹999+ · Order Online: https://www.sriganeshhomefoods.in/price-list');
    lines.push('📞 WhatsApp: +91 99487 24440');
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 lg:py-14 space-y-8">
      {/* Header */}
      <div className="bg-espresso text-cream rounded-3xl p-7 sm:p-9 shadow-warm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-turmeric">
            Koppuravuru Kitchen · Official Menu
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-white">
            Sri Ganesh Menu &amp; Rate Card
          </h1>
          <p className="font-telugu text-turmeric-soft text-base">
            శ్రీ గణేష్ హోమ్ ఫుడ్స్ · అమ్మ చేతి రుచి — 250g / 500g / 1kg ధరల పట్టిక
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0 print:hidden">
          <a
            href={buildShareMenuUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1fa855] hover:bg-[#19934a] text-white text-xs sm:text-sm font-bold shadow"
          >
            <MessageCircle className="w-4 h-4" /> Share Menu on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-turmeric hover:bg-amber-400 text-espresso text-xs sm:text-sm font-bold shadow"
          >
            <Printer className="w-4 h-4" /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Category Rate Tables */}
      {loading ? (
        <div className="h-72 rounded-3xl bg-white animate-pulse" />
      ) : (
        <div className="space-y-8">
          {categories.map((cat) => {
            const catItems = products.filter((p) => p.category === cat.slug);
            return (
              <section
                key={cat.slug}
                className="bg-white rounded-3xl overflow-hidden shadow-card border border-chilli/15"
              >
                <div className="px-6 py-4 bg-cream border-b border-cream-deep flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-espresso">
                      {cat.name}{' '}
                      <span className="font-telugu text-base text-chilli-light font-normal ml-1">
                        {cat.teluguName}
                      </span>
                    </h2>
                  </div>
                  <span className="text-xs font-bold text-cocoa">{catItems.length} items</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-espresso/5 text-left text-xs uppercase tracking-wider text-cocoa">
                        <th className="py-3 px-5">Delicacy</th>
                        <th className="py-3 px-3 text-right">250 g</th>
                        <th className="py-3 px-3 text-right">500 g</th>
                        <th className="py-3 px-3 text-right">1 kg</th>
                        <th className="py-3 px-5 text-right print:hidden">Quick Add</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-deep">
                      {catItems.map((p) => (
                        <tr key={p.slug} className="hover:bg-cream/40 transition-colors">
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                  p.isNonVeg ? 'bg-red-600' : 'bg-emerald-600'
                                }`}
                                title={p.isNonVeg ? 'Non-Veg' : 'Pure Veg'}
                              />
                              <div>
                                <Link
                                  to={`/product/${p.slug}`}
                                  className="font-display font-bold text-espresso hover:text-chilli"
                                >
                                  {p.name}
                                </Link>
                                {p.teluguName && (
                                  <span className="font-telugu text-xs text-chilli-light ml-2">
                                    {p.teluguName}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-right font-semibold text-espresso">
                            {rupee(p.variants?.[0]?.price)}
                          </td>
                          <td className="py-3.5 px-3 text-right font-semibold text-espresso">
                            {rupee(p.variants?.[1]?.price)}
                          </td>
                          <td className="py-3.5 px-3 text-right font-bold text-chilli">
                            {rupee(p.variants?.[2]?.price)}
                          </td>
                          <td className="py-3.5 px-5 text-right print:hidden">
                            <button
                              type="button"
                              onClick={() => addItem(p, 0, 1)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-chilli hover:bg-chilli-light text-white text-xs font-bold"
                            >
                              <Plus className="w-3.5 h-3.5" /> 250g
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}

      <div className="text-center text-xs text-cocoa pt-2 flex flex-wrap justify-center items-center gap-3 print:hidden">
        <span>Free Pan-India Courier on orders ₹999+ · Delivery in 3–5 days</span>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-espresso text-white font-semibold"
        >
          <ShoppingBag className="w-3.5 h-3.5 text-turmeric" /> Open Full Store
        </Link>
      </div>
    </div>
  );
}
