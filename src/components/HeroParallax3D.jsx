/**
 * HeroParallax3D.jsx — NEXUS RIGS
 * Multi-layered 3D parallax hero with mouse-tracking depth,
 * floating spec badges, RGB lighting switcher, and animated grid.
 */
import { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { Zap, ChevronDown, ArrowRight, Monitor } from 'lucide-react';

// RGB lighting presets
const RGB_PRESETS = [
  { id: 'cyan',    label: 'ARCTIC',   color: '#00F0FF', glow: 'rgba(0,240,255,0.25)',   border: 'rgba(0,240,255,0.5)'  },
  { id: 'crimson', label: 'INFERNO',  color: '#FF0055', glow: 'rgba(255,0,85,0.25)',    border: 'rgba(255,0,85,0.5)'   },
  { id: 'purple',  label: 'PHANTOM',  color: '#BF00FF', glow: 'rgba(191,0,255,0.25)',   border: 'rgba(191,0,255,0.5)'  },
  { id: 'rainbow', label: 'RAINBOW',  color: '#00F0FF', glow: 'rgba(0,240,255,0.2)',    border: 'rgba(0,240,255,0.4)', animate: true },
];

// Floating spec badges config
const SPEC_BADGES = [
  { id: 1, label: 'RTX 5090', sub: '24GB GDDR7', x: '-18%', y: '15%', z: 60, delay: 0 },
  { id: 2, label: '240Hz OLED', sub: '4K Display', x: '62%', y: '10%', z: 50, delay: 0.15 },
  { id: 3, label: 'Liquid Cooled', sub: '360mm AIO', x: '-20%', y: '62%', z: 45, delay: 0.3 },
  { id: 4, label: '64GB DDR5', sub: '7200MHz', x: '65%', y: '65%', z: 55, delay: 0.1 },
  { id: 5, label: '4TB NVMe', sub: 'PCIe 5.0', x: '20%', y: '82%', z: 40, delay: 0.25 },
];

export default function HeroParallax3D({ onShopNow, onBuilderOpen, theme = 'dark' }) {
  const containerRef = useRef(null);
  const [activePreset, setActivePreset] = useState(RGB_PRESETS[0]);
  const [isTouch, setIsTouch] = useState(false);
  const isLight = theme === 'light';

  // Raw mouse position values (normalized –0.5 → 0.5)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  // Spring-smoothed values for the main tilt stage
  const springConfig = { stiffness: 60, damping: 20, mass: 0.8 };
  const springX = useSpring(rawX, springConfig);
  const springY = useSpring(rawY, springConfig);

  // Parallax depth layers
  const bgX    = useTransform(springX, [-0.5, 0.5], ['-3%', '3%']);
  const bgY    = useTransform(springY, [-0.5, 0.5], ['-3%', '3%']);
  const midX   = useTransform(springX, [-0.5, 0.5], ['-6%', '6%']);
  const midY   = useTransform(springY, [-0.5, 0.5], ['-6%', '6%']);
  const fgX    = useTransform(springX, [-0.5, 0.5], ['-12%', '12%']);
  const fgY    = useTransform(springY, [-0.5, 0.5], ['-12%', '12%']);
  const badgeX = useTransform(springX, [-0.5, 0.5], ['-18%', '18%']);
  const badgeY = useTransform(springY, [-0.5, 0.5], ['-18%', '18%']);

  // Glare position on the PC visual
  const glareX = useTransform(springX, [-0.5, 0.5], ['10%', '90%']);
  const glareY = useTransform(springY, [-0.5, 0.5], ['10%', '90%']);

  // Rotation for the central card tilt
  const rotateX = useTransform(springY, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-8, 8]);

  useEffect(() => {
    setIsTouch('ontouchstart' in window);
  }, []);

  const handleMouseMove = (e) => {
    if (!containerRef.current || isTouch) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    rawX.set((e.clientX - left) / width - 0.5);
    rawY.set((e.clientY - top) / height - 0.5);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const preset = activePreset;

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-16 transition-colors duration-300"
      style={{ background: isLight ? '#F4F6FA' : '#09090B' }}
    >
      {/* ── Animated Grid Background (deepest layer) ── */}
      <motion.div
        className="absolute inset-[-5%] pointer-events-none"
        style={{ x: bgX, y: bgY }}
      >
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `linear-gradient(${preset.color}${isLight ? '26' : '18'} 1px, transparent 1px),
                              linear-gradient(90deg, ${preset.color}${isLight ? '26' : '18'} 1px, transparent 1px)`,
            backgroundSize: '52px 52px',
            transition: 'background-image 0.5s ease',
          }}
        />
        {/* Vignette */}
        <div className="absolute inset-0 bg-radial-gradient"
             style={{ background: `radial-gradient(ellipse 60% 70% at 50% 50%, transparent 30%, ${isLight ? '#F4F6FA' : '#09090B'} 85%)` }} />
      </motion.div>

      {/* ── Ambient glow orb behind PC visual ── */}
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          x: midX, y: midY,
          background: `radial-gradient(circle, ${preset.glow} 0%, transparent 70%)`,
          filter: 'blur(60px)',
          left: 'calc(50% - 300px)',
          top: 'calc(50% - 300px)',
          transition: 'background 0.5s ease',
        }}
      />

      {/* ── Main 3D Stage (perspective container) ── */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 flex flex-col lg:flex-row items-center gap-8 lg:gap-16">

        {/* Left — Headline & CTA */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 text-center lg:text-left z-20"
        >
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6"
            style={{ background: `${preset.color}18`, border: `1px solid ${preset.border}` }}
          >
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: preset.color }} />
            <span className="text-xs font-mono font-semibold tracking-widest" style={{ color: preset.color }}>
              NEXT-GEN HARDWARE — 2026
            </span>
          </motion.div>

          {/* Headline */}
          <h1 className="font-display font-black leading-none tracking-tight mb-6">
            <span className={`block text-5xl md:text-6xl lg:text-7xl ${isLight ? 'text-slate-900' : 'text-white'}`}>PUSH THE</span>
            <span
              className="block text-5xl md:text-6xl lg:text-7xl"
              style={{
                background: `linear-gradient(135deg, ${preset.color} 0%, #BF00FF 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: `drop-shadow(0 0 20px ${preset.glow})`,
                transition: 'all 0.5s ease',
              }}
            >
              LIMITS.
            </span>
            <span className={`block text-5xl md:text-6xl lg:text-7xl ${isLight ? 'text-slate-900' : 'text-white'}`}>DOMINATE ALL.</span>
          </h1>

          <p className={`text-lg max-w-lg mb-8 leading-relaxed ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>
            Ultra-high-performance gaming laptops, pre-built rigs, and 
            custom PC components engineered for the next generation.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: `0 0 40px ${preset.glow}` }}
              whileTap={{ scale: 0.97 }}
              onClick={onShopNow}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-display font-bold tracking-widest text-sm text-obsidian transition-all"
              style={{ background: `linear-gradient(135deg, ${preset.color} 0%, #BF00FF 100%)` }}
            >
              <Zap className="w-4 h-4" strokeWidth={2.5} />
              SHOP NOW
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onBuilderOpen}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-display font-bold tracking-widest text-sm border transition-all"
              style={{ borderColor: `${preset.color}60`, color: preset.color, background: `${preset.color}0D` }}
            >
              BUILD YOUR PC
            </motion.button>
          </div>

          {/* Stats */}
          <div className="flex gap-8 mt-10 justify-center lg:justify-start">
            {[['10K+', 'Happy Gamers'], ['4.9★', 'Average Rating'], ['48H', 'Fast Shipping']].map(([val, label]) => (
              <div key={label} className="text-center lg:text-left">
                <div className="font-display font-black text-2xl" style={{ color: preset.color }}>{val}</div>
                <div className="text-zinc-500 text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right — 3D PC Visual Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          className="relative flex-1 flex items-center justify-center"
          style={{ perspective: '1200px', minHeight: '480px' }}
        >
          {/* Background floating element (deepest) */}
          <motion.div
            className="absolute w-72 h-72 rounded-full opacity-20 pointer-events-none"
            style={{
              x: bgX, y: bgY,
              background: `radial-gradient(circle, ${preset.color} 0%, transparent 70%)`,
              filter: 'blur(40px)',
            }}
          />

          {/* Central PC card — rotates with mouse */}
          <motion.div
            className="relative w-72 md:w-80 aspect-square rounded-2xl overflow-hidden"
            style={{
              rotateX, rotateY,
              transformStyle: 'preserve-3d',
              boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 60px ${preset.glow}, 0 0 0 1px ${preset.border}`,
              transition: 'box-shadow 0.5s ease',
              x: midX, y: midY,
            }}
          >
            {/* PC image */}
            <img
              src="https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=800&q=90"
              alt="NEXUS RIGS flagship gaming PC"
              className="w-full h-full object-cover"
            />

            {/* Glass overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />

            {/* Dynamic specular glare */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.12) 0%, transparent 50%)`,
              }}
            />

            {/* RGB edge bar at bottom */}
            <div
              className="absolute bottom-0 left-0 right-0 h-0.5 transition-all duration-500"
              style={{ background: `linear-gradient(90deg, transparent, ${preset.color}, transparent)`, boxShadow: `0 0 10px ${preset.color}` }}
            />

            {/* Z-depth foreground label */}
            <motion.div
              className="absolute bottom-4 left-4 right-4"
              style={{ translateZ: 30, transformStyle: 'preserve-3d' }}
            >
              <p className="font-display font-black text-white text-lg tracking-wider">NEXUS TITAN ULTRA</p>
              <p className="font-mono text-xs mt-0.5" style={{ color: preset.color }}>RTX 5090 · i9-14900K · 64GB DDR5</p>
            </motion.div>

            {/* Rainbow animation overlay */}
            {preset.animate && (
              <div
                className="absolute inset-0 pointer-events-none animate-rgb-shift"
                style={{ background: 'linear-gradient(135deg, rgba(0,240,255,0.1) 0%, rgba(191,0,255,0.1) 50%, rgba(255,0,85,0.1) 100%)', mixBlendMode: 'overlay' }}
              />
            )}
          </motion.div>

          {/* Floating Spec Badges (foreground layer, independent parallax) */}
          {SPEC_BADGES.map(badge => (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + badge.delay, duration: 0.5, ease: 'backOut' }}
              style={{
                position: 'absolute',
                left: badge.x,
                top: badge.y,
                x: fgX,
                y: fgY,
                translateZ: badge.z,
                transformStyle: 'preserve-3d',
              }}
              className="pointer-events-none"
            >
              <div
                className="glass rounded-xl px-3 py-2 border backdrop-blur-xl"
                style={{
                  borderColor: `${preset.color}40`,
                  boxShadow: `0 4px 20px rgba(0,0,0,0.4), 0 0 10px ${preset.glow}`,
                  transition: 'all 0.5s ease',
                }}
              >
                <p className={`font-display font-bold text-xs tracking-wider whitespace-nowrap ${isLight ? 'text-slate-900' : 'text-white'}`}>{badge.label}</p>
                <p className="font-mono text-[10px] mt-0.5 whitespace-nowrap" style={{ color: isLight ? '#0284C7' : preset.color }}>{badge.sub}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* ── RGB Lighting Switcher ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="relative z-20 flex items-center gap-3 mt-10 mb-6"
      >
        <span className="text-zinc-600 text-xs font-mono uppercase tracking-widest">RGB Mode:</span>
        {RGB_PRESETS.map(p => (
          <button
            key={p.id}
            onClick={() => setActivePreset(p)}
            title={p.label}
            className="relative flex flex-col items-center gap-1 group"
          >
            <motion.div
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              className={`w-5 h-5 rounded-full border-2 transition-all ${p.animate ? 'animate-rgb-shift' : ''}`}
              style={{
                background: p.animate
                  ? 'conic-gradient(#00F0FF, #BF00FF, #FF0055, #00F0FF)'
                  : p.color,
                borderColor: activePreset.id === p.id ? '#fff' : 'transparent',
                boxShadow: activePreset.id === p.id ? `0 0 12px ${p.color}` : 'none',
              }}
            />
            <span className="text-[9px] font-mono text-zinc-600 group-hover:text-zinc-400 transition-colors tracking-widest">
              {p.label}
            </span>
          </button>
        ))}
      </motion.div>

      {/* ── Scroll indicator ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-zinc-600"
      >
        <span className="text-[10px] font-mono tracking-widest uppercase">Scroll</span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </motion.div>
    </section>
  );
}
