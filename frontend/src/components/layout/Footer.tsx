import { Link } from 'react-router-dom';
import { Zap, Github, Twitter, Instagram } from 'lucide-react';

const NAV = [
  {
    title: 'Shop',
    links: [
      { to: '/products', label: 'All Products' },
      { to: '/products?type=DIGITAL', label: 'Digital Goods' },
      { to: '/products?featured=true', label: 'Featured' },
    ],
  },
  {
    title: 'Account',
    links: [
      { to: '/login', label: 'Sign In' },
      { to: '/register', label: 'Create Account' },
      { to: '/orders', label: 'My Orders' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { to: '/privacy', label: 'Privacy Policy' },
      { to: '/terms', label: 'Terms of Service' },
      { to: '/accessibility', label: 'Accessibility Statement' },
    ],
  },
];

const SOCIAL = [
  { icon: Github,    href: '#', label: 'LUXE on GitHub' },
  { icon: Twitter,   href: '#', label: 'LUXE on Twitter / X' },
  { icon: Instagram, href: '#', label: 'LUXE on Instagram' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer role="contentinfo" aria-label="Site footer" className="border-t border-void-700 mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Brand column */}
          <div>
            <Link to="/" aria-label="LUXE Store – go to homepage" className="inline-flex items-center gap-2 mb-4">
              <Zap size={16} className="text-lime-400" aria-hidden="true" />
              <span className="font-display text-xl font-bold text-snow-50 tracking-wider">LUXE</span>
              <span className="font-mono text-[9px] text-snow-300/40 tracking-widest uppercase border border-void-600 px-1.5 py-0.5">2026</span>
            </Link>
            <p className="font-body text-sm text-snow-300/50 leading-relaxed max-w-[220px] font-light">
              Premium products curated for the discerning customer. Quality, craft, and character.
            </p>
            {/* Social links */}
            <div className="flex items-center gap-1 mt-6">
              {SOCIAL.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-snow-300/40 hover:text-volt-400 transition-colors"
                >
                  <Icon size={16} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Nav columns */}
          {NAV.map(col => (
            <nav key={col.title} aria-label={`${col.title} links`}>
              <h2 className="font-mono text-[10px] font-semibold text-volt-400 uppercase tracking-widest mb-5">
                {col.title}
              </h2>
              <ul className="flex flex-col gap-0.5" role="list">
                {col.links.map(({ to, label }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      className="font-body text-sm text-snow-300/55 hover:text-lime-400 transition-colors py-1.5 min-h-[44px] flex items-center"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-void-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-mono text-xs text-snow-300/30">
            © {year} LUXE Store. All rights reserved.
          </p>
          <p className="font-mono text-xs text-snow-300/30">
            Powered by Stripe &amp; PayFast · Secured with JWT
          </p>
        </div>
      </div>
    </footer>
  );
}
