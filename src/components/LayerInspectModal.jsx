/**
 * LayerInspectModal.jsx — NEXUS RIGS
 * "Exploded Spec View" modal — 3D CSS Z-layer card inspector
 * with toggle between Standard and Exploded views, rotation slider/drag.
 */
import { useState, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { X, Layers, Star, ShoppingCart, ChevronLeft, ChevronRight, Zap } from 'lucide-react';

// Layer definitions for the 3D exploded view
const LAYERS = [
  { id: 'chassis',  label: 'CHASSIS',         color: '#3f3f46', icon: '🖥️',  desc: 'Precision aluminum alloy shell with tempered glass panel' },
  { id: 'cooling',  label: 'COOLING LAYER',   color: '#00F0FF', icon: '🌊',  desc: '360mm AIO rad + triple-fan vapor chamber configuration' },
  { id: 'gpu',      label: 'GPU MODULE',       color: '#BF00FF', icon: '⚡',  desc: 'NVIDIA RTX 5090 24GB GDDR7 — flagship Blackwell GPU' },
  { id: 'mobo',     label: 'MAINBOARD',        color: '#FF8C00', icon: '🔌',  desc: 'Z890 E-ATX with PCIe 5.0 x16 and DDR5-7200 support' },
  { id: 'storage',  label: 'STORAGE ARRAY',   color: '#00C853', icon: '💾',  desc: '4TB PCIe 5.0 NVMe + 2TB SSD · 14,700 MB/s read' },
];

export default function LayerInspectModal({ product, onClose, onAddToCart, theme = 'dark' }) {
  const isLight = theme === 'light';
  const [exploded, setExploded] = useState(false);
  const [rotY, setRotY] = useState(-20);
  const [rotX, setRotX] = useState(10);
  const [added, setAdded] = useState(false);
  const dragRef = useRef(null);
  const dragStart = useRef(null);

  // Drag to rotate
  const onDragStart = (e) => {
    dragStart.current = { x: e.clientX || e.touches?.[0]?.clientX, rotY };
  };
  const onDragMove = (e) => {
    if (!dragStart.current) return;
    const clientX = e.clientX || e.touches?.[0]?.clientX;
    const delta = (clientX - dragStart.current.x) * 0.5;
    setRotY(dragStart.current.rotY + delta);
  };
  const onDragEnd = () => { dragStart.current = null; };

  const handleAddToCart = () => {
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  if (!product) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 30 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          onClick={e => e.stopPropagation()}
          className={`relative w-full max-w-4xl max-h-[90vh] rounded-2xl overflow-hidden border ${isLight ? 'border-slate-200 text-slate-900' : 'border-white/10'}`}
          style={{ background: isLight ? 'linear-gradient(145deg, #FFFFFF, #F1F5F9)' : 'linear-gradient(145deg, #1A1A22, #121216)' }}
        >
          {/* Header */}
          <div className={`flex items-center justify-between px-6 py-4 border-b ${isLight ? 'border-slate-200' : 'border-white/[0.08]'}`}>
            <div className="flex items-center gap-3">
              <Layers className={`w-5 h-5 ${isLight ? 'text-sky-600' : 'text-[#00F0FF]'}`} />
              <div>
                <h2 className={`font-display font-bold tracking-wider text-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>{product.name}</h2>
                <p className="text-xs text-zinc-500 font-mono">{product.category}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* View toggle */}
              <div className={`flex items-center rounded-lg overflow-hidden border ${isLight ? 'border-slate-300' : 'border-white/10'}`}>
                <button
                  onClick={() => setExploded(false)}
                  className={`px-3 py-1.5 text-xs font-semibold transition-all ${
                    !exploded
                      ? isLight ? 'bg-sky-500/15 text-sky-700' : 'bg-[#00F0FF]/20 text-[#00F0FF]'
                      : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  Standard
                </button>
                <button
                  onClick={() => setExploded(true)}
                  className={`px-3 py-1.5 text-xs font-semibold transition-all ${
                    exploded
                      ? isLight ? 'bg-sky-500/15 text-sky-700' : 'bg-[#00F0FF]/20 text-[#00F0FF]'
                      : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  Exploded Z-View
                </button>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-white/5 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex flex-col md:flex-row overflow-y-auto max-h-[calc(90vh-80px)]">

            {/* Left — 3D stage */}
            <div
              ref={dragRef}
              className="flex-1 min-h-[320px] flex flex-col items-center justify-center p-6 cursor-grab active:cursor-grabbing select-none"
              style={{ perspective: '1000px' }}
              onMouseDown={onDragStart}
              onMouseMove={onDragMove}
              onMouseUp={onDragEnd}
              onMouseLeave={onDragEnd}
              onTouchStart={onDragStart}
              onTouchMove={onDragMove}
              onTouchEnd={onDragEnd}
            >
              <p className="text-zinc-600 text-xs font-mono mb-4 text-center">
                {exploded ? '↔ Drag to rotate · Layers separated in Z-space' : '↔ Drag to rotate'}
              </p>

              {/* 3D scene */}
              <div
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `rotateY(${rotY}deg) rotateX(${rotX}deg)`,
                  width: '220px',
                  height: '260px',
                  position: 'relative',
                  transition: 'transform 0.05s linear',
                }}
              >
                {exploded ? (
                  // ── EXPLODED VIEW: stacked layers separated in Z ──
                  LAYERS.map((layer, i) => {
                    const zOff = (i - 2) * 55;
                    return (
                      <motion.div
                        key={layer.id}
                        initial={{ translateZ: 0, opacity: 0 }}
                        animate={{ translateZ: zOff, opacity: 1 }}
                        transition={{ delay: i * 0.08, type: 'spring', stiffness: 200, damping: 20 }}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          transformStyle: 'preserve-3d',
                        }}
                      >
                        <div
                          className="absolute inset-0 rounded-xl flex items-center justify-center border"
                          style={{
                            background: `linear-gradient(135deg, ${layer.color}22, ${layer.color}08)`,
                            borderColor: `${layer.color}60`,
                            boxShadow: `0 0 20px ${layer.color}30, inset 0 0 10px ${layer.color}10`,
                          }}
                        >
                          <div className="text-center px-3">
                            <div className="text-3xl mb-1">{layer.icon}</div>
                            <p className="font-display font-bold text-[10px] tracking-widest" style={{ color: layer.color }}>{layer.label}</p>
                          </div>
                        </div>
                        {/* Z-axis connector line */}
                        {i < LAYERS.length - 1 && (
                          <div
                            className="absolute left-1/2 bottom-0 w-px opacity-20"
                            style={{ height: '55px', background: `linear-gradient(to bottom, ${layer.color}, transparent)`, transform: 'translateX(-50%) translateZ(0)' }}
                          />
                        )}
                      </motion.div>
                    );
                  })
                ) : (
                  // ── STANDARD VIEW ──
                  <motion.div
                    animate={{ rotateY: [0, 0] }}
                    className="absolute inset-0 rounded-2xl overflow-hidden border border-white/10"
                    style={{ background: 'linear-gradient(145deg, #1A1A22, #0D0D10)' }}
                  >
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121216]/80 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <p className="font-display font-bold text-white text-xs">{product.name}</p>
                    </div>
                    {/* Specular glare */}
                    <div className="absolute inset-0 pointer-events-none"
                         style={{ background: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.08) 0%, transparent 50%)' }} />
                  </motion.div>
                )}
              </div>

              {/* Rotation slider */}
              <div className="mt-6 flex items-center gap-3 w-full max-w-xs">
                <ChevronLeft className="w-4 h-4 text-zinc-600" />
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={rotY}
                  onChange={e => setRotY(Number(e.target.value))}
                  className="neon-slider flex-1"
                />
                <ChevronRight className="w-4 h-4 text-zinc-600" />
              </div>
            </div>

            {/* Right — Specs panel */}
            <div className={`w-full md:w-80 border-t md:border-t-0 md:border-l p-6 flex flex-col gap-4 ${isLight ? 'border-slate-200' : 'border-white/[0.08]'}`}>
              {/* Rating */}
              <div className="flex items-center gap-2">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className="w-4 h-4"
                    fill={i <= Math.round(product.rating) ? (isLight ? '#0284C7' : '#00F0FF') : 'none'}
                    stroke={i <= Math.round(product.rating) ? (isLight ? '#0284C7' : '#00F0FF') : (isLight ? '#CBD5E1' : '#3f3f46')}
                    strokeWidth={1.5}
                  />
                ))}
                <span className={`text-sm font-mono ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>{product.rating} · {product.reviewCount?.toLocaleString()} reviews</span>
              </div>

              {/* Spec grid */}
              <div className="space-y-2">
                <h3 className={`text-xs font-mono uppercase tracking-widest mb-3 ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>Full Specifications</h3>
                {Object.entries(product.specs || {}).map(([key, val]) => (
                  <div key={key} className={`flex justify-between gap-2 py-1.5 border-b ${isLight ? 'border-slate-200' : 'border-white/[0.05]'}`}>
                    <span className={`text-xs font-mono capitalize shrink-0 ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                    <span className={`text-xs font-mono text-right ${isLight ? 'text-slate-900 font-medium' : 'text-zinc-200'}`}>{val}</span>
                  </div>
                ))}
              </div>

              {/* Layer legend (exploded mode) */}
              {exploded && (
                <div className="space-y-2">
                  <h3 className={`text-xs font-mono uppercase tracking-widest ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>Layer Index</h3>
                  {LAYERS.map(layer => (
                    <div key={layer.id} className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-sm shrink-0" style={{ background: layer.color }} />
                      <div>
                        <p className="text-[10px] font-display font-bold tracking-wider" style={{ color: layer.color }}>{layer.label}</p>
                        <p className={`text-[10px] ${isLight ? 'text-slate-600' : 'text-zinc-600'}`}>{layer.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Price + CTA */}
              <div className="mt-auto space-y-3 pt-4">
                <div className="flex items-baseline gap-2">
                  <span className={`font-display font-black text-2xl ${isLight ? 'text-slate-900' : 'text-white'}`}>${product.price?.toLocaleString()}</span>
                  {product.originalPrice && (
                    <span className={`line-through font-mono text-sm ${isLight ? 'text-slate-400' : 'text-zinc-600'}`}>${product.originalPrice?.toLocaleString()}</span>
                  )}
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddToCart}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-display font-bold tracking-widest text-sm transition-all"
                  style={{
                    background: added ? 'linear-gradient(135deg, #00C853, #00E676)' : 'linear-gradient(135deg, #00F0FF, #BF00FF)',
                    color: '#09090B',
                    boxShadow: '0 0 25px rgba(0,240,255,0.2)',
                  }}
                >
                  <ShoppingCart className="w-4 h-4" />
                  {added ? 'Added to Cart!' : 'Add to Cart'}
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
