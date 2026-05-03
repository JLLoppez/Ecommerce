import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package, Download, Shield, Zap, Star, TrendingUp } from 'lucide-react';
import { Product } from '../types';
import ProductCard from '../components/products/ProductCard';
import api from '../api/client';

const FEATURES = [
  { icon: Package,    title: 'Physical Products', desc: 'Shipped to your door worldwide',  color: 'text-volt-400', border: 'border-volt-500/30', bg: 'bg-volt-500/10' },
  { icon: Download,   title: 'Digital Goods',     desc: 'Instant delivery, forever yours', color: 'text-arc-400',  border: 'border-arc-500/30',  bg: 'bg-arc-500/10'  },
  { icon: Shield,     title: 'Secure Payments',   desc: 'Stripe & PayFast protected',      color: 'text-lime-400', border: 'border-lime-500/30', bg: 'bg-lime-500/10' },
  { icon: Zap,        title: 'Fast Checkout',     desc: 'One-click repeat orders',         color: 'text-coral-400',border: 'border-coral-500/30',bg: 'bg-coral-500/10'},
];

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

      {/* ── HERO ── */}
      <section
        aria-labelledby="hero-heading"
        className="relative overflow-hidden noise-overlay"
      >
        {/* Background mesh gradients */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-volt-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-arc-400/8 rounded-full blur-[100px]" />
          <div className="absolute top-1/2 left-0 w-[300px] h-[300px] bg-lime-400/5 rounded-full blur-[80px]" />
          {/* Grid lines */}
          <div className="absolute inset-0"
            style={{
              backgroundImage: 'linear-gradient(rgba(163,230,53,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(163,230,53,0.03) 1px, transparent 1px)',
              backgroundSize: '60px 60px'
            }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-40 relative">
          <div className="max-w-3xl">

            {/* Eyebrow tag */}
            <div className="page-enter-delay-1 inline-flex items-center gap-2 mb-8">
              <span className="badge badge-lime">
                <TrendingUp size={9} aria-hidden="true" />
                2026 Collection
              </span>
              <span className="badge badge-volt">
                <Star size={9} fill="currentColor" aria-hidden="true" />
                New Arrivals
              </span>
            </div>

            <h1
              id="hero-heading"
              className="page-enter-delay-1 font-display text-5xl sm:text-6xl md:text-8xl font-bold text-snow-50 leading-[0.95] tracking-tight"
            >
              Quality{' '}
              <span
                className="relative inline-block"
                style={{
                  background: 'linear-gradient(135deg, #a78bfa 0%, #22d3ee 50%, #a3e635 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Curated
              </span>
              <br />
              <span className="text-snow-100/60 font-normal text-4xl sm:text-5xl md:text-6xl">
                for You
              </span>
            </h1>

            <p className="page-enter-delay-2 mt-8 font-body text-base text-snow-300/75 max-w-lg leading-relaxed font-light">
              Physical goods crafted with care. Digital products built to last.
              Every item hand-selected for excellence — delivered fast.
            </p>

            <div className="page-enter-delay-3 flex flex-wrap items-center gap-4 mt-10">
              <Link to="/products" className="btn-primary text-sm">
                Shop Now <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/products?type=DIGITAL" className="btn-secondary text-sm">
                Browse Digital <Download size={16} aria-hidden="true" />
              </Link>
            </div>

            {/* Trust indicators */}
            <div
              className="page-enter-delay-3 flex flex-wrap items-center gap-6 mt-12"
              aria-label="Store statistics"
            >
              {[
                { num: '10k+', label: 'Happy customers' },
                { num: '4.9★', label: 'Average rating' },
                { num: '200+', label: 'Products' },
              ].map(s => (
                <div key={s.label} className="flex items-baseline gap-2">
                  <span className="font-display text-2xl font-bold text-lime-400">{s.num}</span>
                  <span className="font-body text-xs text-snow-300/50 uppercase tracking-wider">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section aria-label="Why shop with us" className="border-y border-void-700 bg-void-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <ul
            className="grid grid-cols-2 md:grid-cols-4 gap-5"
            aria-label="Store features"
          >
            {FEATURES.map(({ icon: Icon, title, desc, color, border, bg }) => (
              <li key={title} className={`flex flex-col items-start gap-4 p-5 border ${border} ${bg} transition-all duration-200 hover:-translate-y-0.5`}>
                <div className={`w-10 h-10 flex items-center justify-center ${color}`} aria-hidden="true">
                  <Icon size={20} />
                </div>
                <div>
                  <p className="font-body text-sm font-semibold text-snow-100">{title}</p>
                  <p className="font-body text-xs text-snow-300/55 mt-1 leading-relaxed">{desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ── */}
      <section
        aria-labelledby="featured-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="flex items-end justify-between mb-12">
          <div>
            <div className="accent-divider mb-4" aria-hidden="true" />
            <p className="font-mono text-xs text-volt-400 tracking-widest uppercase mb-2" aria-hidden="true">Handpicked</p>
            <h2 id="featured-heading" className="section-title">Featured Products</h2>
          </div>
          <Link
            to="/products?featured=true"
            aria-label="View all featured products"
            className="hidden sm:flex items-center gap-2 font-body text-xs font-semibold text-snow-300/55 hover:text-lime-400 transition-colors min-h-[44px] items-center"
          >
            View all <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            aria-busy="true"
            aria-label="Loading featured products"
          >
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-void-800 border border-void-700" aria-hidden="true">
                <div className="aspect-square skeleton" />
                <div className="p-4 space-y-3">
                  <div className="h-2.5 skeleton rounded-sm w-1/3" />
                  <div className="h-4 skeleton rounded-sm w-3/4" />
                  <div className="h-6 skeleton rounded-sm w-1/3 mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((p, i) => (
              <div key={p.id} className={`page-enter-delay-${Math.min(i + 1, 3)}`}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        )}

        <div className="text-center mt-10 sm:hidden">
          <Link to="/products" className="btn-secondary">View All Products</Link>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section
        aria-labelledby="cta-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20"
      >
        <div className="relative overflow-hidden bg-void-800 border border-void-600 p-10 md:p-16 noise-overlay">
          {/* vivid accent */}
          <div
            className="absolute top-0 right-0 w-96 h-96 rounded-full blur-[80px] pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)' }}
            aria-hidden="true"
          />
          <div
            className="absolute bottom-0 left-1/2 w-64 h-64 rounded-full blur-[60px] pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.12) 0%, transparent 70%)' }}
            aria-hidden="true"
          />
          <div className="relative max-w-xl">
            <span className="badge badge-arc mb-6 inline-flex">
              <Download size={9} aria-hidden="true" />
              Digital Store
            </span>
            <h2 id="cta-heading" className="font-display text-3xl md:text-5xl font-bold text-snow-50 leading-tight">
              Tools for{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #22d3ee, #a78bfa)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                builders
              </span>{' '}
              &amp; makers.
            </h2>
            <p className="mt-5 font-body text-sm text-snow-300/65 leading-relaxed max-w-md font-light">
              Design systems, starter kits, and dev resources — instantly delivered to your inbox after purchase.
            </p>
            <Link to="/products?type=DIGITAL" className="btn-primary mt-8">
              Browse Digital Store <Download size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
