import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-charcoal-700 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <span className="font-display text-2xl text-gold-400 tracking-widest">LUXE</span>
            <p className="mt-3 font-body text-sm text-ivory-300/60 max-w-xs leading-relaxed">
              Premium products curated for the discerning customer. Quality, craft, and character — delivered to your door.
            </p>
          </div>
          <div>
            <p className="font-body text-xs text-gold-400 tracking-widest uppercase mb-4">Shop</p>
            <div className="flex flex-col gap-2">
              <Link to="/products" className="font-body text-sm text-ivory-300/60 hover:text-gold-400 transition-colors">All Products</Link>
              <Link to="/products?type=PHYSICAL" className="font-body text-sm text-ivory-300/60 hover:text-gold-400 transition-colors">Physical</Link>
              <Link to="/products?type=DIGITAL" className="font-body text-sm text-ivory-300/60 hover:text-gold-400 transition-colors">Digital</Link>
              <Link to="/products?featured=true" className="font-body text-sm text-ivory-300/60 hover:text-gold-400 transition-colors">Featured</Link>
            </div>
          </div>
          <div>
            <p className="font-body text-xs text-gold-400 tracking-widest uppercase mb-4">Account</p>
            <div className="flex flex-col gap-2">
              <Link to="/login" className="font-body text-sm text-ivory-300/60 hover:text-gold-400 transition-colors">Sign In</Link>
              <Link to="/register" className="font-body text-sm text-ivory-300/60 hover:text-gold-400 transition-colors">Register</Link>
              <Link to="/orders" className="font-body text-sm text-ivory-300/60 hover:text-gold-400 transition-colors">My Orders</Link>
            </div>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-charcoal-700 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="font-body text-xs text-ivory-300/40">© {new Date().getFullYear()} LUXE Store. All rights reserved.</p>
          <p className="font-body text-xs text-ivory-300/40">Powered by Stripe & PayFast · Secured with JWT</p>
        </div>
      </div>
    </footer>
  );
}
