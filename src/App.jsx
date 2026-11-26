/**
 * App.jsx — NEXUS RIGS
 * Root orchestrator: wires Navbar, Hero, ProductGrid, PCBuilder,
 * CartDrawer, and LayerInspectModal with shared state.
 */
import { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar          from './components/Navbar';
import HeroParallax3D  from './components/HeroParallax3D';
import ProductGrid     from './components/ProductGrid';
import PCBuilder       from './components/PCBuilder';
import CartDrawer      from './components/CartDrawer';
import LayerInspectModal from './components/LayerInspectModal';

export default function App() {
  // ── State ───────────────────────────────────────────────────
  const [cartItems,       setCartItems]       = useState([]);
  const [cartOpen,        setCartOpen]        = useState(false);
  const [builderActive,   setBuilderActive]   = useState(false);
  const [activeCategory,  setActiveCategory]  = useState('all');
  const [inspectProduct,  setInspectProduct]  = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('nexus-theme') || 'dark');
  const isLight = theme === 'light';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('nexus-theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // ── Cart helpers ────────────────────────────────────────────
  const addToCart = useCallback((product) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
  }, []);

  const updateQty = useCallback((id, qty) => {
    if (qty <= 0) setCartItems(prev => prev.filter(i => i.id !== id));
    else setCartItems(prev => prev.map(i => i.id === id ? { ...i, qty } : i));
  }, []);

  const removeItem = useCallback((id) => {
    setCartItems(prev => prev.filter(i => i.id !== id));
  }, []);

  const addBuildToCart = useCallback((item) => {
    addToCart(item);
    setCartOpen(true);
  }, [addToCart]);

  // ── Scroll to products / builder ────────────────────────────
  const scrollToProducts = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };
  const scrollToBuilder = () => {
    setBuilderActive(true);
    setTimeout(() => {
      document.getElementById('pc-builder')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // ── Keyboard: close modal on Escape ─────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') {
        setInspectProduct(null);
        setCartOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className={`min-h-screen scanlines transition-colors duration-300 ${isLight ? 'bg-[#F4F6FA] text-slate-900' : 'bg-obsidian text-zinc-100'}`}>
      {/* Sticky Navbar */}
      <Navbar
        cartItems={cartItems}
        onCartOpen={() => setCartOpen(true)}
        activeCategory={activeCategory}
        setActiveCategory={(cat) => {
          setActiveCategory(cat);
          setBuilderActive(false);
          scrollToProducts();
        }}
        onBuilderToggle={() => {
          setBuilderActive(v => !v);
          if (!builderActive) scrollToBuilder();
        }}
        builderActive={builderActive}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Hero Section */}
      <HeroParallax3D
        onShopNow={scrollToProducts}
        onBuilderOpen={scrollToBuilder}
        theme={theme}
      />

      {/* Product Grid */}
      <AnimatePresence>
        {!builderActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <ProductGrid
              activeCategory={activeCategory}
              onAddToCart={(product) => { addToCart(product); }}
              onInspect={setInspectProduct}
              theme={theme}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* PC Builder */}
      <AnimatePresence>
        {builderActive && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
          >
            <PCBuilder onAddBuildToCart={addBuildToCart} theme={theme} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className={`border-t py-12 px-4 ${isLight ? 'border-slate-200 bg-white/60' : 'border-white/[0.06]'}`}>
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 bg-[#00F0FF] rounded rotate-45 flex items-center justify-center">
                  <span className="text-obsidian font-black text-xs -rotate-45">N</span>
                </div>
                <span className="font-display font-black text-base tracking-widest">
                  <span className={isLight ? 'text-slate-900' : 'text-white'}>NEXUS</span><span className={isLight ? 'text-sky-600' : 'text-[#00F0FF]'}> RIGS</span>
                </span>
              </div>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-zinc-600'}`}>
                Next-gen gaming hardware. Built for champions. Engineered for dominance.
              </p>
            </div>

            {[
              { title: 'Products', links: ['Gaming Laptops', 'Pre-built PCs', 'GPUs', 'CPUs', 'PC Builder'] },
              { title: 'Support',  links: ['Warranty', 'Returns', 'Shipping', 'Contact', 'Live Chat'] },
              { title: 'Company',  links: ['About', 'Blog', 'Careers', 'Press', 'Partners'] },
            ].map(col => (
              <div key={col.title}>
                <h4 className={`font-display font-bold text-xs tracking-widest mb-3 uppercase ${isLight ? 'text-slate-700' : 'text-zinc-400'}`}>{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map(l => (
                    <li key={l}>
                      <a href="#" className={`text-sm transition-colors ${isLight ? 'text-slate-600 hover:text-sky-600' : 'text-zinc-600 hover:text-[#00F0FF]'}`}>{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t ${isLight ? 'border-slate-200' : 'border-white/[0.06]'}`}>
            <p className={`text-xs font-mono ${isLight ? 'text-slate-500' : 'text-zinc-700'}`}>© 2026 NEXUS RIGS. All rights reserved.</p>
            <p className={`text-xs font-mono ${isLight ? 'text-slate-500' : 'text-zinc-700'}`}>Built with React + Framer Motion + Tailwind CSS</p>
          </div>
        </div>
      </footer>

      {/* Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onUpdateQty={updateQty}
        onRemove={removeItem}
        theme={theme}
      />

      {/* Layer Inspect Modal */}
      <AnimatePresence>
        {inspectProduct && (
          <LayerInspectModal
            product={inspectProduct}
            onClose={() => setInspectProduct(null)}
            onAddToCart={(p) => { addToCart(p); setInspectProduct(null); }}
            theme={theme}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
