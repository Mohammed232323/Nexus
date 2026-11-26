/**
 * CartDrawer.jsx — NEXUS RIGS
 * Slide-out shopping cart drawer with item management and checkout summary.
 */
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, Trash2, Plus, Minus, Zap, ArrowRight } from 'lucide-react';

export default function CartDrawer({ open, onClose, cartItems, onUpdateQty, onRemove, theme = 'dark' }) {
  const isLight = theme === 'light';
  const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 2000 ? 0 : 29.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 bottom-0 z-[70] w-full max-w-md glass border-l border-white/[0.08] flex flex-col"
          >
            {/* Header */}
            <div className={`flex items-center justify-between px-6 py-4 border-b ${isLight ? 'border-slate-200' : 'border-white/[0.08]'}`}>
              <div className="flex items-center gap-2">
                <ShoppingCart className={`w-5 h-5 ${isLight ? 'text-sky-600' : 'text-[#00F0FF]'}`} />
                <h2 className={`font-display font-bold tracking-wider ${isLight ? 'text-slate-900' : 'text-white'}`}>CART</h2>
                <span className="spec-pill ml-1">{cartItems.reduce((s, i) => s + i.qty, 0)} ITEMS</span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-white/5 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              <AnimatePresence mode="popLayout">
                {cartItems.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center h-64 gap-4"
                  >
                    <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
                      <ShoppingCart className="w-10 h-10 text-zinc-700" />
                    </div>
                    <div className="text-center">
                      <p className="text-zinc-400 font-medium">Your cart is empty</p>
                      <p className="text-zinc-600 text-sm mt-1">Add some gaming gear!</p>
                    </div>
                  </motion.div>
                ) : (
                  cartItems.map(item => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 30, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="flex gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/10 transition-all"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-zinc-200 truncate">{item.name}</p>
                        <p className="text-xs text-zinc-500 mt-0.5">{item.category}</p>
                        <div className="flex items-center justify-between mt-2">
                          {/* Qty controls */}
                          <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5">
                            <button
                              onClick={() => onUpdateQty(item.id, item.qty - 1)}
                              className="w-6 h-6 flex items-center justify-center rounded text-zinc-400 hover:text-white hover:bg-white/10 transition-all"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-sm font-mono text-zinc-200">{item.qty}</span>
                            <button
                              onClick={() => onUpdateQty(item.id, item.qty + 1)}
                              className="w-6 h-6 flex items-center justify-center rounded text-zinc-400 hover:text-[#00F0FF] hover:bg-[#00F0FF]/10 transition-all"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-[#00F0FF] font-mono">
                            ${(item.price * item.qty).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => onRemove(item.id)}
                        className="self-start p-1.5 text-zinc-600 hover:text-[#FF0055] hover:bg-[#FF0055]/10 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Summary & checkout */}
            {cartItems.length > 0 && (
              <div className="border-t border-white/[0.08] px-6 py-5 space-y-3">
                <div className="space-y-2 text-sm font-mono">
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? <span className="text-[#00F0FF]">FREE</span> : `$${shipping}`}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Tax (8%)</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-white font-bold text-base pt-2 border-t border-white/[0.08]">
                    <span>Total</span>
                    <span className="text-[#00F0FF]">${total.toFixed(2)}</span>
                  </div>
                </div>

                {shipping > 0 && (
                  <p className="text-xs text-zinc-600 text-center">
                    Add <span className="text-[#00F0FF]">${(2000 - subtotal).toFixed(0)}</span> more for free shipping
                  </p>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-display font-bold tracking-widest text-sm
                             bg-gradient-to-r from-[#00F0FF] to-[#BF00FF] text-obsidian
                             shadow-[0_0_30px_rgba(0,240,255,0.3)] hover:shadow-[0_0_40px_rgba(0,240,255,0.5)] transition-shadow"
                >
                  <Zap className="w-4 h-4" strokeWidth={2.5} />
                  CHECKOUT
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <p className="text-center text-xs text-zinc-600">
                  🔒 Secure checkout · 30-day returns · Free 2-year warranty
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
