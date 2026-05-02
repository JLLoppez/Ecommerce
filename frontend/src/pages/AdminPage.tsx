import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AdminStats, Order, Product, User, OrderStatus, Category } from '../types';
import api from '../api/client';
import toast from 'react-hot-toast';
import {
  LayoutDashboard, Package, ShoppingBag, Users, TrendingUp,
  Plus, Pencil, Trash2, Check, X, ChevronDown
} from 'lucide-react';

type Tab = 'overview' | 'products' | 'orders' | 'users';

const STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING: 'text-yellow-400', PAID: 'text-green-400', PROCESSING: 'text-blue-400',
  SHIPPED: 'text-purple-400', DELIVERED: 'text-gold-400', CANCELLED: 'text-red-400', REFUNDED: 'text-gray-400'
};

export default function AdminPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Product form
  const emptyForm = { name: '', description: '', price: '', stock: '', type: 'PHYSICAL', imageUrl: '', downloadUrl: '', categoryId: '', featured: false };
  const [productForm, setProductForm] = useState(emptyForm);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) navigate('/');
  }, [authLoading, user, isAdmin, navigate]);

  const fetchStats = useCallback(async () => {
    const [s, p, o, u, c] = await Promise.all([
      api.get('/admin/stats'), api.get('/admin/products'),
      api.get('/admin/orders'), api.get('/admin/users'),
      api.get('/products/categories'),
    ]);
    setStats(s.data); setProducts(p.data); setOrders(o.data); setUsers(u.data); setCategories(c.data);
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    setLoadingData(true);
    fetchStats().catch(() => toast.error('Failed to load admin data')).finally(() => setLoadingData(false));
  }, [isAdmin, fetchStats]);

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProductId) {
        await api.patch(`/admin/products/${editingProductId}`, productForm);
        toast.success('Product updated');
      } else {
        await api.post('/admin/products', productForm);
        toast.success('Product created');
      }
      setShowProductForm(false);
      setEditingProductId(null);
      setProductForm(emptyForm);
      const { data } = await api.get('/admin/products');
      setProducts(data);
    } catch { toast.error('Failed to save product'); }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    try { await api.delete(`/admin/products/${id}`); setProducts(p => p.filter(x => x.id !== id)); toast.success('Deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  const handleEditProduct = (p: Product) => {
    setProductForm({ name: p.name, description: p.description, price: String(p.price), stock: String(p.stock), type: p.type, imageUrl: p.imageUrl || '', downloadUrl: p.downloadUrl || '', categoryId: p.categoryId, featured: p.featured });
    setEditingProductId(p.id);
    setShowProductForm(true);
  };

  const handleUpdateOrderStatus = async (id: string, status: string) => {
    try { await api.patch(`/admin/orders/${id}/status`, { status }); setOrders(o => o.map(x => x.id === id ? { ...x, status: status as OrderStatus } : x)); }
    catch { toast.error('Failed to update status'); }
  };

  const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'products', label: 'Products', icon: Package },
    { key: 'orders',   label: 'Orders',   icon: ShoppingBag },
    { key: 'users',    label: 'Users',    icon: Users },
  ];

  if (authLoading || loadingData) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 page-enter">
      <div className="flex items-center gap-4 mb-8">
        <div>
          <h1 className="section-title">Admin Panel</h1>
          <p className="font-body text-xs text-ivory-300/50 mt-1">Welcome, {user?.name}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-charcoal-700 mb-8">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2.5 font-body text-sm transition-colors border-b-2 -mb-px ${tab === key ? 'border-gold-400 text-gold-400' : 'border-transparent text-ivory-300/60 hover:text-ivory-200'}`}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && stats && (
        <div className="space-y-8 animate-fade-in">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Revenue', value: `R ${stats.totalRevenue.toFixed(2)}`, icon: TrendingUp, color: 'text-gold-400' },
              { label: 'Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'text-blue-400' },
              { label: 'Products', value: stats.totalProducts, icon: Package, color: 'text-purple-400' },
              { label: 'Users', value: stats.totalUsers, icon: Users, color: 'text-green-400' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card p-5">
                <div className="flex items-center gap-3 mb-2">
                  <Icon size={16} className={color} />
                  <span className="font-body text-xs text-ivory-300/60 uppercase tracking-wide">{label}</span>
                </div>
                <p className={`font-display text-2xl ${color}`}>{value}</p>
              </div>
            ))}
          </div>

          <div>
            <h2 className="font-display text-xl text-ivory-50 mb-4">Recent Orders</h2>
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-charcoal-700">
                    {['Order ID', 'Customer', 'Total', 'Status', 'Date'].map(h => (
                      <th key={h} className="text-left px-4 py-3 font-body text-xs text-ivory-300/50 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((o: any) => (
                    <tr key={o.id} className="border-b border-charcoal-800 hover:bg-charcoal-700/30 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-ivory-300/60">#{o.id.slice(-8).toUpperCase()}</td>
                      <td className="px-4 py-3 font-body text-sm text-ivory-200">{o.user?.name || '—'}</td>
                      <td className="px-4 py-3 font-body text-sm text-gold-400">R {o.total.toFixed(2)}</td>
                      <td className="px-4 py-3"><span className={`font-mono text-xs uppercase ${STATUS_COLORS[o.status as OrderStatus]}`}>{o.status}</span></td>
                      <td className="px-4 py-3 font-body text-xs text-ivory-300/50">{new Date(o.createdAt).toLocaleDateString('en-ZA')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <p className="font-body text-sm text-ivory-300/60">{products.length} products</p>
            <button onClick={() => { setShowProductForm(true); setEditingProductId(null); setProductForm(emptyForm); }} className="btn-primary flex items-center gap-2 text-xs py-2">
              <Plus size={14} /> Add Product
            </button>
          </div>

          {/* Product Form */}
          {showProductForm && (
            <div className="card p-6 mb-6 animate-slide-up">
              <h3 className="font-display text-lg text-ivory-50 mb-4">{editingProductId ? 'Edit Product' : 'New Product'}</h3>
              <form onSubmit={handleProductSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1">Name *</label>
                  <input required className="input-field text-sm" value={productForm.name} onChange={e => setProductForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1">Description *</label>
                  <textarea required rows={3} className="input-field text-sm resize-none" value={productForm.description} onChange={e => setProductForm(f => ({ ...f, description: e.target.value }))} />
                </div>
                <div>
                  <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1">Price (ZAR) *</label>
                  <input required type="number" step="0.01" min="0" className="input-field text-sm" value={productForm.price} onChange={e => setProductForm(f => ({ ...f, price: e.target.value }))} />
                </div>
                <div>
                  <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1">Stock</label>
                  <input type="number" min="0" className="input-field text-sm" value={productForm.stock} onChange={e => setProductForm(f => ({ ...f, stock: e.target.value }))} />
                </div>
                <div>
                  <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1">Type</label>
                  <select className="input-field text-sm" value={productForm.type} onChange={e => setProductForm(f => ({ ...f, type: e.target.value }))}>
                    <option value="PHYSICAL">Physical</option>
                    <option value="DIGITAL">Digital</option>
                  </select>
                </div>
                <div>
                  <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1">Category *</label>
                  <select required className="input-field text-sm" value={productForm.categoryId} onChange={e => setProductForm(f => ({ ...f, categoryId: e.target.value }))}>
                    <option value="">Select…</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1">Image URL</label>
                  <input type="url" className="input-field text-sm" value={productForm.imageUrl} onChange={e => setProductForm(f => ({ ...f, imageUrl: e.target.value }))} />
                </div>
                {productForm.type === 'DIGITAL' && (
                  <div className="sm:col-span-2">
                    <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1">Download URL</label>
                    <input type="url" className="input-field text-sm" value={productForm.downloadUrl} onChange={e => setProductForm(f => ({ ...f, downloadUrl: e.target.value }))} />
                  </div>
                )}
                <div className="sm:col-span-2 flex items-center gap-3">
                  <input type="checkbox" id="featured" checked={productForm.featured} onChange={e => setProductForm(f => ({ ...f, featured: e.target.checked }))} className="accent-yellow-500 w-4 h-4" />
                  <label htmlFor="featured" className="font-body text-sm text-ivory-200 cursor-pointer">Featured product</label>
                </div>
                <div className="sm:col-span-2 flex gap-3">
                  <button type="submit" className="btn-primary flex items-center gap-2 text-xs py-2"><Check size={14} /> Save</button>
                  <button type="button" onClick={() => setShowProductForm(false)} className="btn-ghost flex items-center gap-2 text-xs"><X size={14} /> Cancel</button>
                </div>
              </form>
            </div>
          )}

          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-charcoal-700">
                  {['Product', 'Category', 'Price', 'Stock', 'Type', ''].map(h => (
                    <th key={h} className="text-left px-4 py-3 font-body text-xs text-ivory-300/50 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} className="border-b border-charcoal-800 hover:bg-charcoal-700/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.imageUrl && <img src={p.imageUrl} alt="" className="w-8 h-8 object-cover flex-shrink-0" />}
                        <span className="font-body text-sm text-ivory-200 truncate max-w-[180px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-xs text-ivory-300/60">{p.category?.name}</td>
                    <td className="px-4 py-3 font-body text-sm text-gold-400">R {p.price.toFixed(2)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-ivory-200">{p.type === 'DIGITAL' ? '∞' : p.stock}</td>
                    <td className="px-4 py-3 font-mono text-[10px] uppercase text-ivory-300/60">{p.type}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleEditProduct(p)} className="p-1.5 text-ivory-300/40 hover:text-gold-400 transition-colors"><Pencil size={13} /></button>
                        <button onClick={() => handleDeleteProduct(p.id)} className="p-1.5 text-ivory-300/40 hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="animate-fade-in">
          <p className="font-body text-sm text-ivory-300/60 mb-6">{orders.length} total orders</p>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-charcoal-700">
                  {['Order', 'Customer', 'Total', 'Payment', 'Status', 'Date'].map(h => (
                    <th key={h} className="text-left px-4 py-3 font-body text-xs text-ivory-300/50 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((o: any) => (
                  <tr key={o.id} className="border-b border-charcoal-800 hover:bg-charcoal-700/30">
                    <td className="px-4 py-3 font-mono text-xs text-ivory-300/60">#{o.id.slice(-8).toUpperCase()}</td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-body text-sm text-ivory-200">{o.user?.name}</p>
                        <p className="font-body text-xs text-ivory-300/40">{o.user?.email}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-sm text-gold-400">R {o.total.toFixed(2)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-ivory-300/60 uppercase">{o.paymentMethod}</td>
                    <td className="px-4 py-3">
                      <div className="relative inline-block">
                        <select
                          value={o.status}
                          onChange={e => handleUpdateOrderStatus(o.id, e.target.value)}
                          className={`appearance-none bg-charcoal-800 border border-charcoal-600 text-xs font-mono uppercase pr-6 pl-2 py-1 cursor-pointer ${STATUS_COLORS[o.status as OrderStatus]}`}
                        >
                          {['PENDING','PAID','PROCESSING','SHIPPED','DELIVERED','CANCELLED','REFUNDED'].map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <ChevronDown size={10} className="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none text-ivory-300/40" />
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-xs text-ivory-300/50">{new Date(o.createdAt).toLocaleDateString('en-ZA')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="animate-fade-in">
          <p className="font-body text-sm text-ivory-300/60 mb-6">{users.length} registered users</p>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-charcoal-700">
                  {['User', 'Email', 'Role', 'Orders', 'Joined'].map(h => (
                    <th key={h} className="text-left px-4 py-3 font-body text-xs text-ivory-300/50 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u: any) => (
                  <tr key={u.id} className="border-b border-charcoal-800 hover:bg-charcoal-700/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-gold-400/10 border border-gold-400/20 flex items-center justify-center flex-shrink-0">
                          <span className="font-body text-xs text-gold-400 font-semibold">{u.name[0].toUpperCase()}</span>
                        </div>
                        <span className="font-body text-sm text-ivory-200">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-xs text-ivory-300/60">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`font-mono text-[10px] uppercase tracking-wide ${u.role === 'ADMIN' ? 'text-gold-400' : 'text-ivory-300/50'}`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-sm text-ivory-200">{u._count?.orders || 0}</td>
                    <td className="px-4 py-3 font-body text-xs text-ivory-300/50">{new Date(u.createdAt).toLocaleDateString('en-ZA')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
