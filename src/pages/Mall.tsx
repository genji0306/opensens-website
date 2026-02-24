import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Filter, ChevronRight, X, ShoppingCart, CheckCircle2, Info } from 'lucide-react';
import { SEED_PRODUCTS, Product, cn } from '../lib/utils';

export default function Mall() {
  const [products] = useState<Product[]>(SEED_PRODUCTS);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [orderStep, setOrderStep] = useState<'form' | 'success'>('form');

  const categories = ['All', 'Instrumentation', 'Imaging', 'Microfluidics', 'Accessories'];

  const filteredProducts = activeCategory === 'All' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  const handleCreateOrder = (product: Product) => {
    setSelectedProduct(product);
    setOrderStep('form');
    setIsDrawerOpen(true);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderStep('success');
  };

  return (
    <div className="pt-32 pb-24 min-h-screen bg-brand-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-4">OpenSens Mall</h1>
          <p className="text-brand-text/60 max-w-2xl">
            Hardware modules and developer kits for advanced sensing applications.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-64 shrink-0">
            <div className="glass-panel rounded-3xl p-6 border-brand-border sticky top-32">
              <div className="flex items-center gap-2 mb-6">
                <Filter size={18} className="text-brand-accent" />
                <h3 className="font-bold uppercase tracking-wider text-xs">Filters</h3>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-4">Category</h4>
                  <div className="space-y-2">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-all",
                          activeCategory === cat 
                            ? "bg-brand-accent text-white shadow-lg shadow-brand-accent/20" 
                            : "text-brand-text/60 hover:bg-brand-bg"
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-4">Availability</h4>
                  <div className="space-y-2">
                    {['In stock', 'Pre-order', 'Pilot'].map(status => (
                      <label key={status} className="flex items-center gap-3 px-3 py-2 cursor-pointer group">
                        <input type="checkbox" className="w-4 h-4 rounded border-brand-border text-brand-accent focus:ring-brand-accent" />
                        <span className="text-sm text-brand-text/60 group-hover:text-brand-text transition-colors">{status}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <main className="flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="group glass-panel rounded-3xl overflow-hidden border-brand-border hover:border-brand-accent/30 hover:shadow-2xl hover:shadow-brand-accent/5 transition-all duration-500 flex flex-col"
                >
                  <div className="aspect-square overflow-hidden relative bg-white">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain p-8 group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className={cn(
                      "absolute top-4 right-4 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest",
                      product.status === 'In stock' ? "bg-emerald-500/10 text-emerald-600" :
                      product.status === 'Pre-order' ? "bg-amber-500/10 text-amber-600" :
                      "bg-brand-accent/10 text-brand-accent"
                    )}>
                      {product.status}
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="text-xl font-bold mb-4">{product.name}</h3>
                    <ul className="space-y-2 mb-6 flex-1">
                      {product.highlights.map((h, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs text-brand-text/60">
                          <div className="w-1 h-1 rounded-full bg-brand-accent" />
                          {h}
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between mt-auto pt-6 border-t border-brand-border">
                      <span className="text-lg font-bold">{product.price}</span>
                      <div className="flex gap-2">
                        <button className="p-2.5 rounded-xl border border-brand-border text-brand-text/60 hover:text-brand-accent hover:border-brand-accent transition-all">
                          <Info size={18} />
                        </button>
                        <button
                          onClick={() => handleCreateOrder(product)}
                          className="bg-brand-text text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-brand-text/90 transition-all flex items-center gap-2"
                        >
                          Create Order
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </main>
        </div>
      </div>

      {/* Order Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-[101] shadow-2xl flex flex-col"
            >
              <div className="p-8 border-b border-brand-border flex justify-between items-center">
                <h2 className="text-2xl font-bold">Create Order Request</h2>
                <button onClick={() => setIsDrawerOpen(false)} className="p-2 rounded-full hover:bg-brand-bg transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8">
                {orderStep === 'form' ? (
                  <form onSubmit={handleSubmitOrder} className="space-y-8">
                    {selectedProduct && (
                      <div className="flex items-center gap-4 p-4 rounded-2xl bg-brand-bg border border-brand-border">
                        <img src={selectedProduct.image} alt="" className="w-16 h-16 object-contain bg-white rounded-lg p-2" referrerPolicy="no-referrer" />
                        <div>
                          <h4 className="font-bold">{selectedProduct.name}</h4>
                          <p className="text-sm text-brand-text/60">{selectedProduct.price}</p>
                        </div>
                      </div>
                    )}

                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-60">Quantity</label>
                        <input type="number" min="1" defaultValue="1" className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-60">Shipping Destination</label>
                        <div className="grid grid-cols-2 gap-4">
                          <input type="text" placeholder="City" className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors" />
                          <input type="text" placeholder="Country" className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-60">Contact Email</label>
                        <input type="email" placeholder="your@email.com" className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors" required />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-60">Additional Notes</label>
                        <textarea className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors min-h-[100px]" placeholder="Specific requirements or questions..." />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-brand-accent text-white py-4 rounded-xl font-bold hover:bg-brand-accent/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-accent/20"
                    >
                      <ShoppingCart size={20} />
                      Submit Order Request
                    </button>
                  </form>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="h-full flex flex-col items-center justify-center text-center py-12"
                  >
                    <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-8">
                      <CheckCircle2 size={48} />
                    </div>
                    <h3 className="text-2xl font-bold mb-4">Request Received</h3>
                    <p className="text-brand-text/60 mb-12">
                      Our team will confirm quotation and availability shortly. You will receive a confirmation email within 24 hours.
                    </p>
                    <button
                      onClick={() => setIsDrawerOpen(false)}
                      className="w-full border border-brand-border py-4 rounded-xl font-bold hover:bg-brand-bg transition-all"
                    >
                      Close
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
