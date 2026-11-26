/**
 * PCBuilder.jsx — NEXUS RIGS
 * Custom PC Builder configurator with:
 *  - CSS 3D isometric case preview with glowing part slots
 *  - Step-by-step component selector
 *  - Real-time compatibility engine (socket, RAM type, GPU clearance, wattage)
 *  - Live performance estimate bars (FPS at 1440p / 4K)
 *  - Sticky checkout summary bar
 */
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cpu, CircuitBoard, Monitor, MemoryStick, HardDrive,
  Zap, Box, Wind, ChevronRight, ShoppingCart, CheckCircle,
  AlertTriangle, XCircle, TrendingUp, ArrowRight, Info,
} from 'lucide-react';
import { builderComponents, fpsEstimates } from '../data/mockData';

// ── Builder steps config ──────────────────────────────────────
const STEPS = [
  { id: 'cpus',         label: 'CPU',         icon: Cpu,          color: '#FF8C00' },
  { id: 'motherboards', label: 'Motherboard', icon: CircuitBoard, color: '#00F0FF' },
  { id: 'gpus',         label: 'GPU',         icon: Monitor,      color: '#BF00FF' },
  { id: 'rams',         label: 'RAM',         icon: MemoryStick,  color: '#00C853' },
  { id: 'storage',      label: 'Storage',     icon: HardDrive,    color: '#FF0055' },
  { id: 'psus',         label: 'PSU',         icon: Zap,          color: '#FFD700' },
  { id: 'cases',        label: 'Case',        icon: Box,          color: '#00B4D8' },
  { id: 'cooling',      label: 'Cooling',     icon: Wind,         color: '#90E0EF' },
];

// ── Compatibility check engine ────────────────────────────────
function runCompatibility(build) {
  const issues = [];
  const { cpus: cpu, motherboards: mb, gpus: gpu, rams: ram, psus: psu, cases: pcCase } = build;

  if (cpu && mb) {
    if (cpu.socket !== mb.socket) {
      issues.push({ type: 'error', msg: `CPU socket (${cpu.socket}) ≠ Motherboard socket (${mb.socket})` });
    }
  }
  if (mb && ram) {
    if (mb.ramType !== ram.ramType) {
      issues.push({ type: 'error', msg: `RAM type (${ram.ramType}) not supported by motherboard (${mb.ramType})` });
    }
  }
  if (gpu && pcCase) {
    if (gpu.lengthMm > pcCase.maxGpuLengthMm) {
      issues.push({ type: 'error', msg: `GPU length (${gpu.lengthMm}mm) exceeds case max (${pcCase.maxGpuLengthMm}mm)` });
    }
  }
  if (psu) {
    const totalW = Object.values(build).reduce((s, c) => s + (c?.wattage || 0), 0);
    const headroom = psu.wattageCapacity * 0.8; // 80% rule
    if (totalW > psu.wattageCapacity) {
      issues.push({ type: 'error', msg: `Total wattage (${totalW}W) exceeds PSU capacity (${psu.wattageCapacity}W)` });
    } else if (totalW > headroom) {
      issues.push({ type: 'warn', msg: `System uses ${totalW}W — recommend headroom. Consider a higher-wattage PSU.` });
    }
  }

  return issues;
}

