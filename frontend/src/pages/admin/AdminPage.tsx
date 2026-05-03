import { useState, useEffect, useId } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingBag, Users,
  TrendingUp, Plus, Pencil, Trash2, Search,
  ArrowUpDown, ChevronLeft, ChevronRight, AlertTriangle,
} from 'lucide-react';
import api from '../../api/client';

/* ── SIDEBAR ── */
const NAV = [
  { to: '/admin',           icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/products',  icon: Package,          label: 'Products' },
  { to: '/admin/orders',    icon: ShoppingBag,      label: 'Orders' },
  { to: '/admin/users',     icon: Users,            label: 'Users' },
];

function AdminSidebar() {
  const { pathname } = useLocation();
  return (
    <aside aria-label="Admin navigation" className="w-56 bg-void-900 border-r border-void-700 flex-shrink-0 hidden md:flex flex-col">
      <div className="p-5 border-b border-void-700">
        <p className="font-mono text-xs text-volt-400 uppercase tracking-widest">Admin Panel</p>
      </div>
      <nav className="flex-1 py-3">
        <ul role="list">
          {NAV.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <Link
                to={to}
                aria-current={pathname === to ? 'page' : undefined}
                className={`flex items-center gap-3 px-5 py-3 min-h-[44px] font-body text-sm transition-colors ${
                  pathname === to
                    ? 'text-lime-400 bg-void-800 border-r-2 border-lime-400'
                    : 'text-snow-300/60 hover:text-snow-100 hover:bg-void-800'
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

/* ── STAT CARD ── */
interface StatProps { label: string; value: string | number; delta?: string; positive?: boolean; }
function StatCard({ label, value, delta, positive }: StatProps) {
  return (
    <div className="bg-void-800 border border-void-700 p-5 rounded-xl">
      <p className="font-mono text-xs text-snow-300/45 uppercase tracking-widest mb-3">{label}</p>
      <p className="font-display text-3xl font-bold text-snow-50">{value}</p>
      {delta && (
        <p className={`font-mono text-xs mt-2 ${positive ? 'text-lime-400' : 'text-coral-400'}`}>
          {positive ? '↑' : '↓'} {delta} vs last month
        </p>
      )}
    </div>
  );
}

/* ── DASHBOARD HOME ── */
function AdminHome() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(r => setStats(r.data))
      .catch(() => setStats({ revenue: 48250, orders: 142, products: 38, users: 1204 }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main id="main-content" className="p-8 flex-1 overflow-y-auto">
      <h1 className="font-display text-3xl font-bold text-snow-50 mb-8">Dashboard</h1>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" aria-busy="true" aria-label="Loading stats">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-void-800 border border-void-700 p-5 h-28" aria-hidden="true">
              <div className="skeleton h-3 w-1/2 mb-4" /><div className="skeleton h-8 w-2/3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10" aria-label="Store statistics">
          <StatCard label="Revenue (ZAR)" value={`R ${(stats.revenue || 48250).toLocaleString()}`} delta="12%" positive />
          <StatCard label="Total Orders"  value={stats.orders || 142}   delta="8%"  positive />
          <StatCard label="Products"      value={stats.products || 38} />
          <StatCard label="Customers"     value={stats.users || 1204}    delta="15%" positive />
        </div>
      )}

      {/* Recent orders preview */}
      <section aria-labelledby="recent-heading">
        <h2 id="recent-heading" className="font-display text-xl font-bold text-snow-50 mb-4 flex items-center gap-3">
          <TrendingUp size={18} className="text-volt-400" aria-hidden="true" />
          Recent Activity
        </h2>
        <div className="bg-void-800 border border-void-700 overflow-hidden rounded-xl">
          <div className="overflow-x-auto">
            <table className="w-full" aria-label="Recent orders">
              <thead>
                <tr className="border-b border-void-700">
                  {['Order ID', 'Customer', 'Amount', 'Status', 'Date'].map(h => (
                    <th key={h} scope="col" className="px-5 py-3.5 text-left font-mono text-[10px] text-snow-300/40 uppercase tracking-widest font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-void-700/50">
                {[
                  { id: 'A1B2C3D4', customer: 'Aisha Patel',   amount: 'R 1,748', status: 'PAID',      date: '3 May 2026' },
                  { id: 'E5F6G7H8', customer: 'James van Wyk', amount: 'R 449',   status: 'DELIVERED', date: '2 May 2026' },
                  { id: 'I9J0K1L2', customer: 'Sara Müller',   amount: 'R 299',   status: 'SHIPPED',   date: '1 May 2026' },
                  { id: 'M3N4O5P6', customer: 'Lebo Mokoena',  amount: 'R 2,199', status: 'PENDING',   date: '30 Apr 2026' },
                ].map(row => (
                  <tr key={row.id} className="hover:bg-void-700/30 transition-colors">
                    <td className="px-5 py-4 font-mono text-xs text-snow-300/60">#{row.id}</td>
                    <td className="px-5 py-4 font-body text-sm text-snow-200">{row.customer}</td>
                    <td className="px-5 py-4 font-mono text-sm text-lime-400">{row.amount}</td>
                    <td className="px-5 py-4">
                      <span className={`badge ${
                        row.status === 'PAID' ? 'badge-arc' :
                        row.status === 'DELIVERED' ? 'badge-lime' :
                        row.status === 'SHIPPED' ? 'badge-volt' :
                        'badge-coral'
                      }`}>{row.status}</span>
                    </td>
                    <td className="px-5 py-4 font-body text-xs text-snow-300/45">{row.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ── PRODUCTS ADMIN ── */
type SortField = 'name' | 'price' | 'stock' | 'createdAt';
type SortDir   = 'asc' | 'desc';

function AdminProducts() {
  const searchId = useId();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [page, setPage]         = useState(1);
  const [total, setTotal]       = useState(0);
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDir, setSortDir]     = useState<SortDir>('desc');
  const [deleting, setDeleting]   = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const PER_PAGE = 10;

  const fetchProducts = () => {
    setLoading(true);
    const q = new URLSearchParams({ search, page: String(page), limit: String(PER_PAGE), sort: sortField, dir: sortDir });
    api.get(`/admin/products?${q}`)
      .then(r => { setProducts(r.data.products); setTotal(r.data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, [search, page, sortField, sortDir]);

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      await api.delete(`/admin/products/${id}`);
      setProducts(prev => prev.filter(p => p.id !== id));
      setTotal(t => t - 1);
    } catch {
    } finally {
      setDeleting(null);
      setConfirmDelete(null);
    }
  };

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <main id="main-content" className="p-8 flex-1 overflow-y-auto">
      {/* Delete confirmation dialog */}
      {confirmDelete && (
        <>
          <div className="fixed inset-0 z-50 bg-void-950/80 backdrop-blur-sm" aria-hidden="true" />
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="del-title"
            aria-describedby="del-desc"
            className="fixed inset-0 z-60 flex items-center justify-center p-4"
          >
            <div className="bg-void-800 border border-void-600 p-8 max-w-sm w-full rounded-2xl">
              <div className="flex items-start gap-4 mb-6">
                <AlertTriangle size={20} className="text-coral-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 id="del-title" className="font-display text-xl font-bold text-snow-50">Delete Product?</h2>
                  <p id="del-desc" className="font-body text-sm text-snow-300/60 mt-2">
                    This action cannot be undone. The product will be permanently removed from the store.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="btn-secondary flex-1"
                  autoFocus
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(confirmDelete)}
                  disabled={!!deleting}
                  aria-busy={!!deleting}
                  className="btn-danger flex-1"
                >
                  {deleting ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <h1 className="font-display text-3xl font-bold text-snow-50">Products</h1>
        <Link to="/admin/products/new" className="btn-primary">
          <Plus size={15} aria-hidden="true" /> Add Product
        </Link>
      </div>

      {/* Search */}
      <div className="mb-6">
        <label htmlFor={searchId} className="input-label">Search products</label>
        <div className="relative max-w-md">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-snow-300/35 pointer-events-none" aria-hidden="true" />
          <input
            id={searchId}
            type="search"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name…"
            className="input-field pl-11"
            aria-label="Search products"
          />
        </div>
      </div>

      {/* Status */}
      <p aria-live="polite" aria-atomic="true" className="font-mono text-xs text-snow-300/40 mb-4">
        {loading ? 'Loading…' : `${total} product${total !== 1 ? 's' : ''}${search ? ` matching "${search}"` : ''}`}
      </p>

      {/* Table */}
      <div className="bg-void-800 border border-void-700 overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full" aria-label="Products table" aria-busy={loading}>
            <thead>
              <tr className="border-b border-void-700">
                {[
                  { label: 'Product',  field: 'name' as SortField },
                  { label: 'Price',    field: 'price' as SortField },
                  { label: 'Stock',    field: 'stock' as SortField },
                  { label: 'Type',     field: null },
                  { label: 'Created',  field: 'createdAt' as SortField },
                  { label: 'Actions',  field: null },
                ].map(({ label, field }) => (
                  <th key={label} scope="col" className="px-5 py-4 text-left">
                    {field ? (
                      <button
                        onClick={() => handleSort(field)}
                        aria-label={`Sort by ${label} ${sortField === field ? (sortDir === 'asc' ? 'descending' : 'ascending') : 'ascending'}`}
                        className="flex items-center gap-1.5 font-mono text-[10px] text-snow-300/45 uppercase tracking-widest hover:text-snow-200 transition-colors min-h-[44px]"
                      >
                        {label}
                        <ArrowUpDown
                          size={10}
                          aria-hidden="true"
                          className={sortField === field ? 'text-volt-400' : ''}
                        />
                        {sortField === field && (
                          <span className="sr-only">({sortDir === 'asc' ? 'ascending' : 'descending'})</span>
                        )}
                      </button>
                    ) : (
                      <span className="font-mono text-[10px] text-snow-300/45 uppercase tracking-widest">{label}</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-void-700/50">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} aria-hidden="true">
                    {[...Array(6)].map((__, j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="skeleton h-4 rounded-sm" style={{ width: `${[60, 30, 20, 25, 40, 50][j]}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : products.map(product => (
                <tr key={product.id} className="hover:bg-void-700/30 transition-colors group">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-void-700 border border-void-600 flex-shrink-0 flex items-center justify-center rounded-lg">
                        <Package size={14} className="text-void-500" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-body text-sm font-semibold text-snow-100 line-clamp-1">{product.name}</p>
                        <p className="font-mono text-[10px] text-snow-300/40">{product.category?.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-mono text-sm text-lime-400">R {product.price?.toFixed(2)}</td>
                  <td className="px-5 py-4">
                    {product.type === 'DIGITAL' ? (
                      <span className="font-mono text-xs text-arc-400">∞</span>
                    ) : (
                      <span className={`font-mono text-sm ${product.stock === 0 ? 'text-coral-400' : product.stock < 5 ? 'text-volt-400' : 'text-snow-200'}`}>
                        {product.stock}
                        {product.stock === 0 && <span className="sr-only"> — out of stock</span>}
                        {product.stock > 0 && product.stock < 5 && <span className="sr-only"> — low stock</span>}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`badge ${product.type === 'DIGITAL' ? 'badge-arc' : 'badge-volt'}`}>
                      {product.type}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-body text-xs text-snow-300/45">
                    {new Date(product.createdAt).toLocaleDateString('en-ZA')}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/admin/products/${product.id}/edit`}
                        aria-label={`Edit ${product.name}`}
                        className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-snow-300/40 hover:text-volt-400 transition-colors"
                      >
                        <Pencil size={14} aria-hidden="true" />
                      </Link>
                      <button
                        onClick={() => setConfirmDelete(product.id)}
                        aria-label={`Delete ${product.name}`}
                        disabled={deleting === product.id}
                        className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-snow-300/40 hover:text-coral-400 transition-colors disabled:opacity-40"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-void-700" role="navigation" aria-label="Table pagination">
            <p className="font-mono text-xs text-snow-300/40">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                aria-label="Previous page"
                className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center bg-void-700 border border-void-600 text-snow-200 hover:text-lime-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={15} aria-hidden="true" />
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                aria-label="Next page"
                className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center bg-void-700 border border-void-600 text-snow-200 hover:text-lime-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

/* ── ADMIN ROOT ── */
export default function AdminPage() {
  return (
    <div className="flex flex-1 min-h-[calc(100vh-64px)]">
      <AdminSidebar />
      <Routes>
        <Route index element={<AdminHome />} />
        <Route path="products" element={<AdminProducts />} />
        {/* Additional routes: orders, users */}
      </Routes>
    </div>
  );
}
