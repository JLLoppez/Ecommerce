import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, Trash2, Plus, Minus, Package } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, total } = useCart();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const firstFocusableRef = useRef<HTMLElement | null>(null);

  // Focus management: when drawer opens, focus the close button
  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isOpen]);

  // Focus trap inside drawer
  useEffect(() => {
    if (!isOpen) return;
    const drawer = drawerRef.current;
    if (!drawer) return;

    const focusable = drawer.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    firstFocusableRef.current = first;

    const trapFocus = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };

    document.addEventListener('keydown', trapFocus);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('keydown', trapFocus);
      document.removeEventListener('keydown', onEscape);
    };
  }, [isOpen, closeCart, items]);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* BACKDROP */}
      <div
        className="fixed inset-0 z-[60] bg-void-950/80 backdrop-blur-sm animate-fade-in"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* DRAWER */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Shopping cart, ${items.length} item${items.length !== 1 ? 's' : ''}`}
        className="fixed right-0 top-0 bottom-0 z-[70] w-full max-w-md bg-void-900 border-l border-void-700 flex flex-col animate-slide-right shadow-2xl rounded-l-2xl"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-void-700">
          <div className="flex items-center gap-3">
            <ShoppingBag size={18} className="text-lime-400" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-snow-50">
              Your Cart
            </h2>
            {/* Live region — announces item count changes */}
            <span
              aria-live="polite"
              aria-atomic="true"
              className="badge badge-lime font-mono"
            >
              {items.length}
            </span>
          </div>
          <button
            ref={closeButtonRef}
            onClick={closeCart}
            aria-label="Close shopping cart"
            className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-snow-300/50 hover:text-coral-400 transition-colors hover:bg-void-800"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* ITEMS */}
        <div
          className="flex-1 overflow-y-auto px-6 py-4"
          role="list"
          aria-label="Cart items"
        >
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-16 gap-5">
              <Package size={48} className="text-void-600" aria-hidden="true" />
              <div>
                <p className="font-display text-xl font-bold text-snow-100">Your cart is empty</p>
                <p className="font-body text-sm text-snow-300/50 mt-2">Add some items to get started</p>
              </div>
              <Link to="/products" onClick={closeCart} className="btn-primary mt-2">
                Browse Products
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-void-800" aria-label="Cart items list">
              {items.map(item => (
                <li
                  key={item.id}
                  role="listitem"
                  aria-label={`${item.product.name}, quantity ${item.quantity}, R ${(item.product.price * item.quantity).toFixed(2)}`}
                  className="flex gap-4 py-5"
                >
                  {/* Thumbnail */}
                  <div className="w-16 h-16 bg-void-800 border border-void-700 flex-shrink-0 overflow-hidden rounded-lg" aria-hidden="true">
                    {item.product.imageUrl ? (
                      <img src={item.product.imageUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Package size={24} className="text-void-600 m-auto mt-4" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-sm font-semibold text-snow-100 line-clamp-2 leading-snug">
                      {item.product.name}
                    </p>
                    <p className="font-display text-base font-bold text-lime-400 mt-1">
                      R {(item.product.price * item.quantity).toFixed(2)}
                    </p>

                    {/* Quantity controls */}
                    <div
                      className="flex items-center gap-2 mt-3"
                      role="group"
                      aria-label={`Quantity for ${item.product.name}`}
                    >
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease quantity of ${item.product.name}`}
                        className="w-8 h-8 min-h-[44px] min-w-[44px] flex items-center justify-center bg-void-800 hover:bg-void-700 border border-void-600 text-snow-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed rounded-md"
                      >
                        <Minus size={12} aria-hidden="true" />
                      </button>
                      <span
                        aria-label={`Quantity: ${item.quantity}`}
                        className="font-mono text-sm text-snow-100 w-8 text-center"
                      >
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.product.name}`}
                        className="w-8 h-8 min-h-[44px] min-w-[44px] flex items-center justify-center bg-void-800 hover:bg-void-700 border border-void-600 text-snow-200 transition-colors"
                      >
                        <Plus size={12} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.product.name} from cart`}
                    className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-snow-300/30 hover:text-coral-400 transition-colors self-start"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* FOOTER — totals & checkout */}
        {items.length > 0 && (
          <div className="border-t border-void-700 px-6 py-6 space-y-4 bg-void-900">
            {/* Subtotal */}
            <div className="flex justify-between items-center">
              <span className="font-body text-sm text-snow-300/60">Subtotal</span>
              <span className="font-display text-xl font-bold text-lime-400">
                R {total.toFixed(2)}
              </span>
            </div>
            <p className="font-body text-xs text-snow-300/40">Shipping and taxes calculated at checkout</p>

            {/* Checkout CTA */}
            <Link
              to="/checkout"
              onClick={closeCart}
              className="btn-primary w-full justify-center"
              aria-label={`Proceed to checkout, total R ${total.toFixed(2)}`}
            >
              Checkout · R {total.toFixed(2)}
            </Link>
            <button
              onClick={closeCart}
              className="btn-ghost w-full justify-center text-xs"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
