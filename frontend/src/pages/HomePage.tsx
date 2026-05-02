import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package, Download, Shield, Zap } from 'lucide-react';
import { Product } from '../types';
import ProductCard from '../components/products/ProductCard';
import api from '../api/client';

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products?featured=true&limit=4')
      .then(r => setFeatured(r.data.products))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-enter">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gold-400/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-gold-400/3 rounded-full blur-2xl -translate-x-1/2 translate-y-1/2" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="gold-divider w-8" />
              <span className="font-body text-xs text-gold-400 tracking-widest uppercase">Premium Collection</span>
            </div>
            <h1 className="font-display text-5xl md:text-7xl text-ivory-50 leading-tight">
              Quality<br />
              <span className="italic text-gold-400">Curated</span><br />
              for You
            </h1>
            <p className="mt-6 font-body text-base text-ivory-300/70 max-w-md leading-relaxed">
              Physical goods crafted with care. Digital products built to last.
              Every item selected for its excellence.
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-10">
              <Link to="/products" className="btn-primary flex items-center gap-2">
                Shop Now <ArrowRight size={16} />
              </Link>
              <Link to="/products?type=DIGITAL" className="btn-secondary flex items-center gap-2">
                Browse Digital <Download size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-charcoal-700 bg-charcoal-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: Package, title: 'Physical Products', desc: 'Shipped to your door' },
              { icon: Download, title: 'Digital Goods', desc: 'Instant delivery' },
              { icon: Shield, title: 'Secure Payments', desc: 'Stripe & PayFast' },
              { icon: Zap, title: 'Fast Checkout', desc: 'One-click reorder' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex flex-col items-center text-center gap-3">
                <div className="w-10 h-10 border border-gold-400/30 flex items-center justify-center">
                  <Icon size={18} className="text-gold-400" />
                </div>
                <div>
                  <p className="font-body text-sm font-semibold text-ivory-100">{title}</p>
                  <p className="font-body text-xs text-ivory-300/50 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="font-body text-xs text-gold-400 tracking-widest uppercase mb-2">Handpicked</p>
            <h2 className="section-title">Featured Products</h2>
          </div>
          <Link to="/products?featured=true" className="hidden sm:flex items-center gap-2 font-body text-sm text-ivory-300/60 hover:text-gold-400 transition-colors">
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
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
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}

        <div className="text-center mt-10 sm:hidden">
          <Link to="/products" className="btn-secondary">View All Products</Link>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative overflow-hidden bg-charcoal-800 border border-gold-400/20 p-10 md:p-16">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold-400/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="relative max-w-lg">
            <h2 className="font-display text-3xl md:text-4xl text-ivory-50">
              Looking for <span className="italic text-gold-400">digital tools</span>?
            </h2>
            <p className="mt-4 font-body text-sm text-ivory-300/70 leading-relaxed">
              Design systems, starter kits, and developer resources — instantly delivered to your inbox after purchase.
            </p>
            <Link to="/products?type=DIGITAL" className="btn-primary mt-6 inline-flex items-center gap-2">
              Browse Digital Store <Download size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
