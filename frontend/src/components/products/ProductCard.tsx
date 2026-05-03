import { Link } from 'react-router-dom';
import { ShoppingBag, Download, Star, Package } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

interface Props { product: Product; }

export default function ProductCard({ product }: Props) {
  const { addItem, openCart } = useCart();
  const { user } = useAuth();

  const inStock = product.type === 'DIGITAL' || product.stock > 0;
  const price = `R\u00a0${product.price.toFixed(2)}`;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Please sign in to add to cart');
      return;
    }
    if (!inStock) return;
    try {
      await addItem(product.id);
      toast.success(`${product.name} added to cart`);
      openCart();
    } catch {
      toast.error('Failed to add to cart');
    }
  };

  return (
    <article
      aria-label={`${product.name}, ${price}${!inStock ? ', out of stock' : ''}`}
      className="group card-glow block animate-fade-in h-full rounded-lg overflow-hidden"
    >
      <Link
        to={`/products/${product.slug}`}
        className="block"
        tabIndex={0}
        aria-label={`View details for ${product.name}`}
      >
        {/* IMAGE */}
        <div className="relative aspect-square overflow-hidden bg-void-700 rounded-t-lg">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center" aria-hidden="true">
              <Package size={40} className="text-void-600" />
            </div>
          )}

          {/* BADGES */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5" aria-hidden="true">
            {product.featured && (
              <span className="badge badge-lime gap-1">
                <Star size={8} fill="currentColor" /> Featured
              </span>
            )}
            {product.type === 'DIGITAL' && (
              <span className="badge badge-arc gap-1">
                <Download size={8} /> Digital
              </span>
            )}
          </div>

          {/* OUT OF STOCK OVERLAY */}
          {!inStock && (
            <div
              className="absolute inset-0 bg-void-950/80 flex items-center justify-center"
              aria-hidden="true"
            >
              <span className="font-mono text-[10px] text-snow-300/50 uppercase tracking-widest border border-void-600 px-3 py-1">
                Out of Stock
              </span>
            </div>
          )}

          {/* HOVER OVERLAY CTA */}
          <div className="absolute inset-0 bg-gradient-to-t from-void-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4" aria-hidden="true">
            <span className="font-mono text-[10px] text-snow-200/70 uppercase tracking-wider">View Details →</span>
          </div>
        </div>

        {/* INFO */}
        <div className="p-4 rounded-b-lg">
          <p className="font-mono text-[9px] text-volt-400/70 uppercase tracking-widest mb-1" aria-hidden="true">
            {product.category.name}
          </p>
          <h3 className="font-body text-sm font-semibold text-snow-100 line-clamp-2 group-hover:text-snow-50 transition-colors leading-snug">
            {product.name}
          </h3>

          <div className="flex items-center justify-between mt-4 gap-2">
            {/* Price — screen reader gets full context from article label */}
            <span className="font-display text-xl font-bold text-lime-400" aria-hidden="true">
              {price}
            </span>

            <button
              onClick={handleAddToCart}
              disabled={!inStock}
              aria-label={
                !inStock
                  ? `${product.name} is out of stock`
                  : `Add ${product.name} to cart`
              }
              className="flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] min-w-[44px] bg-void-700 hover:bg-lime-400 border border-void-600 hover:border-lime-400 text-snow-200 hover:text-void-950 transition-all duration-200 text-xs font-body font-semibold disabled:opacity-35 disabled:cursor-not-allowed rounded-lg"
            >
              <ShoppingBag size={12} aria-hidden="true" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </div>
      </Link>
    </article>
  );
}
