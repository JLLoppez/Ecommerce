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

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) { toast.error('Please sign in to add to cart'); return; }
    try {
      await addItem(product.id);
      toast.success(`${product.name} added to cart`);
      openCart();
    } catch {
      toast.error('Failed to add to cart');
    }
  };

  const inStock = product.type === 'DIGITAL' || product.stock > 0;

  return (
    <Link to={`/products/${product.slug}`} className="group card block overflow-hidden animate-fade-in">
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-charcoal-700">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package size={40} className="text-charcoal-600" />
          </div>
        )}
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {product.featured && (
            <span className="status-badge bg-gold-400 text-charcoal-950 gap-1">
              <Star size={9} fill="currentColor" /> Featured
            </span>
          )}
          {product.type === 'DIGITAL' && (
            <span className="status-badge bg-charcoal-800 border border-gold-400/40 text-gold-400 gap-1">
              <Download size={9} /> Digital
            </span>
          )}
        </div>
        {!inStock && (
          <div className="absolute inset-0 bg-charcoal-950/70 flex items-center justify-center">
            <span className="font-body text-xs text-ivory-300/60 uppercase tracking-widest">Out of Stock</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="font-body text-[10px] text-gold-400/70 uppercase tracking-widest mb-1">{product.category.name}</p>
        <h3 className="font-body text-sm text-ivory-100 font-medium line-clamp-2 group-hover:text-ivory-50 transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center justify-between mt-3">
          <span className="font-display text-lg text-gold-400">R {product.price.toFixed(2)}</span>
          <button
            onClick={handleAddToCart}
            disabled={!inStock}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-charcoal-700 hover:bg-gold-400 border border-charcoal-600 hover:border-gold-400 text-ivory-200 hover:text-charcoal-950 transition-all duration-200 text-xs font-body font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingBag size={12} />
            Add
          </button>
        </div>
      </div>
    </Link>
  );
}
