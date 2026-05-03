import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Download, ChevronRight, Clock, CheckCircle, XCircle, Truck } from 'lucide-react';
import api from '../api/client';

type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

interface OrderItem {
  id: string;
  quantity: number;
  product: { name: string; price: number; type: string; imageUrl?: string };
}

interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  total: number;
  items: OrderItem[];
  paymentMethod: string;
}

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; icon: typeof Clock }> = {
  PENDING:   { label: 'Pending',   color: 'tag-volt',  icon: Clock },
  PAID:      { label: 'Paid',      color: 'tag-arc',   icon: CheckCircle },
  SHIPPED:   { label: 'Shipped',   color: 'tag-arc',   icon: Truck },
  DELIVERED: { label: 'Delivered', color: 'tag-lime',  icon: CheckCircle },
  CANCELLED: { label: 'Cancelled', color: 'tag-coral', icon: XCircle },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    api.get('/orders/my')
      .then(r => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleExpand = (id: string) => setExpanded(prev => prev === id ? null : id);

  return (
    <main id="main-content" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 page-enter">
      <div className="accent-divider mb-6" aria-hidden="true" />
      <h1 className="section-title mb-2">My Orders</h1>
      <p className="font-body text-sm text-snow-300/50 mb-10">
        {loading ? 'Loading…' : `${orders.length} order${orders.length !== 1 ? 's' : ''}`}
      </p>

      {loading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading orders">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-void-800 border border-void-700 p-6" aria-hidden="true">
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-3 skeleton w-1/4" />
                  <div className="h-4 skeleton w-1/3" />
                </div>
                <div className="h-6 skeleton w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <Package size={52} className="text-void-600 mx-auto mb-5" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-snow-100">No orders yet</h2>
          <p className="font-body text-sm text-snow-300/50 mt-2 mb-8">
            Once you place an order, it will appear here.
          </p>
          <Link to="/products" className="btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-3" role="list" aria-label="Your orders">
          {orders.map(order => {
            const config = STATUS_CONFIG[order.status];
            const Icon = config.icon;
            const isExpanded = expanded === order.id;
            const date = new Date(order.createdAt).toLocaleDateString('en-ZA', {
              day: 'numeric', month: 'long', year: 'numeric',
            });

            return (
              <article
                key={order.id}
                role="listitem"
                aria-label={`Order from ${date}, ${config.label}, R ${order.total.toFixed(2)}`}
                className="bg-void-800 border border-void-700 hover:border-volt-500/30 transition-colors rounded-xl"
              >
                {/* Order Header */}
                <button
                  onClick={() => toggleExpand(order.id)}
                  aria-expanded={isExpanded}
                  aria-controls={`order-items-${order.id}`}
                  className="w-full flex items-center justify-between p-5 text-left min-h-[44px] group"
                >
                  <div className="flex items-center gap-4 flex-wrap">
                    <div>
                      <p className="font-mono text-xs text-snow-300/40 uppercase tracking-wider">
                        Order #{order.id.slice(-8).toUpperCase()}
                      </p>
                      <p className="font-body text-sm text-snow-200 mt-0.5">{date}</p>
                    </div>
                    <span className={`badge ${config.color} flex items-center gap-1.5`}>
                      <Icon size={10} aria-hidden="true" />
                      {config.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0">
                    <span className="font-display text-xl font-bold text-lime-400">
                      R {order.total.toFixed(2)}
                    </span>
                    <ChevronRight
                      size={16}
                      aria-hidden="true"
                      className={`text-snow-300/30 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
                    />
                  </div>
                </button>

                {/* Expanded Items */}
                {isExpanded && (
                  <div id={`order-items-${order.id}`} className="border-t border-void-700 px-5 pb-5 pt-4">
                    <ul className="divide-y divide-void-700/50" aria-label="Items in this order">
                      {order.items.map(item => (
                        <li
                          key={item.id}
                          className="flex items-center gap-4 py-3"
                          aria-label={`${item.product.name}, quantity ${item.quantity}, R ${(item.product.price * item.quantity).toFixed(2)}`}
                        >
                          <div className="w-12 h-12 bg-void-700 border border-void-600 flex items-center justify-center flex-shrink-0 rounded-lg" aria-hidden="true">
                            <Package size={16} className="text-void-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-body text-sm font-semibold text-snow-100 truncate">{item.product.name}</p>
                            <p className="font-mono text-xs text-snow-300/45 mt-0.5">× {item.quantity}</p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {item.product.type === 'DIGITAL' && (
                              <span className="badge badge-arc gap-1">
                                <Download size={8} aria-hidden="true" /> Digital
                              </span>
                            )}
                            <span className="font-mono text-sm text-lime-400">
                              R {(item.product.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-void-700">
                      <p className="font-mono text-xs text-snow-300/40 uppercase tracking-wider">
                        via {order.paymentMethod}
                      </p>
                      {order.status === 'DELIVERED' && (
                        <button className="btn-secondary !py-2 !px-4 !text-xs">
                          Reorder
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
