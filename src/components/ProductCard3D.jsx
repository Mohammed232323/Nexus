/**
 * ProductCard3D.jsx — NEXUS RIGS
 * Interactive 3D-tilting card with multi-layer inner-element parallax
 * (text, badges, spec pills, price, and buttons shift in 3D Z-space on hover),
 * mouse-tracking glare, "Exploded Spec View" modal trigger, and light/dark mode.
 */
import { useRef, useState, useCallback } from 'react';
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { Star, ShoppingCart, Layers, Zap, Eye } from 'lucide-react';

const BADGE_COLORS = {
  cyan:    { bg: 'rgba(0,240,255,0.15)',   border: 'rgba(0,240,255,0.4)',   text: '#00F0FF', lightText: '#0284C7' },
  crimson: { bg: 'rgba(255,0,85,0.15)',    border: 'rgba(255,0,85,0.4)',    text: '#FF0055', lightText: '#E11D48' },
  purple:  { bg: 'rgba(191,0,255,0.15)',   border: 'rgba(191,0,255,0.4)',   text: '#BF00FF', lightText: '#9333EA' },
};

const FALLBACK_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#121216"/><circle cx="400" cy="250" r="90" fill="none" stroke="#00F0FF" stroke-width="3" opacity="0.5"/><text x="400" y="258" text-anchor="middle" fill="#00F0FF" font-family="monospace" font-size="20">NEXUS RIGS</text></svg>'
  );