// ── Isometric CSS 3D Case Preview ────────────────────────────
function CasePreview3D({ build, activeStep }) {
  const hasGpu  = !!build.gpus;
  const hasMb   = !!build.motherboards;
  const hasCpu  = !!build.cpus;
  const hasRam  = !!build.rams;
  const hasCool = !!build.cooling;
  const rgbColor = '#00F0FF';

  const slotStyle = (active, color = '#00F0FF') => ({
    background: active ? `${color}18` : 'rgba(255,255,255,0.03)',
    borderColor: active ? `${color}70` : 'rgba(255,255,255,0.08)',
    boxShadow: active ? `0 0 15px ${color}30, inset 0 0 10px ${color}10` : 'none',
    transition: 'all 0.4s ease',
  });

  return (
    <div className="flex items-center justify-center py-8" style={{ perspective: '1000px' }}>
      <motion.div
        animate={{ rotateY: [-5, 5, -5] }}
        transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
        style={{ transformStyle: 'preserve-3d', width: '220px', height: '300px', position: 'relative' }}
      >
        {/* Case front face (glass) */}
        <div
          className="absolute rounded-xl border overflow-hidden"
          style={{
            width: '220px', height: '300px',
            background: 'linear-gradient(145deg, rgba(26,26,34,0.9), rgba(13,13,16,0.95))',
            borderColor: 'rgba(0,240,255,0.25)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 30px rgba(0,240,255,0.1)',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Tempered glass overlay */}
          <div
            className="absolute inset-0 rounded-xl pointer-events-none"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, transparent 60%)',
              backdropFilter: 'blur(1px)',
            }}
          />

          {/* RGB fan strip at top */}
          <div className="absolute top-0 left-0 right-0 h-1 rounded-t-xl"
               style={{ background: `linear-gradient(90deg, transparent, ${rgbColor}, #BF00FF, ${rgbColor}, transparent)`,
                        boxShadow: `0 0 10px ${rgbColor}`, opacity: 0.8 }} />

          {/* Internal slots */}
          <div className="absolute inset-3 flex flex-col gap-2">

            {/* CPU Cooler / Top */}
            <div className="rounded-lg border p-2 flex items-center gap-2 text-xs" style={slotStyle(hasCool || hasCpu, '#90E0EF')}>
              <Wind className="w-3 h-3 shrink-0" style={{ color: hasCool ? '#90E0EF' : '#3f3f46' }} />
              <span style={{ color: hasCool ? '#90E0EF' : '#3f3f46', fontFamily: 'JetBrains Mono' }}>
                {build.cooling ? build.cooling.name.split(' ').slice(0,3).join(' ') : 'CPU COOLER'}
              </span>
            </div>

            {/* Motherboard */}
            <div className="rounded-lg border p-2 flex-1 flex flex-col gap-1" style={slotStyle(hasMb, '#00F0FF')}>
              <div className="flex items-center gap-1.5">
                <CircuitBoard className="w-3 h-3 shrink-0" style={{ color: hasMb ? '#00F0FF' : '#3f3f46' }} />
                <span className="text-[9px] font-mono" style={{ color: hasMb ? '#00F0FF' : '#3f3f46' }}>
                  {build.motherboards ? build.motherboards.specs?.chipset || 'MOBO' : 'MOTHERBOARD'}
                </span>
              </div>

              {/* CPU on motherboard */}
              {hasCpu && (
                <div className="ml-4 mt-1 rounded border px-1.5 py-1" style={{ borderColor: '#FF8C0060', background: '#FF8C0015' }}>
                  <span className="text-[8px] font-mono" style={{ color: '#FF8C00' }}>
                    CPU · {build.cpus.socket}
                  </span>
                </div>
              )}

              {/* RAM sticks */}
              {hasRam && (
                <div className="flex gap-1 ml-auto mt-auto">
                  {[1,2].map(i => (
                    <div key={i} className="w-3 h-10 rounded-sm border" style={{ borderColor: '#00C85360', background: '#00C85320' }}>
                      <div className="w-full h-1 mt-1 mx-auto rounded-sm" style={{ background: '#00C853', boxShadow: '0 0 4px #00C853' }} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* GPU */}
            <div className="rounded-lg border p-2" style={slotStyle(hasGpu, '#BF00FF')}>
              <div className="flex items-center gap-1.5">
                <Monitor className="w-3 h-3 shrink-0" style={{ color: hasGpu ? '#BF00FF' : '#3f3f46' }} />
                <span className="text-[9px] font-mono" style={{ color: hasGpu ? '#BF00FF' : '#3f3f46' }}>
                  {build.gpus ? (build.gpus.name.includes('5090') ? 'RTX 5090' : build.gpus.name.includes('5080') ? 'RTX 5080' : 'GPU') : 'GPU SLOT'}
                </span>
                {hasGpu && <span className="ml-auto text-[8px] font-mono" style={{ color: '#BF00FF60' }}>{build.gpus.lengthMm}mm</span>}
              </div>
              {hasGpu && (
                <div className="mt-1 h-2 rounded-sm w-full"
                     style={{ background: 'linear-gradient(90deg, #BF00FF, #FF0055)', boxShadow: '0 0 8px #BF00FF', opacity: 0.7 }} />
              )}
            </div>

            {/* RGB strip bottom */}
            <div className="h-2 rounded-md"
                 style={{ background: `linear-gradient(90deg, #FF0055, #BF00FF, #00F0FF)`,
                          boxShadow: '0 0 8px rgba(0,240,255,0.5)', opacity: 0.6 }} />
          </div>

          {/* RGB bottom bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1 rounded-b-xl"
               style={{ background: `linear-gradient(90deg, #FF0055, #BF00FF, #00F0FF)`,
                        boxShadow: `0 0 10px #00F0FF`, opacity: 0.8 }} />
        </div>

        {/* Right side face (3D depth) */}
        <div
          className="absolute top-4 rounded-r-xl"
          style={{
            width: '24px', height: '292px',
            right: '-22px',
            background: 'linear-gradient(90deg, #0D0D10, #09090B)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderLeft: 'none',
            transform: 'rotateY(90deg)',
            transformOrigin: 'left center',
          }}
        />

        {/* Bottom face */}
        <div
          className="absolute left-2 rounded-b-xl"
          style={{
            width: '216px', height: '24px',
            bottom: '-22px',
            background: 'linear-gradient(180deg, #1a1a22, #09090B)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderTop: 'none',
            transform: 'rotateX(-90deg)',
            transformOrigin: 'top center',
            boxShadow: '0 20px 40px rgba(0,0,0,0.8)',
          }}
        />
      </motion.div>
    </div>
  );
}

// ── Component option card ─────────────────────────────────────
function ComponentOption({ item, selected, onSelect, color }) {
  return (
    <motion.button
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={() => onSelect(item)}
      className="w-full text-left rounded-xl border p-3 transition-all"
      style={{
        background: selected ? `${color}12` : 'rgba(255,255,255,0.02)',
        borderColor: selected ? `${color}60` : 'rgba(255,255,255,0.07)',
        boxShadow: selected ? `0 0 15px ${color}20` : 'none',
      }}
    >
      <div className="flex gap-3 items-start">
        <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg shrink-0" loading="lazy" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-zinc-200 leading-tight">{item.name}</p>
            <span className="font-mono font-bold text-sm shrink-0" style={{ color }}>
              ${item.price.toLocaleString()}
            </span>
          </div>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {item.specPills?.slice(0, 3).map(p => (
              <span key={p} className="text-[9px] font-mono px-1.5 py-0.5 rounded-md border"
                    style={{ color: `${color}`, borderColor: `${color}40`, background: `${color}10` }}>
                {p}
              </span>
            ))}
          </div>
        </div>
        {selected && <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color }} />}
      </div>
    </motion.button>
  );
}

