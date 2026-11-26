/**
 * ProductGrid.jsx — NEXUS RIGS
 * Animated masonry-style product grid with category filtering and sort.
 */
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, ChevronDown, Zap } from 'lucide-react';
import ProductCard3D from './ProductCard3D';
import { allProducts } from '../data/mockData';

const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: Low → High' },
  { id: 'price-desc', label: 'Price: High → Low' },
  { id: 'rating', label: 'Top Rated' },
];

export default function ProductGrid({ activeCategory, onAddToCart, onInspect, theme = 'dark' }) {
  const [sort, setSort] = useState('featured');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const isLight = theme === 'light';

  const filtered = useMemo(() => {
    let items = activeCategory === 'all'
      ? allProducts
      : allProducts.filter(p => p.category === activeCategory);

    if (sort === 'price-asc')  items = [...items].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') items = [...items].sort((a, b) => b.price - a.price);
    if (sort === 'rating')     items = [...items].sort((a, b) => b.rating - a.rating);

    return items;
  }, [activeCategory, sort]);

  const activeSortLabel = SORT_OPTIONS.find(o => o.id === sort)?.label;

  return (
    <section id="products" className="py-16 px-4 max-w-[1440px] mx-auto">

      {/* Section header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <motion.p
            key={activeCategory}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-2"
          >
            {activeCategory === 'all' ? 'All Hardware' : activeCategory}
          </motion.p>
          <h2 className={`font-display font-black text-3xl md:text-4xl ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {activeCategory === 'all' ? (
              <>SHOP <span className="gradient-text-cyan">ALL GEAR</span></>
            ) : (
              <span className="gradient-text-cyan">{activeCategory.toUpperCase()}</span>
            )}
          </h2>
          <p className={`text-sm mt-1 font-mono ${isLight ? 'text-slate-600' : 'text-zinc-500'}`}>
            {filtered.length} product{filtered.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {/* Sort control */}
        <div className="relative">
          <button
            onClick={() => setShowSortMenu(v => !v)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium glass border transition-all ${
              isLight ? 'text-slate-700 border-slate-300 hover:border-slate-400' : 'text-zinc-300 border-white/[0.08] hover:border-white/15'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            {activeSortLabel}
            <ChevronDown className={`w-4 h-4 transition-transform ${showSortMenu ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence>
            {showSortMenu && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="absolute right-0 top-full mt-2 w-48 glass rounded-xl border border-white/10 overflow-hidden z-30 shadow-2xl"
              >
                {SORT_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => { setSort(opt.id); setShowSortMenu(false); }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-all
                      ${sort === opt.id ? 'text-[#00F0FF] bg-[#00F0FF]/10' : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Product grid */}
      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((product, i) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.35, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
            >
              <ProductCard3D
                product={product}
                onAddToCart={onAddToCart}
                onInspect={onInspect}
                theme={theme}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-24 gap-4"
        >
          <Zap className="w-12 h-12 text-zinc-700" />
          <p className="text-zinc-500 font-mono">No products in this category yet.</p>
        </motion.div>
      )}
    </section>
  );
}