export default function ProductCard3D({ product, onAddToCart, onInspect, theme = 'dark' }) {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [added, setAdded] = useState(false);
  const isLight = theme === 'light';

  // Raw mouse position on card (0–1)
  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);

  // Spring physics for smooth tilt & inner parallax
  const springCfg = { stiffness: 220, damping: 22 };
  const spX = useSpring(rawX, springCfg);
  const spY = useSpring(rawY, springCfg);

  // Card tilt rotation
  const rotateY = useTransform(spX, [0, 1], [-12, 12]);
  const rotateX = useTransform(spY, [0, 1], [10, -10]);

  // Multi-depth inner parallax offsets (makes text & elements move like a real 3D card)
  const imgShiftX  = useTransform(spX, [0, 1], [6, -6]);
  const imgShiftY  = useTransform(spY, [0, 1], [5, -5]);
  const textShiftX = useTransform(spX, [0, 1], [-8, 8]);
  const textShiftY = useTransform(spY, [0, 1], [-6, 6]);
  const popShiftX  = useTransform(spX, [0, 1], [-14, 14]);
  const popShiftY  = useTransform(spY, [0, 1], [-10, 10]);

  // Glare radial gradient position
  const glareX = useTransform(spX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(spY, [0, 1], ['0%', '100%']);

  // Image pop scale
  const imgScale = useTransform(spY, [0, 0.5, 1], [1.04, 1.07, 1.04]);

  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    rawX.set((e.clientX - left) / width);
    rawY.set((e.clientY - top) / height);
  }, [rawX, rawY]);

  const handleMouseLeave = useCallback(() => {
    rawX.set(0.5);
    rawY.set(0.5);
    setHovered(false);
  }, [rawX, rawY]);

  const handleAddToCart = (e) => {
    e.stopPropagation();
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const badgeStyle = BADGE_COLORS[product.badgeColor] || BADGE_COLORS.cyan;
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  return (
    <div
      ref={cardRef}
      className="relative"
      style={{ perspective: '900px' }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        className="relative rounded-2xl overflow-visible cursor-pointer group"
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          boxShadow: hovered
            ? isLight
              ? `0 25px 55px rgba(15,23,42,0.18), 0 0 30px ${badgeStyle.bg}`
              : `0 30px 70px rgba(0,0,0,0.6), 0 0 40px ${badgeStyle.bg}`
            : isLight
              ? '0 10px 30px rgba(15,23,42,0.08)'
              : '0 10px 40px rgba(0,0,0,0.5)',
          transition: 'box-shadow 0.4s ease',
        }}
        whileHover={{ scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        {/* Card base (preserve-3d kept intact; image clipping isolated to image wrapper) */}
        <div
          className="rounded-2xl border"
          style={{
            transformStyle: 'preserve-3d',
            background: isLight
              ? 'linear-gradient(145deg, #FFFFFF, #F1F5F9)'
              : 'linear-gradient(145deg, #1A1A22, #121216)',
            borderColor: hovered
              ? badgeStyle.border
              : isLight ? 'rgba(15,23,42,0.1)' : 'rgba(255,255,255,0.08)',
            transition: 'border-color 0.3s ease, background 0.3s ease',
          }}
        >
          {/* Product Image with 3D parallax + Z-pop */}
          <div
            className="relative h-52 rounded-t-2xl"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div
              className="absolute inset-0 overflow-hidden rounded-t-2xl"
              style={{ background: isLight ? '#E2E8F0' : '#0D0D10' }}
            >
              <motion.img
                src={product.image}
                alt={product.name}
                onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
                className="w-full h-full object-cover"
                style={{
                  scale: hovered ? imgScale : 1,
                  x: imgShiftX,
                  y: imgShiftY,
                }}
                loading="lazy"
              />

              {/* Dynamic specular glare */}
              <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.14) 0%, transparent 55%)`,
                  opacity: hovered ? 1 : 0,
                  transition: 'opacity 0.3s',
                }}
              />

              {/* Gradient overlay */}
              <div
                className="absolute inset-0"
                style={{
                  background: isLight
                    ? 'linear-gradient(to top, rgba(255,255,255,0.85) 0%, transparent 45%)'
                    : 'linear-gradient(to top, #121216 0%, transparent 55%)',
                }}
              />
            </div>

            {/* Floating Badge (3D Z-layer) */}
            {product.badge && (
              <motion.div
                className="absolute top-3 left-3 px-2 py-0.5 rounded-md text-[10px] font-display font-bold tracking-widest pointer-events-none"
                style={{
                  x: popShiftX,
                  y: popShiftY,
                  translateZ: hovered ? 38 : 0,
                  background: badgeStyle.bg,
                  border: `1px solid ${badgeStyle.border}`,
                  color: isLight ? badgeStyle.lightText : badgeStyle.text,
                  backdropFilter: 'blur(8px)',
                }}
              >
                {product.badge}
              </motion.div>
            )}

            {/* Floating Discount (3D Z-layer) */}
            {discount > 0 && (
              <motion.div
                className="absolute top-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#FF0055]/20 border border-[#FF0055]/40 text-[#FF0055] pointer-events-none"
                style={{
                  x: popShiftX,
                  y: popShiftY,
                  translateZ: hovered ? 38 : 0,
                  backdropFilter: 'blur(8px)',
                }}
              >
                -{discount}%
              </motion.div>
            )}

            {/* Quick inspect button */}
            <AnimatePresence>
              {hovered && (
                <motion.button
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  style={{ x: popShiftX, y: popShiftY, translateZ: 42 }}
                  onClick={(e) => { e.stopPropagation(); onInspect(product); }}
                  className={`absolute bottom-3 right-3 flex items-center gap-1 px-2.5 py-1.5 rounded-lg glass border text-xs font-medium transition-colors ${
                    isLight
                      ? 'border-slate-300 text-slate-800 hover:text-black'
                      : 'border-white/10 text-zinc-300 hover:text-white'
                  }`}
                >
                  <Eye className="w-3 h-3" />Quick View
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Card Body — each inner group shifts in 3D space */}
          <div className="p-4 space-y-3" style={{ transformStyle: 'preserve-3d' }}>
            {/* Category + Name */}
            <motion.div
              style={{
                x: textShiftX,
                y: textShiftY,
                translateZ: hovered ? 26 : 0,
                transformStyle: 'preserve-3d',
              }}
              className="space-y-1"
            >
              <p className={`text-xs font-mono uppercase tracking-widest ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>
                {product.category}
              </p>
              <h3 className={`font-display font-bold text-base leading-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {product.name}
              </h3>
            </motion.div>

            {/* Rating */}
            <motion.div
              style={{
                x: textShiftX,
                y: textShiftY,
                translateZ: hovered ? 22 : 0,
              }}
              className="flex items-center gap-1.5"
            >
              <div className="flex items-center gap-0.5">
                {[1,2,3,4,5].map(i => (
                  <Star
                    key={i}
                    className="w-3 h-3"
                    fill={i <= Math.round(product.rating) ? (isLight ? '#0284C7' : '#00F0FF') : 'none'}
                    stroke={i <= Math.round(product.rating) ? (isLight ? '#0284C7' : '#00F0FF') : (isLight ? '#CBD5E1' : '#3f3f46')}
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <span className={`text-xs font-mono ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>
                {product.rating} ({product.reviewCount.toLocaleString()})
              </span>
            </motion.div>

            {/* Spec Pills (higher Z-layer) */}
            <motion.div
              style={{
                x: popShiftX,
                y: popShiftY,
                translateZ: hovered ? 34 : 0,
              }}
              className="flex flex-wrap gap-1.5"
            >
              {product.specPills?.slice(0, 3).map(pill => (
                <span key={pill} className="spec-pill">{pill}</span>
              ))}
            </motion.div>

            {/* Price row */}
            <motion.div
              style={{
                x: textShiftX,
                y: textShiftY,
                translateZ: hovered ? 28 : 0,
              }}
              className="flex items-end justify-between pt-1"
            >
              <div>
                <div className="flex items-baseline gap-2">
                  <span className={`font-display font-black text-xl ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    ${product.price.toLocaleString()}
                  </span>
                  {product.originalPrice && (
                    <span className={`text-sm line-through font-mono ${isLight ? 'text-slate-400' : 'text-zinc-600'}`}>
                      ${product.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>
                {product.inStock ? (
                  <span className={`text-xs font-mono ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`}>✓ In Stock</span>
                ) : (
                  <span className="text-xs text-[#FF0055] font-mono">✗ Out of Stock</span>
                )}
              </div>

              {/* Wattage micro-indicator */}
              {product.wattage > 0 && (
                <div className={`flex items-center gap-1 ${isLight ? 'text-slate-500' : 'text-zinc-600'}`}>
                  <Zap className="w-3 h-3" />
                  <span className="text-xs font-mono">{product.wattage}W</span>
                </div>
              )}
            </motion.div>

            {/* Action Buttons (foreground Z-layer) */}
            <motion.div
              style={{
                x: popShiftX,
                y: popShiftY,
                translateZ: hovered ? 36 : 0,
              }}
              className="flex gap-2 pt-1"
            >
              {/* Exploded View */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => onInspect(product)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                  isLight
                    ? 'border-slate-300 text-slate-700 hover:border-sky-500 hover:text-sky-600 hover:bg-sky-50'
                    : 'border-white/10 text-zinc-300 hover:border-[#00F0FF]/40 hover:text-[#00F0FF] hover:bg-[#00F0FF]/05'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Spec View
              </motion.button>

              {/* Add to Cart */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: added
                    ? 'linear-gradient(135deg, #00C853, #00E676)'
                    : 'linear-gradient(135deg, #00F0FF, #BF00FF)',
                  color: '#09090B',
                  boxShadow: added ? '0 0 20px rgba(0,200,83,0.4)' : '0 0 20px rgba(0,240,255,0.2)',
                  transition: 'all 0.3s ease',
                }}
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                {added ? 'Added!' : 'Add to Cart'}
              </motion.button>
            </motion.div>
          </div>
        </div>

        {/* 3D depth shadow plane (behind card) */}
        <div
          className="absolute inset-x-4 bottom-0 h-8 rounded-b-2xl pointer-events-none"
          style={{
            background: 'transparent',
            boxShadow: hovered ? `0 20px 60px ${badgeStyle.bg}` : 'none',
            translateZ: -10,
            transformStyle: 'preserve-3d',
            transition: 'box-shadow 0.4s ease',
          }}
        />
      </motion.div>
    </div>
  );
}
