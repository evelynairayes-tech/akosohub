import { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  ShoppingCart, 
  Search, 
  Filter, 
  Plus, 
  Minus, 
  Trash2, 
  CheckCircle2, 
  CreditCard,
  Package,
  ArrowRight,
  Zap,
  ShieldCheck,
  Code
} from 'lucide-react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, writeBatch, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Order } from '../../types';

export default function Veyora() {
  const { user, activeTenant, profile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<{ product: Product, quantity: number }[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'shop' | 'orders'>('shop');
  const [filter, setFilter] = useState<'all' | 'solar' | 'compliance' | 'software' | 'website_theme'>('all');
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!activeTenant?.id) return;
    // Fetch both tenant-specific products and system-wide products (like themes)
    const q = query(collection(db, 'products'), where('tenantId', 'in', [activeTenant.id, 'system']));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    }, (error) => {
      console.error("Error fetching products:", error);
    });
    return () => unsubscribe();
  }, [activeTenant]);

  useEffect(() => {
    if (!activeTenant?.id || !user?.uid) return;
    const q = query(
      collection(db, 'orders'), 
      where('tenantId', '==', activeTenant.id),
      where('clientId', '==', user.uid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
    }, (error) => {
      console.error("Error fetching orders:", error);
    });
    return () => unsubscribe();
  }, [activeTenant, user]);

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      setCart(cart.map(item => 
        item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.product.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  const handleCheckout = async () => {
    if (!user || !activeTenant) return;
    
    try {
      const batch = writeBatch(db);
      
      // Create the order
      const orderRef = doc(collection(db, 'orders'));
      const orderData = {
        tenantId: activeTenant.id,
        clientId: user.uid,
        items: cart.map(item => ({
          productId: item.product.id,
          quantity: item.quantity,
          price: item.product.price
        })),
        totalAmount,
        status: 'paid',
        createdAt: new Date().toISOString()
      };
      batch.set(orderRef, orderData);

      // If any item is a website theme, add it to the tenant's purchased themes
      const themesInCart = cart.filter(item => item.product.category === 'website_theme');
      if (themesInCart.length > 0) {
        const tenantRef = doc(db, 'tenants', activeTenant.id);
        const currentPurchased = activeTenant.purchasedThemes || [];
        const newPurchased = [...new Set([...currentPurchased, ...themesInCart.map(t => t.product.id)])];
        batch.update(tenantRef, { purchasedThemes: newPurchased });
      }

      await batch.commit();
      
      setCart([]);
      setIsCartOpen(false);
      setActiveTab('orders');
      alert('Order placed successfully! Themes (if any) are now available in your Website Builder.');
    } catch (error) {
      console.error("Checkout failed:", error);
      alert('Checkout failed. Please try again.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Service Marketplace</h2>
          <p className="text-sm text-gray-500">Purchase solar packages, compliance services, and software solutions.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl">
            <button 
              onClick={() => setActiveTab('shop')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'shop' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500'}`}
            >
              Shop
            </button>
            <button 
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'orders' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500'}`}
            >
              My Orders
            </button>
          </div>
          <button 
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all"
          >
            <ShoppingCart size={20} className="text-gray-600" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 text-black text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                {cart.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'shop' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {['all', 'solar', 'compliance', 'software', 'website_theme'].map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat as any)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  filter === cat ? 'bg-green-500 text-black shadow-lg shadow-green-500/20' : 'bg-white text-gray-500 border border-gray-100 hover:border-green-200'
                }`}
              >
                {cat === 'website_theme' ? 'Website Themes' : cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.filter(p => filter === 'all' || p.category === filter).length === 0 ? (
              <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-dashed border-gray-200">
                <ShoppingBag className="mx-auto mb-4 text-gray-300" size={48} />
                <p className="text-gray-500 font-medium">No products available in this category.</p>
              </div>
            ) : (
              products.filter(p => filter === 'all' || p.category === filter).map((product) => (
              <motion.div 
                key={product.id}
                layout
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:border-green-200 transition-all group"
              >
                <div className="h-48 bg-gray-50 flex items-center justify-center relative overflow-hidden">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                    <div className="text-gray-300">
                      {product.category === 'solar' && <Zap size={48} />}
                      {product.category === 'compliance' && <ShieldCheck size={48} />}
                      {product.category === 'software' && <Code size={48} />}
                    </div>
                  )}
                  <div className="absolute top-3 right-3 px-2 py-1 bg-white/90 backdrop-blur rounded-lg text-[10px] font-bold uppercase text-gray-600">
                    {product.category}
                  </div>
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <h3 className="font-bold text-gray-900 group-hover:text-green-600 transition-colors">{product.name}</h3>
                    <p className="text-xs text-gray-500 line-clamp-2 mt-1">{product.description}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-black text-gray-900">₦{product.price.toLocaleString()}</span>
                    <button 
                      onClick={() => addToCart(product)}
                      className="p-2 bg-green-500 text-black rounded-xl hover:bg-green-600 transition-all shadow-lg shadow-green-500/20"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="py-20 text-center bg-white rounded-2xl border border-dashed border-gray-200">
              <Package className="mx-auto mb-4 text-gray-300" size={48} />
              <p className="text-gray-500 font-medium">You haven't placed any orders yet.</p>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gray-50 rounded-xl text-green-600">
                    <Package size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                    <h4 className="font-bold text-gray-900">{order.items.length} Items • ₦{order.totalAmount.toLocaleString()}</h4>
                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                    order.status === 'paid' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    {order.status}
                  </span>
                  <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg transition-all">
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Cart Sidebar */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />
            <motion.aside 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="text-green-600" />
                  <h3 className="text-lg font-bold text-gray-900">Your Cart</h3>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-all">
                  <Plus className="rotate-45 text-gray-400" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400">
                    <ShoppingCart size={48} className="mb-4 opacity-10" />
                    <p className="font-medium">Your cart is empty</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.product.id} className="flex gap-4">
                      <div className="w-20 h-20 bg-gray-50 rounded-xl flex items-center justify-center text-gray-300 overflow-hidden">
                        {item.product.imageUrl ? (
                          <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                        ) : (
                          <Package size={24} />
                        )}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between">
                          <h4 className="text-sm font-bold text-gray-900">{item.product.name}</h4>
                          <button onClick={() => removeFromCart(item.product.id)} className="text-gray-400 hover:text-red-500">
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <p className="text-xs font-bold text-green-600">₦{item.product.price.toLocaleString()}</p>
                        <div className="flex items-center gap-3">
                          <button onClick={() => updateQuantity(item.product.id, -1)} className="p-1 bg-gray-100 rounded hover:bg-gray-200"><Minus size={12} /></button>
                          <span className="text-xs font-bold">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.product.id, 1)} className="p-1 bg-gray-100 rounded hover:bg-gray-200"><Plus size={12} /></button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-6 border-t border-gray-100 bg-gray-50 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 font-medium">Subtotal</span>
                    <span className="text-lg font-black text-gray-900">₦{totalAmount.toLocaleString()}</span>
                  </div>
                  <button 
                    onClick={handleCheckout}
                    className="w-full py-4 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all shadow-lg shadow-green-500/20 flex items-center justify-center gap-2"
                  >
                    <CreditCard size={18} />
                    Checkout with Paystack
                  </button>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
