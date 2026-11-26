/**
 * Navbar.jsx — NEXUS RIGS
 * Sticky glassmorphic nav with live search, category filters, cart badge,
 * and PC Builder toggle.
 */
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Search, ShoppingCart, Menu, X,
  Laptop, Monitor, Cpu, Wind, HardDrive, Box, LayoutGrid,
  Wrench, Sun, Moon,
} from 'lucide-react';
import { allProducts, categories } from '../data/mockData';

const ICON_MAP = {
  LayoutGrid, Laptop, Monitor, Cpu, Wind, HardDrive, Box,
  CircuitBoard: Cpu, MemoryStick: HardDrive, Microchip: Cpu,
};

export default function Navbar({
  cartItems,
  onCartOpen,
  activeCategory,
  setActiveCategory,
  onBuilderToggle,
  builderActive,
  theme = 'dark',
  onToggleTheme,
}) {
  const isLight = theme === 'light';
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef(null);

  // Live search results
  const searchResults = searchQuery.trim().length > 1
    ? allProducts
        .filter(p =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
    : [];

  // Close search on outside click
  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/[0.06]"
    >
      {/* ── Top bar ── */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 h-16 flex items-center gap-4">

        {/* Logo */}
        <a href="#" className="flex items-center gap-2 shrink-0 group">
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 bg-[#00F0FF] rounded rotate-45 group-hover:rotate-[225deg] transition-transform duration-500 opacity-80" />
            <Zap className="absolute inset-0 m-auto w-4 h-4 text-obsidian font-bold" strokeWidth={3} />
          </div>
          <span className="font-display font-black text-lg tracking-widest hidden sm:block">
            <span className={isLight ? 'text-slate-900' : 'text-white'}>NEXUS</span>
            <span className={isLight ? 'text-sky-600' : 'text-[#00F0FF]'}> RIGS</span>
          </span>
        </a>

        {/* Category filters (desktop) */}
        <div className="hidden lg:flex items-center gap-1 ml-4 overflow-x-auto scrollbar-hide">
          {categories.slice(0, 7).map(cat => {
            const Icon = ICON_MAP[cat.icon] || Cpu;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap
                  ${activeCategory === cat.id
                    ? isLight
                      ? 'bg-sky-500/15 text-sky-700 border border-sky-500/40'
                      : 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/40'
                    : isLight
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-900/5'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1" />

        {/* Light / Dark Mode Toggle */}
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={onToggleTheme}
          title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          aria-label={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          className={`p-2 rounded-lg transition-all border ${
            isLight
              ? 'text-slate-700 border-slate-300 bg-white/70 hover:bg-slate-100'
              : 'text-zinc-300 border-white/10 bg-white/5 hover:text-[#00F0FF] hover:border-[#00F0FF]/40'
          }`}
        >
          {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </motion.button>

        {/* Search */}
        <div ref={searchRef} className="relative">
          <button
            onClick={() => setSearchOpen(v => !v)}
            className="p-2 rounded-lg text-zinc-400 hover:text-[#00F0FF] hover:bg-[#00F0FF]/10 transition-all"
          >
            <Search className="w-5 h-5" />
          </button>
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -8 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 top-full mt-2 w-80 glass rounded-xl overflow-hidden border border-white/10 shadow-2xl"
              >
                <div className="flex items-center gap-2 p-3 border-b border-white/[0.06]">
                  <Search className="w-4 h-4 text-zinc-500 shrink-0" />
                  <input
                    autoFocus
                    type="text"
                    placeholder="Search products, specs..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="flex-1 bg-transparent text-sm text-zinc-200 placeholder-zinc-600 outline-none font-mono"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')}>
                      <X className="w-4 h-4 text-zinc-600 hover:text-zinc-300" />
                    </button>
                  )}
                </div>
                {searchResults.length > 0 ? (
                  <ul className="max-h-64 overflow-y-auto">
                    {searchResults.map(p => (
                      <li key={p.id}>
                        <button
                          className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/5 transition-colors text-left"
                          onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                        >
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-10 h-10 object-cover rounded-md"
                          />
                          <div className="min-w-0">
                            <p className="text-sm text-zinc-200 font-medium truncate">{p.name}</p>
                            <p className="text-xs text-zinc-500">{p.category} · <span className="text-[#00F0FF]">\${p.price.toLocaleString()}</span></p>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : searchQuery.trim().length > 1 ? (
                  <p className="p-4 text-sm text-zinc-600 text-center">No results for &ldquo;{searchQuery}&rdquo;</p>
                ) : (
                  <p className="p-4 text-xs text-zinc-600 text-center font-mono">Type to search hardware…</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* PC Builder toggle */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onBuilderToggle}
          className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all border
            ${builderActive
              ? 'bg-[#FF0055]/20 border-[#FF0055]/50 text-[#FF0055]'
              : 'bg-[#00F0FF]/10 border-[#00F0FF]/30 text-[#00F0FF] hover:bg-[#00F0FF]/20'
            }`}
        >
          <Wrench className="w-4 h-4" />
          <span className="font-display tracking-wide">PC Builder</span>
          {builderActive && <span className="w-2 h-2 rounded-full bg-[#FF0055] animate-pulse" />}
        </motion.button>

        {/* Cart */}
        <button
          onClick={onCartOpen}
          className="relative p-2 rounded-lg text-zinc-400 hover:text-[#00F0FF] hover:bg-[#00F0FF]/10 transition-all"
        >
          <ShoppingCart className="w-5 h-5" />
          <AnimatePresence>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center rounded-full bg-[#FF0055] text-white text-[10px] font-bold"
              >
                {cartCount}
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* Mobile menu toggle */}
        <button
          className="lg:hidden p-2 rounded-lg text-zinc-400 hover:text-zinc-200"
          onClick={() => setMobileMenuOpen(v => !v)}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* ── Mobile Category Menu ── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden overflow-hidden border-t border-white/[0.06]"
          >
            <div className="px-4 py-3 flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => { setActiveCategory(cat.id); setMobileMenuOpen(false); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                    ${activeCategory === cat.id
                      ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/40'
                      : 'bg-white/5 text-zinc-400'
                    }`}
                >
                  {cat.label}
                </button>
              ))}
              <button
                onClick={() => { onBuilderToggle(); setMobileMenuOpen(false); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/30"
              >
                <Wrench className="w-3.5 h-3.5" />PC Builder
              </button>
              <button
                onClick={() => { onToggleTheme?.(); setMobileMenuOpen(false); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                  isLight ? 'border-slate-300 text-slate-700 bg-white/70' : 'border-white/10 text-zinc-300 bg-white/5'
                }`}
              >
                {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                {isLight ? 'Dark' : 'Light'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
