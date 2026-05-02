import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function CartDrawer() {
  const { cart, cartTotal, isOpen, closeCart, updateItem, removeItem } = useCart();

  const handleUpdate = async (productId: string, quantity: number) => {
    try { await updateItem(productId, quantity); }
    catch { toast.error('Failed to update cart'); }
  };

  const handleRemove = async (productId: string) => {
    try { await removeItem(productId); toast.success('Removed from cart'); }
    catch { toast.error('Failed to remove item'); }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" onClick={closeCart} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 z-50 w-full sm:w-96 bg-charcoal-900 border-l border-charcoal-700 flex flex-col animate-slide-right">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-charcoal-700">
          <div>
            <h2 className="font-display text-xl text-ivory-50">Your Cart</h2>
            <p className="font-body text-xs text-ivory-300/60 mt-0.5">{cart?.items.length || 0} items</p>
          </div>
          <button onClick={closeCart} className="p-2 text-ivory-300/60 hover:text-gold-400 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-6">
          {!cart || cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <ShoppingBag size={48} className="text-charcoal-600" />
              <p className="font-body text-ivory-300/60">Your cart is empty</p>
              <Link to="/products" onClick={closeCart} className="btn-secondary text-xs py-2">
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {cart.items.map(item => (
                <div key={item.id} className="flex gap-4 pb-4 border-b border-charcoal-700">
                  <div className="w-16 h-16 bg-charcoal-800 flex-shrink-0 overflow-hidden">
                    {item.product.imageUrl ? (
                      <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag size={20} className="text-charcoal-600" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-sm text-ivory-100 font-medium truncate">{item.product.name}</p>
                    <p className="font-body text-xs text-gold-400 mt-0.5">R {item.product.price.toFixed(2)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => handleUpdate(item.productId, item.quantity - 1)}
                        className="w-6 h-6 border border-charcoal-600 flex items-center justify-center text-ivory-300 hover:border-gold-400 hover:text-gold-400 transition-colors">
                        <Minus size={12} />
                      </button>
                      <span className="font-mono text-sm text-ivory-100 w-6 text-center">{item.quantity}</span>
                      <button onClick={() => handleUpdate(item.productId, item.quantity + 1)}
                        className="w-6 h-6 border border-charcoal-600 flex items-center justify-center text-ivory-300 hover:border-gold-400 hover:text-gold-400 transition-colors">
                        <Plus size={12} />
                      </button>
                      <button onClick={() => handleRemove(item.productId)} className="ml-auto text-ivory-300/40 hover:text-red-400 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart && cart.items.length > 0 && (
          <div className="p-6 border-t border-charcoal-700">
            <div className="flex justify-between items-center mb-4">
              <span className="font-body text-sm text-ivory-300/80">Subtotal</span>
              <span className="font-display text-lg text-gold-400">R {cartTotal.toFixed(2)}</span>
            </div>
            <Link to="/checkout" onClick={closeCart} className="btn-primary w-full text-center block">
              Proceed to Checkout
            </Link>
            <Link to="/products" onClick={closeCart} className="block text-center mt-3 font-body text-xs text-ivory-300/60 hover:text-gold-400 transition-colors">
              Continue Shopping
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
