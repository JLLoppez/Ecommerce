import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Order, OrderStatus } from '../types';
import api from '../api/client';
import { Package, Download, CheckCircle2, Clock, Truck, XCircle } from 'lucide-react';

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; icon: React.ElementType }> = {
  PENDING:    { label: 'Pending',    color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30', icon: Clock },
  PAID:       { label: 'Paid',       color: 'text-green-400 bg-green-400/10 border-green-400/30',   icon: CheckCircle2 },
  PROCESSING: { label: 'Processing', color: 'text-blue-400 bg-blue-400/10 border-blue-400/30',     icon: Package },
  SHIPPED:    { label: 'Shipped',    color: 'text-purple-400 bg-purple-400/10 border-purple-400/30', icon: Truck },
  DELIVERED:  { label: 'Delivered',  color: 'text-gold-400 bg-gold-400/10 border-gold-400/30',     icon: CheckCircle2 },
  CANCELLED:  { label: 'Cancelled',  color: 'text-red-400 bg-red-400/10 border-red-400/30',        icon: XCircle },
  REFUNDED:   { label: 'Refunded',   color: 'text-gray-400 bg-gray-400/10 border-gray-400/30',     icon: XCircle },
};

function StatusBadge({ status }: { status: OrderStatus }) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span className={`status-badge border gap-1 ${cfg.color}`}>
      <Icon size={10} /> {cfg.label}
    </span>
  );
}

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders').then(r => setOrders(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
      {[...Array(3)].map((_, i) => <div key={i} className="card p-6 animate-pulse h-28" />)}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 page-enter">
      <h1 className="section-title mb-2">My Orders</h1>
      <div className="gold-divider mb-8" />

      {orders.length === 0 ? (
        <div className="text-center py-24">
          <Package size={48} className="text-charcoal-600 mx-auto mb-4" />
          <p className="font-display text-xl text-ivory-300/40">No orders yet</p>
          <Link to="/products" className="btn-primary mt-6 inline-block">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="card p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="font-mono text-xs text-ivory-300/50">#{order.id.slice(-8).toUpperCase()}</p>
                  <p className="font-body text-xs text-ivory-300/40 mt-0.5">{new Date(order.createdAt).toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="space-y-2 mb-4">
                {order.items.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-charcoal-700 flex-shrink-0 flex items-center justify-center">
                      {item.product.type === 'DIGITAL' ? <Download size={12} className="text-gold-400" /> : <Package size={12} className="text-ivory-300/50" />}
                    </div>
                    <span className="font-body text-sm text-ivory-200 truncate">{item.product.name}</span>
                    <span className="ml-auto font-body text-xs text-ivory-300/60 whitespace-nowrap">× {item.quantity}</span>
                    <span className="font-body text-xs text-ivory-200 whitespace-nowrap">R {(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-charcoal-700 pt-3">
                <span className="font-body text-xs text-ivory-300/60">
                  {order.paymentMethod === 'payfast' ? 'PayFast' : 'Stripe'} · {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                </span>
                <span className="font-display text-lg text-gold-400">R {order.total.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrderSuccessPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (orderId) api.get(`/orders/${orderId}`).then(r => setOrder(r.data)).catch(() => {});
  }, [orderId]);

  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center page-enter">
      <div className="w-16 h-16 border border-gold-400/40 flex items-center justify-center mx-auto mb-6">
        <CheckCircle2 size={32} className="text-gold-400" />
      </div>
      <h1 className="font-display text-3xl text-ivory-50 mb-3">Order Confirmed!</h1>
      <p className="font-body text-sm text-ivory-300/60 mb-2">Thank you for your purchase.</p>
      {order && (
        <p className="font-mono text-xs text-ivory-300/40 mb-8">
          Order #{order.id.slice(-8).toUpperCase()} · R {order.total.toFixed(2)}
        </p>
      )}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
        <Link to="/orders" className="btn-primary">View My Orders</Link>
        <Link to="/products" className="btn-secondary">Continue Shopping</Link>
      </div>
    </div>
  );
}