// ── Main PCBuilder component ──────────────────────────────────
export default function PCBuilder({ onAddBuildToCart, theme = 'dark' }) {
  const isLight = theme === 'light';
  const [activeStep, setActiveStep] = useState('cpus');
  const [build, setBuild] = useState({});
  const [fpsRes, setFpsRes] = useState('1440p');

  const selectComponent = (stepId, item) => {
    setBuild(prev => ({
      ...prev,
      [stepId]: prev[stepId]?.id === item.id ? undefined : item,
    }));
  };

  const compatibility = useMemo(() => runCompatibility(build), [build]);

  const totalPrice = Object.values(build).reduce((s, c) => s + (c?.price || 0), 0);
  const totalWattage = Object.values(build).reduce((s, c) => s + (c?.wattage || 0), 0);
  const psuCapacity = build.psus?.wattageCapacity || 0;
  const wattagePercent = psuCapacity > 0 ? Math.min((totalWattage / psuCapacity) * 100, 100) : 0;

  const fps = build.gpus ? fpsEstimates[build.gpus.id]?.[fpsRes] : null;
  const selectedCount = Object.values(build).filter(Boolean).length;

  const handleAddBuild = () => {
    const items = Object.values(build).filter(Boolean);
    items.forEach(item => onAddBuildToCart(item));
  };

  const currentStep = STEPS.find(s => s.id === activeStep);
  const stepItems = builderComponents[activeStep] || [];
  const errors = compatibility.filter(c => c.type === 'error');
  const warnings = compatibility.filter(c => c.type === 'warn');

  return (
    <section id="pc-builder" className={`min-h-screen py-16 px-4 transition-colors duration-300 ${isLight ? 'bg-[#F4F6FA] text-slate-900' : 'bg-[#09090B]'}`}>
      <div className="max-w-[1440px] mx-auto">

        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 bg-[#FF0055]/10 border border-[#FF0055]/30"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF0055] animate-pulse" />
            <span className="text-xs font-mono font-semibold text-[#FF0055] tracking-widest uppercase">Custom PC Builder</span>
          </motion.div>
          <h2 className={`font-display font-black text-4xl md:text-5xl mb-4 ${isLight ? 'text-slate-900' : 'text-white'}`}>
            BUILD YOUR <span className="gradient-text-cyan">DREAM RIG</span>
          </h2>
          <p className="text-zinc-500 max-w-xl mx-auto">
            Select components, get real-time compatibility checks, and see estimated FPS before you buy.
          </p>
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 xl:grid-cols-[380px_1fr] gap-6 items-start">

          {/* Left — 3D Case Preview + Compatibility */}
          <div className="space-y-4">
            {/* 3D Preview */}
            <div className="rounded-2xl border border-white/[0.08] overflow-hidden"
                 style={{ background: 'linear-gradient(145deg, #1A1A22, #121216)' }}>
              <div className="px-4 pt-4 flex items-center justify-between">
                <h3 className="font-display font-bold text-sm text-zinc-300 tracking-wider">CASE PREVIEW</h3>
                <span className="spec-pill">{selectedCount}/8 PARTS</span>
              </div>
              <CasePreview3D build={build} activeStep={activeStep} />
            </div>

            {/* Compatibility panel */}
            <div className="rounded-2xl border border-white/[0.08] p-4 space-y-3"
                 style={{ background: 'linear-gradient(145deg, #1A1A22, #121216)' }}>
              <h3 className="font-display font-bold text-sm text-zinc-300 tracking-wider flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[#00F0FF]" />
                COMPATIBILITY
              </h3>

              {errors.length === 0 && warnings.length === 0 ? (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-emerald-400 font-mono">All components compatible</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {errors.map((e, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-[#FF0055]/10 border border-[#FF0055]/30">
                      <XCircle className="w-4 h-4 text-[#FF0055] shrink-0 mt-0.5" />
                      <span className="text-xs text-[#FF0055] font-mono leading-relaxed">{e.msg}</span>
                    </div>
                  ))}
                  {warnings.map((w, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/30">
                      <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                      <span className="text-xs text-yellow-400 font-mono leading-relaxed">{w.msg}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Wattage gauge */}
              {totalWattage > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-zinc-500 font-mono flex items-center gap-1">
                      <Zap className="w-3 h-3" />System Power
                    </span>
                    <span className="text-xs font-mono" style={{ color: wattagePercent > 80 ? '#FF0055' : '#00F0FF' }}>
                      {totalWattage}W {psuCapacity > 0 ? `/ ${psuCapacity}W` : '(no PSU)'}
                    </span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        background: wattagePercent > 80
                          ? 'linear-gradient(90deg, #FF8C00, #FF0055)'
                          : 'linear-gradient(90deg, #00F0FF, #BF00FF)',
                      }}
                      animate={{ width: `${wattagePercent}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
              )}

              {/* FPS estimates */}
              {fps && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-zinc-500 font-mono flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />Est. FPS
                    </span>
                    <div className="flex rounded-lg overflow-hidden border border-white/10">
                      {['1440p','4K'].map(res => (
                        <button key={res} onClick={() => setFpsRes(res)}
                          className={`px-2 py-0.5 text-[10px] font-mono transition-all ${fpsRes === res ? 'bg-[#00F0FF]/20 text-[#00F0FF]' : 'text-zinc-500'}`}>
                          {res}
                        </button>
                      ))}
                    </div>
                  </div>
                  {Object.entries(fps).map(([game, val]) => (
                    <div key={game} className="mb-2">
                      <div className="flex justify-between mb-1">
                        <span className="text-[10px] text-zinc-500 font-mono">{game}</span>
                        <span className="text-[10px] font-mono text-[#00F0FF]">{val} FPS</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div className="h-full rounded-full"
                          style={{ background: 'linear-gradient(90deg, #00F0FF, #BF00FF)' }}
                          animate={{ width: `${Math.min((val / 240) * 100, 100)}%` }}
                          transition={{ duration: 0.5 }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right — Step selector + component list */}
          <div className="rounded-2xl border border-white/[0.08] overflow-hidden"
               style={{ background: 'linear-gradient(145deg, #1A1A22, #121216)' }}>

            {/* Step tabs */}
            <div className="flex overflow-x-auto border-b border-white/[0.08] p-3 gap-2">
              {STEPS.map(step => {
                const Icon = step.icon;
                const isSelected = !!build[step.id];
                return (
                  <button
                    key={step.id}
                    onClick={() => setActiveStep(step.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0
                      ${activeStep === step.id ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                    style={{
                      background: activeStep === step.id ? `${step.color}20` : 'transparent',
                      border: `1px solid ${activeStep === step.id ? `${step.color}50` : 'transparent'}`,
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" style={{ color: isSelected ? step.color : undefined }} />
                    {step.label}
                    {isSelected && (
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: step.color }} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Component list */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-white tracking-wider text-sm">
                  SELECT {currentStep?.label.toUpperCase()}
                </h3>
                {build[activeStep] && (
                  <button
                    onClick={() => setBuild(prev => ({ ...prev, [activeStep]: undefined }))}
                    className="text-xs text-zinc-500 hover:text-[#FF0055] transition-colors font-mono"
                  >
                    Clear selection
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                {stepItems.map(item => (
                  <ComponentOption
                    key={item.id}
                    item={item}
                    selected={build[activeStep]?.id === item.id}
                    onSelect={(i) => selectComponent(activeStep, i)}
                    color={currentStep?.color || '#00F0FF'}
                  />
                ))}
              </div>

              {/* Next step button */}
              {activeStep !== 'cooling' && (
                <button
                  onClick={() => {
                    const idx = STEPS.findIndex(s => s.id === activeStep);
                    if (idx < STEPS.length - 1) setActiveStep(STEPS[idx + 1].id);
                  }}
                  className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm text-zinc-400 border border-white/[0.08] hover:border-[#00F0FF]/30 hover:text-[#00F0FF] transition-all"
                >
                  Next: {STEPS[STEPS.findIndex(s => s.id === activeStep) + 1]?.label}
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── Sticky checkout bar ── */}
        <AnimatePresence>
          {selectedCount > 0 && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="fixed bottom-0 left-0 right-0 z-50 glass border-t border-white/[0.08] px-4 py-3"
            >
              <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-6 flex-wrap">
                  <div>
                    <p className="text-xs text-zinc-500 font-mono">Build Total ({selectedCount} parts)</p>
                    <p className="font-display font-black text-2xl text-white">${totalPrice.toLocaleString()}</p>
                  </div>
                  {totalWattage > 0 && (
                    <div className="flex items-center gap-1.5 text-sm font-mono" style={{ color: totalWattage > (psuCapacity || Infinity) ? '#FF0055' : '#00F0FF' }}>
                      <Zap className="w-4 h-4" />
                      {totalWattage}W estimated
                    </div>
                  )}
                  {errors.length > 0 && (
                    <div className="flex items-center gap-1.5 text-sm font-mono text-[#FF0055]">
                      <XCircle className="w-4 h-4" />
                      {errors.length} conflict{errors.length > 1 ? 's' : ''}
                    </div>
                  )}
                  {errors.length === 0 && selectedCount >= 4 && (
                    <div className="flex items-center gap-1.5 text-sm font-mono text-emerald-400">
                      <CheckCircle className="w-4 h-4" />
                      Build looks good!
                    </div>
                  )}
                </div>

                <div className="flex gap-3 w-full sm:w-auto">
                  <button
                    onClick={() => setBuild({})}
                    className="px-4 py-2.5 rounded-xl text-sm font-semibold text-zinc-400 border border-white/10 hover:border-white/20 transition-all"
                  >
                    Clear All
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleAddBuild}
                    disabled={errors.length > 0}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-display font-bold tracking-widest text-sm text-obsidian transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ background: 'linear-gradient(135deg, #00F0FF, #BF00FF)', boxShadow: '0 0 25px rgba(0,240,255,0.3)' }}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    ADD BUILD TO CART
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
