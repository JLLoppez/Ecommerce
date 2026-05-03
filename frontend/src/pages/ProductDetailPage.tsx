import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, Download, ChevronRight, Star, Package, ArrowLeft } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem, openCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api.get(`/products/${slug}`)
      .then(r => setProduct(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAdd = async () => {
    if (!user) { toast.error('Please sign in to add to cart'); return; }
    if (!product) return;
    setAdding(true);
    try {
      await addItem(product.id, qty);
      toast.success(`${product.name} added to cart`);
      openCart();
    } catch {
      toast.error('Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <main id="main-content" aria-busy="true" aria-label="Loading product" className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="aspect-square skeleton" />
          <div className="space-y-5">
            <div className="h-4 skeleton w-1/4" />
            <div className="h-10 skeleton w-3/4" />
            <div className="h-8 skeleton w-1/3" />
            <div className="h-20 skeleton w-full" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main id="main-content" className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-snow-50">Product not found</h1>
        <Link to="/products" className="btn-secondary mt-8 inline-flex">← Back to shop</Link>
      </main>
    );
  }

  const inStock = product.type === 'DIGITAL' || product.stock > 0;

  return (
    <main id="main-content" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 page-enter">

      {/* BREADCRUMB */}
      <nav aria-label="Breadcrumb" className="mb-8">
        <ol className="flex items-center gap-2 font-mono text-xs text-snow-300/40" role="list">
          <li><Link to="/" className="hover:text-lime-400 transition-colors">Home</Link></li>
          <li aria-hidden="true"><ChevronRight size={12} /></li>
          <li><Link to="/products" className="hover:text-lime-400 transition-colors">Products</Link></li>
          <li aria-hidden="true"><ChevronRight size={12} /></li>
          <li aria-current="page" className="text-snow-300/70 truncate max-w-[200px]">{product.name}</li>
        </ol>
      </nav>

      <Link to="/products" className="btn-ghost text-xs mb-8 inline-flex pl-0">
        <ArrowLeft size={14} aria-hidden="true" /> Back to shop
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">

        {/* IMAGE */}
        <div className="relative aspect-square bg-void-800 border border-void-700 overflow-hidden rounded-2xl">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={`${product.name} — product image`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center" aria-hidden="true">
              <Package size={64} className="text-void-600" />
            </div>
          )}
          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2" aria-hidden="true">
            {product.featured && <span className="badge badge-lime"><Star size={9} fill="currentColor" /> Featured</span>}
            {product.type === 'DIGITAL' && <span className="badge badge-arc"><Download size={9} /> Digital</span>}
          </div>
        </div>

        {/* INFO */}
        <div>
          <p className="font-mono text-xs text-volt-400/70 uppercase tracking-widest mb-3">{product.category.name}</p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-snow-50 leading-tight">{product.name}</h1>

          {/* Price */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-4xl font-bold text-lime-400" aria-label={`Price: R ${product.price.toFixed(2)}`}>
              R {product.price.toFixed(2)}
            </span>
            {product.type === 'DIGITAL' && (
              <span className="font-body text-sm text-snow-300/50">one-time purchase</span>
            )}
          </div>

          {/* Stock */}
          <p
            className={`mt-3 font-mono text-xs uppercase tracking-wider ${inStock ? 'text-lime-400' : 'text-coral-400'}`}
            aria-label={inStock ? 'In stock' : 'Out of stock'}
          >
            {product.type === 'DIGITAL' ? '● Always available' : inStock ? `● ${product.stock} in stock` : '● Out of stock'}
          </p>

          {/* Description */}
          <p className="mt-6 font-body text-sm text-snow-300/70 leading-relaxed">{product.description}</p>

          {/* Quantity + Add */}
          {product.type === 'PHYSICAL' && inStock && (
            <div className="mt-8 flex items-center gap-4">
              <div
                className="flex items-center border border-void-600"
                role="group"
                aria-label="Select quantity"
              >
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-12 flex items-center justify-center text-snow-300 hover:text-lime-400 transition-colors hover:bg-void-700 min-h-[44px] rounded-lg"
                >
                  −
                </button>
                <span
                  aria-label={`Quantity: ${qty}`}
                  className="w-12 text-center font-mono text-sm text-snow-100"
                >
                  {qty}
                </span>
                <button
                  onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-12 flex items-center justify-center text-snow-300 hover:text-lime-400 transition-colors hover:bg-void-700 min-h-[44px] rounded-lg"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handleAdd}
            disabled={!inStock || adding}
            aria-busy={adding}
            aria-label={!inStock ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
            className="btn-primary w-full mt-6"
          >
            {adding ? (
              <><span className="w-4 h-4 border-2 border-void-950/30 border-t-void-950 rounded-full animate-spin" aria-hidden="true" /> Adding…</>
            ) : !inStock ? 'Out of Stock' : (
              <>{product.type === 'DIGITAL' ? <Download size={16} aria-hidden="true" /> : <ShoppingBag size={16} aria-hidden="true" />}
              {product.type === 'DIGITAL' ? 'Buy & Download' : 'Add to Cart'}</>
            )}
          </button>
        </div>
      </div>
    </main>
  );
}
