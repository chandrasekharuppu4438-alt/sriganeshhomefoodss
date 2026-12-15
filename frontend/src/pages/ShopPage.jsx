import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { StoreAPI } from '../api/client';
import ProductCard from '../components/ProductCard';
import { useSEO } from '../hooks/useSEO';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [diet, setDiet] = useState(searchParams.get('diet') || 'all');
  const [spiceLevel, setSpiceLevel] = useState('all');
  const [sort, setSort] = useState('featured');
  const [search, setSearch] = useState(searchParams.get('search') || '');

  const categoryTitles = {
    'veg-pickles': 'Veg Andhra Pickles Online (Avakaya, Gongura, Tomato, Ginger)',
    'nonveg-pickles': 'Non-Veg Andhra Pickles Online (Chicken, Mutton, Prawns, Fish)',
    snacks: 'Traditional Andhra Snacks Online (Murukulu, Chekkalu, Boondi)',
    podis: 'Homemade Andhra Podis & Vadiyalu Online (Kandi, Karam, Nuvvula Podi)',
  };
  useSEO({
    title: categoryTitles[category]
      ? `${categoryTitles[category]} | Sri Ganesh Home Foods`
      : 'Shop Homemade Andhra Pickles, Snacks & Podis Online | Sri Ganesh Home Foods',
    description:
      'Browse all 19+ authentic Koppuravuru homemade Andhra veg & non-veg pickles, tea-time snacks, and spice podis. Fresh small batches, cold-pressed oil, Pan-India shipping.',
    path: category !== 'all' ? `/shop?category=${category}` : '/shop',
  });

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    StoreAPI.getCategories().then((r) => setCategories(r.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { sort };
    if (category !== 'all') params.category = category;
    if (diet !== 'all') params.diet = diet;
    if (spiceLevel !== 'all') params.spiceLevel = spiceLevel;
    if (search.trim()) params.search = search.trim();

    StoreAPI.getProducts(params)
      .then((res) => setProducts(res.products || []))
      .finally(() => setLoading(false));
  }, [category, diet, spiceLevel, sort, search]);

  const resetFilters = () => {
    setCategory('all');
    setDiet('all');
    setSpiceLevel('all');
    setSort('featured');
    setSearch('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light mb-1">
          Fresh From Koppuravuru
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-black text-espresso">
          Shop Andhra Delicacies
        </h1>
        <p className="text-sm sm:text-base text-cocoa mt-2 max-w-2xl">
          Filter by category, dietary preference, or spice intensity. All prices dynamically synced from our backend inventory API.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-card border border-chilli/10 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-cocoa absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search avakaya, mutton, kandi podi, murukulu..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/60 border border-chilli/15 text-sm focus:outline-none focus:ring-2 focus:ring-turmeric"
            />
          </div>

          {/* Diet */}
          <div className="md:col-span-2">
            <select
              value={diet}
              onChange={(e) => setDiet(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-cream/60 border border-chilli/15 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-turmeric"
            >
              <option value="all">All Diets</option>
              <option value="veg">🟢 Pure Veg</option>
              <option value="nonveg">🔴 Non-Veg</option>
            </select>
          </div>

          {/* Spice */}
          <div className="md:col-span-2">
            <select
              value={spiceLevel}
              onChange={(e) => setSpiceLevel(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-cream/60 border border-chilli/15 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-turmeric"
            >
              <option value="all">Any Spice</option>
              <option value="Mild">Mild</option>
              <option value="Medium">Medium</option>
              <option value="Spicy">Spicy</option>
              <option value="Fiery">Fiery Andhra</option>
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-3">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-cream/60 border border-chilli/15 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-turmeric"
            >
              <option value="featured">Sort: Featured &amp; Bestsellers</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Customer Rated</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-cream-deep">
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-chilli mr-1" />
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                category === 'all'
                  ? 'bg-chilli text-white'
                  : 'bg-cream text-espresso hover:bg-cream-deep'
              }`}
            >
              All Menu
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCategory(c.slug)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  category === c.slug
                    ? 'bg-chilli text-white'
                    : 'bg-cream text-espresso hover:bg-cream-deep'
                }`}
              >
                {c.name} ({c.productCount})
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-cocoa">
            <span>
              Showing <strong className="text-espresso">{products.length}</strong> items
            </span>
            {(category !== 'all' || diet !== 'all' || spiceLevel !== 'all' || search) && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-chilli font-semibold hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-[420px] rounded-3xl bg-white/75 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-chilli/10">
          <p className="text-4xl mb-3">🌶️</p>
          <h3 className="font-display text-2xl font-bold text-espresso">No matching delicacies found</h3>
          <p className="text-sm text-cocoa mt-1">Try clearing your search or choosing another category.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-6 py-2.5 rounded-full bg-chilli text-white text-sm font-semibold"
          >
            Show All Items
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
