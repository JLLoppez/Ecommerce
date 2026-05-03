import { useState, useEffect, useId } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/products/ProductCard';
import api from '../api/client';
import { Product, Category } from '../types';

type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'featured';

const SORT_LABELS: Record<SortOption, string> = {
  newest:     'Newest first',
  price_asc:  'Price: low to high',
  price_desc: 'Price: high to low',
  featured:   'Featured first',
};

export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const searchId = useId();
  const sortId   = useId();
  const statusId = useId();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState(params.get('q') || '');
  const [sort, setSort]     = useState<SortOption>('newest');
  const [type, setType]     = useState(params.get('type') || '');
  const [catId, setCatId]   = useState(params.get('category') || '');

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await api.get('/categories');
      setCategories(data);
    };
    fetchCategories().catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const query = new URLSearchParams();
    if (search) query.set('q', search);
    if (type)   query.set('type', type);
    if (catId)  query.set('category', catId);
    if (params.get('featured')) query.set('featured', 'true');
    query.set('sort', sort);
    query.set('limit', '20');

    api.get(`/products?${query}`)
      .then(r => { setProducts(r.data.products); setTotal(r.data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, sort, type, catId, params]);

  const clearFilters = () => {
    setSearch(''); setType(''); setCatId('');
    setParams({});
  };

  const hasFilters = search || type || catId;

  return (
    <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 page-enter">

      {/* PAGE HEADER */}
      <header className="mb-10">
        <div className="accent-divider mb-4" aria-hidden="true" />
        <h1 className="section-title">
          {params.get('featured') === 'true' ? 'Featured Products'
           : type === 'DIGITAL'             ? 'Digital Products'
           : 'All Products'}
        </h1>
        {/* Live region for result count */}
        <p
          id={statusId}
          aria-live="polite"
          aria-atomic="true"
          className="font-mono text-xs text-snow-300/50 mt-3"
        >
          {loading ? 'Loading…' : `${total} product${total !== 1 ? 's' : ''} found`}
        </p>
      </header>

      {/* FILTERS */}
      <section aria-label="Product filters" className="mb-8">
        <div className="flex flex-wrap gap-3 items-end">

          {/* SEARCH */}
          <div className="flex-1 min-w-[220px]">
            <label htmlFor={searchId} className="input-label">Search</label>
            <div className="relative">
              <Search
                size={15}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-snow-300/40 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search products…"
                aria-label="Search products"
                aria-controls={statusId}
                className="input-field pl-11"
              />
            </div>
          </div>

          {/* SORT */}
          <div className="min-w-[180px]">
            <label htmlFor={sortId} className="input-label">Sort by</label>
            <select
              id={sortId}
              value={sort}
              onChange={e => setSort(e.target.value as SortOption)}
              aria-label="Sort products by"
              className="input-field appearance-none cursor-pointer"
            >
              {(Object.entries(SORT_LABELS) as [SortOption, string][]).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>

          {/* TYPE FILTER */}
          <fieldset className="min-w-[200px]">
            <legend className="input-label">Product type</legend>
            <div className="flex gap-2" role="group">
              {[
                { val: '',         label: 'All' },
                { val: 'PHYSICAL', label: 'Physical' },
                { val: 'DIGITAL',  label: 'Digital' },
              ].map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => setType(val)}
                  aria-pressed={type === val}
                  className={`px-4 py-2.5 min-h-[44px] font-body text-xs font-semibold uppercase tracking-wider border transition-all duration-200 ${
                    type === val
                      ? 'bg-volt-500 border-volt-500 text-white'
                      : 'bg-transparent border-void-600 text-snow-300/60 hover:border-volt-500/50 hover:text-snow-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* CLEAR */}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="btn-ghost text-coral-400 hover:text-coral-300 min-h-[44px] flex items-center gap-1.5"
              aria-label="Clear all filters"
            >
              <X size={14} aria-hidden="true" /> Clear
            </button>
          )}
        </div>
      </section>

      {/* PRODUCT GRID */}
      <section aria-label="Product results" aria-busy={loading}>
        {loading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            aria-label="Loading products"
          >
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-void-800 border border-void-700" aria-hidden="true">
                <div className="aspect-square skeleton" />
                <div className="p-4 space-y-3">
                  <div className="h-2.5 skeleton w-1/3" />
                  <div className="h-4 skeleton w-3/4" />
                  <div className="h-6 skeleton w-1/4 mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24">
            <SlidersHorizontal size={48} className="text-void-600 mx-auto mb-5" aria-hidden="true" />
            <p className="font-display text-2xl font-bold text-snow-100">No products found</p>
            <p className="font-body text-sm text-snow-300/50 mt-2">Try adjusting your filters or search terms</p>
            <button onClick={clearFilters} className="btn-secondary mt-6">Clear Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
