import { useState, useEffect } from 'react';
import { Category } from '../../types';
import api from '../../api/client';
import { SlidersHorizontal, X } from 'lucide-react';

interface Filters {
  q: string;
  category: string;
  type: string;
  minPrice: string;
  maxPrice: string;
  featured: string;
  sort: string;
}

interface Props {
  filters: Filters;
  onChange: (f: Partial<Filters>) => void;
  onReset: () => void;
}

export default function ProductFilters({ filters, onChange, onReset }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    api.get('/products/categories').then(r => setCategories(r.data)).catch(() => {});
  }, []);

  const hasActive = filters.category || filters.type || filters.minPrice || filters.maxPrice || filters.featured;

  const panel = (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <p className="font-body text-xs text-gold-400 tracking-widest uppercase">Filters</p>
        {hasActive && (
          <button onClick={onReset} className="flex items-center gap-1 font-body text-xs text-ivory-300/60 hover:text-red-400 transition-colors">
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Sort */}
      <div>
        <p className="font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-2">Sort by</p>
        <select
          value={`${filters.sort}:${filters.sort === 'price' ? (filters.sort) : 'desc'}`}
          onChange={e => {
            const [sort] = e.target.value.split(':');
            onChange({ sort });
          }}
          className="input-field text-sm py-2"
        >
          <option value="createdAt:desc">Newest First</option>
          <option value="price:asc">Price: Low to High</option>
          <option value="price:desc">Price: High to Low</option>
          <option value="name:asc">Name A–Z</option>
        </select>
      </div>

      {/* Type */}
      <div>
        <p className="font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-2">Product Type</p>
        <div className="flex flex-col gap-2">
          {[['', 'All Types'], ['PHYSICAL', 'Physical'], ['DIGITAL', 'Digital']].map(([val, label]) => (
            <label key={val} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="type"
                value={val}
                checked={filters.type === val}
                onChange={() => onChange({ type: val })}
                className="accent-yellow-500"
              />
              <span className="font-body text-sm text-ivory-200 group-hover:text-gold-400 transition-colors">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div>
        <p className="font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-2">Category</p>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input type="radio" name="cat" value="" checked={filters.category === ''} onChange={() => onChange({ category: '' })} className="accent-yellow-500" />
            <span className="font-body text-sm text-ivory-200 group-hover:text-gold-400 transition-colors">All Categories</span>
          </label>
          {categories.map(cat => (
            <label key={cat.id} className="flex items-center gap-2 cursor-pointer group">
              <input type="radio" name="cat" value={cat.slug} checked={filters.category === cat.slug} onChange={() => onChange({ category: cat.slug })} className="accent-yellow-500" />
              <span className="font-body text-sm text-ivory-200 group-hover:text-gold-400 transition-colors">{cat.name}</span>
              {cat._count && <span className="ml-auto font-mono text-[10px] text-ivory-300/40">{cat._count.products}</span>}
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <p className="font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-2">Price Range (ZAR)</p>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={e => onChange({ minPrice: e.target.value })}
            className="input-field text-sm py-2 w-1/2"
            min="0"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={e => onChange({ maxPrice: e.target.value })}
            className="input-field text-sm py-2 w-1/2"
            min="0"
          />
        </div>
      </div>

      {/* Featured */}
      <div>
        <label className="flex items-center gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={filters.featured === 'true'}
            onChange={e => onChange({ featured: e.target.checked ? 'true' : '' })}
            className="accent-yellow-500 w-4 h-4"
          />
          <span className="font-body text-sm text-ivory-200 group-hover:text-gold-400 transition-colors">Featured only</span>
        </label>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <div className="md:hidden mb-4">
        <button onClick={() => setMobileOpen(!mobileOpen)} className="flex items-center gap-2 btn-secondary text-xs py-2">
          <SlidersHorizontal size={14} />
          {mobileOpen ? 'Hide Filters' : 'Show Filters'}
          {hasActive && <span className="w-2 h-2 bg-gold-400 rounded-full" />}
        </button>
        {mobileOpen && <div className="mt-4 p-4 bg-charcoal-800 border border-charcoal-700">{panel}</div>}
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:block w-56 flex-shrink-0">{panel}</div>
    </>
  );
}
