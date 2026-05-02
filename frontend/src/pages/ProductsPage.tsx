import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Product, PaginatedProducts } from '../types';
import ProductCard from '../components/products/ProductCard';
import ProductFilters from '../components/products/ProductFilters';
import api from '../api/client';

const DEFAULT_FILTERS = { q: '', category: '', type: '', minPrice: '', maxPrice: '', featured: '', sort: 'createdAt' };

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<PaginatedProducts | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    type: searchParams.get('type') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    featured: searchParams.get('featured') || '',
    sort: searchParams.get('sort') || 'createdAt',
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
      params.set('page', String(page));
      params.set('limit', '12');
      const { data: res } = await api.get(`/products?${params}`);
      setData(res);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const updateFilter = (partial: Partial<typeof filters>) => {
    setFilters(f => ({ ...f, ...partial }));
    setPage(1);
  };

  const resetFilters = () => { setFilters(DEFAULT_FILTERS); setPage(1); };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 page-enter">
      {/* Header */}
      <div className="mb-8">
        <p className="font-body text-xs text-gold-400 tracking-widest uppercase mb-2">Collection</p>
        <h1 className="section-title">All Products</h1>
        {data && <p className="font-body text-sm text-ivory-300/60 mt-2">{data.pagination.total} products found</p>}
      </div>

      {/* Search bar */}
      <div className="relative mb-8">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ivory-300/40" />
        <input
          type="text"
          placeholder="Search products…"
          value={filters.q}
          onChange={e => updateFilter({ q: e.target.value })}
          className="input-field pl-10 py-3 text-sm"
        />
      </div>

      <div className="flex gap-8">
        {/* Filters */}
        <ProductFilters filters={filters} onChange={updateFilter} onReset={resetFilters} />

        {/* Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-charcoal-700" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-charcoal-700 rounded w-1/3" />
                    <div className="h-4 bg-charcoal-700 rounded w-3/4" />
                    <div className="h-5 bg-charcoal-700 rounded w-1/4 mt-3" />
                  </div>
                </div>
              ))}
            </div>
          ) : data && data.products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {data.products.map((p: Product) => <ProductCard key={p.id} product={p} />)}
              </div>

              {/* Pagination */}
              {data.pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn-secondary text-xs py-2 px-4 disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <span className="font-mono text-sm text-ivory-300/60">
                    {page} / {data.pagination.pages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(data.pagination.pages, p + 1))}
                    disabled={page === data.pagination.pages}
                    className="btn-secondary text-xs py-2 px-4 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <p className="font-display text-2xl text-ivory-300/40">No products found</p>
              <button onClick={resetFilters} className="btn-secondary text-xs py-2">Clear Filters</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
