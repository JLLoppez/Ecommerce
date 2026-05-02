import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, Download, Package, ArrowLeft, Check } from 'lucide-react';
import { Product } from '../types';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem, openCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    if (!slug) return;
    api.get(`/products/${slug}`)
      .then(r => setProduct(r.data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAdd = async () => {
    if (!user) { toast.error('Please sign in first'); return; }
    try {
      await addItem(product!.id, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
      openCart();
    } catch { toast.error('Could not add to cart'); }
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="aspect-square bg-charcoal-800" />
        <div className="space-y-4">
          <div className="h-6 bg-charcoal-800 rounded w-1/3" />
          <div className="h-10 bg-charcoal-800 rounded w-3/4" />
          <div className="h-4 bg-charcoal-800 rounded w-full" />
          <div className="h-4 bg-charcoal-800 rounded w-5/6" />
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="max-w-7xl mx-auto px-4 py-24 text-center">
      <p className="font-display text-3xl text-ivory-300/40">Product not found</p>
      <Link to="/products" className="btn-primary mt-6 inline-block">Back to Shop</Link>
    </div>
  );

  const inStock = product.type === 'DIGITAL' || product.stock > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 page-enter">
      <Link to="/products" className="inline-flex items-center gap-2 font-body text-sm text-ivory-300/60 hover:text-gold-400 transition-colors mb-8">
        <ArrowLeft size={14} /> Back to Products
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
        {/* Image */}
        <div className="relative aspect-square bg-charcoal-800 overflow-hidden">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package size={64} className="text-charcoal-600" />
            </div>
          )}
          {product.type === 'DIGITAL' && (
            <div className="absolute top-4 left-4 status-badge bg-gold-400/20 border border-gold-400/40 text-gold-400 gap-1">
              <Download size={10} /> Digital Download
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div>
            <Link to={`/products?category=${product.category.slug}`}
              className="font-body text-xs text-gold-400 tracking-widest uppercase hover:text-gold-300 transition-colors">
              {product.category.name}
            </Link>
            <h1 className="font-display text-3xl md:text-4xl text-ivory-50 mt-2 leading-tight">{product.name}</h1>
            <div className="gold-divider mt-4" />
            <p className="font-body text-sm text-ivory-300/70 leading-relaxed mt-4">{product.description}</p>
          </div>

          <div className="mt-8 pt-6 border-t border-charcoal-700">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-4xl text-gold-400">R {product.price.toFixed(2)}</span>
              <span className="font-body text-xs text-ivory-300/50">ZAR</span>
            </div>

            {product.type === 'PHYSICAL' && (
              <p className={`font-body text-xs mt-2 ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </p>
            )}
            {product.type === 'DIGITAL' && (
              <p className="font-body text-xs mt-2 text-green-400">Available immediately after purchase</p>
            )}
          </div>

          {/* Quantity + Add */}
          <div className="mt-6 flex flex-col gap-4">
            {product.type === 'PHYSICAL' && (
              <div className="flex items-center gap-4">
                <span className="font-body text-xs text-ivory-300/60 uppercase tracking-wide">Qty</span>
                <div className="flex items-center border border-charcoal-600">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-9 h-9 flex items-center justify-center text-ivory-300 hover:text-gold-400 hover:bg-charcoal-700 transition-colors">−</button>
                  <span className="w-10 text-center font-mono text-sm text-ivory-100">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="w-9 h-9 flex items-center justify-center text-ivory-300 hover:text-gold-400 hover:bg-charcoal-700 transition-colors">+</button>
                </div>
              </div>
            )}

            <button onClick={handleAdd} disabled={!inStock || !user} className="btn-primary flex items-center justify-center gap-2">
              {added ? <><Check size={16} /> Added!</> : <><ShoppingBag size={16} /> {inStock ? 'Add to Cart' : 'Out of Stock'}</>}
            </button>

            {!user && (
              <p className="font-body text-xs text-ivory-300/50 text-center">
                <Link to="/login" className="text-gold-400 hover:underline">Sign in</Link> to purchase
              </p>
            )}
          </div>

          {/* Details */}
          <div className="mt-8 pt-6 border-t border-charcoal-700 space-y-2">
            <div className="flex justify-between">
              <span className="font-body text-xs text-ivory-300/50 uppercase tracking-wide">Type</span>
              <span className="font-body text-xs text-ivory-200">{product.type === 'DIGITAL' ? 'Digital Download' : 'Physical Product'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-body text-xs text-ivory-300/50 uppercase tracking-wide">Category</span>
              <span className="font-body text-xs text-ivory-200">{product.category.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-body text-xs text-ivory-300/50 uppercase tracking-wide">Payment</span>
              <span className="font-body text-xs text-ivory-200">Stripe · PayFast</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
