import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, LogOut, LayoutDashboard, Menu, X, Search, User, Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount, openCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Close on route change
  useEffect(() => {
    setMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  // Scroll shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Click-outside for user dropdown
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Keyboard: Escape closes menus
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserMenuOpen(false);
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Trap focus in mobile menu when open
  useEffect(() => {
    if (menuOpen) {
      const focusable = mobileMenuRef.current?.querySelectorAll<HTMLElement>(
        'a,button,[tabindex]:not([tabindex="-1"])'
      );
      focusable?.[0]?.focus();
    }
  }, [menuOpen]);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
    setUserMenuOpen(false);
  };

  const handleCartClick = () => {
    if (!user) {
      toast.error('Please sign in to use your cart');
      navigate('/login');
      return;
    }
    openCart();
  };

  const navLinks = [
    { to: '/products', label: 'Shop' },
    { to: '/products?type=DIGITAL', label: 'Digital' },
    { to: '/products?featured=true', label: 'Featured' },
  ];

  return (
    <>
      {/* SKIP NAVIGATION — WCAG 2.4.1 */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header
        role="banner"
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-void-950/98 backdrop-blur-xl border-b border-void-700 shadow-2xl'
            : 'bg-void-950/90 backdrop-blur-md border-b border-void-800'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="flex items-center justify-between h-16">

            {/* LOGO */}
            <Link
              to="/"
              aria-label="LUXE Store – go to homepage"
              className="flex items-center gap-2 group"
            >
              <div className="relative">
                <Zap
                  size={20}
                  className="text-lime-400 group-hover:text-lime-300 transition-colors"
                  aria-hidden="true"
                />
              </div>
              <span className="font-display text-xl font-bold text-snow-50 tracking-wider group-hover:text-lime-400 transition-colors">
                LUXE
              </span>
              <span className="hidden sm:block font-mono text-[9px] text-snow-300/40 tracking-widest uppercase border border-void-600 px-1.5 py-0.5">
                2026
              </span>
            </Link>

            {/* DESKTOP NAV LINKS */}
            <div className="hidden md:flex items-center gap-1" role="list">
              {navLinks.map(({ to, label }) => (
                <Link
                  key={label}
                  to={to}
                  role="listitem"
                  aria-current={location.pathname === to ? 'page' : undefined}
                  className={`font-body text-xs font-semibold tracking-widest uppercase px-4 py-2.5 min-h-[44px] inline-flex items-center transition-all duration-200 relative group ${
                    location.pathname === to
                      ? 'text-lime-400'
                      : 'text-snow-200/70 hover:text-snow-50'
                  }`}
                >
                  {label}
                  {/* Active underline */}
                  <span className={`absolute bottom-1 left-4 right-4 h-0.5 bg-lime-400 transition-transform duration-200 origin-left ${
                    location.pathname === to ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`} aria-hidden="true" />
                </Link>
              ))}
            </div>

            {/* RIGHT ACTIONS */}
            <div className="flex items-center gap-1">

              {/* SEARCH */}
              <Link
                to="/products"
                aria-label="Search products"
                className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-snow-300/60 hover:text-lime-400 transition-colors"
              >
                <Search size={18} aria-hidden="true" />
              </Link>

              {/* CART */}
              <button
                onClick={handleCartClick}
                aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} item${cartCount !== 1 ? 's' : ''}` : ', empty'}`}
                className="relative p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-snow-300/60 hover:text-arc-400 transition-colors"
              >
                <ShoppingBag size={18} aria-hidden="true" />
                {cartCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1 w-4 h-4 bg-lime-400 text-void-950 text-[9px] font-black rounded-full flex items-center justify-center font-mono"
                  >
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </button>

              {/* USER MENU */}
              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    aria-label={`User menu for ${user.name}`}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 p-1.5 min-h-[44px] min-w-[44px] justify-center"
                  >
                    <div
                      className="w-8 h-8 bg-gradient-to-br from-volt-500 to-arc-500 flex items-center justify-center font-display font-bold text-sm text-white rounded-lg"
                      aria-hidden="true"
                    >
                      {user.name[0].toUpperCase()}
                    </div>
                  </button>

                  {/* DROPDOWN MENU */}
                  {userMenuOpen && (
                    <div
                      role="menu"
                      aria-label="User account menu"
                      className="absolute right-0 mt-2 w-56 bg-void-800 border border-void-600 shadow-2xl shadow-void-950/80 animate-fade-in rounded-lg overflow-hidden"
                    >
                      {/* User info (not interactive) */}
                      <div className="p-4 border-b border-void-700" aria-hidden="true">
                        <p className="font-body text-sm text-snow-100 font-semibold truncate">{user.name}</p>
                        <p className="font-mono text-xs text-snow-300/50 truncate mt-0.5">{user.email}</p>
                      </div>

                      <div className="py-1.5" role="none">
                        <Link
                          to="/orders"
                          role="menuitem"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 min-h-[44px] text-sm font-body text-snow-200 hover:bg-void-700 hover:text-lime-400 transition-colors"
                        >
                          <ShoppingBag size={14} aria-hidden="true" />
                          My Orders
                        </Link>

                        {isAdmin && (
                          <Link
                            to="/admin"
                            role="menuitem"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-3 min-h-[44px] text-sm font-body text-snow-200 hover:bg-void-700 hover:text-volt-400 transition-colors"
                          >
                            <LayoutDashboard size={14} aria-hidden="true" />
                            Admin Panel
                          </Link>
                        )}

                        <button
                          role="menuitem"
                          onClick={handleLogout}
                          className="flex items-center gap-3 w-full px-4 py-3 min-h-[44px] text-sm font-body text-snow-200 hover:bg-void-700 hover:text-coral-400 transition-colors text-left"
                        >
                          <LogOut size={14} aria-hidden="true" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-2 ml-1">
                  <Link to="/login" className="btn-ghost text-xs">Sign in</Link>
                  <Link to="/register" className="btn-primary !py-2.5 !px-5 !text-xs">Get Started</Link>
                </div>
              )}

              {/* MOBILE TOGGLE */}
              <button
                ref={menuButtonRef}
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                className="md:hidden p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-snow-300/60 hover:text-snow-50 transition-colors ml-1"
              >
                {menuOpen
                  ? <X size={20} aria-hidden="true" />
                  : <Menu size={20} aria-hidden="true" />
                }
              </button>
            </div>
          </div>

          {/* MOBILE MENU */}
          {menuOpen && (
            <div
              id="mobile-menu"
              ref={mobileMenuRef}
              role="navigation"
              aria-label="Mobile navigation"
              className="md:hidden border-t border-void-700 py-4 animate-slide-up"
            >
              <div className="flex flex-col gap-0.5">
                {navLinks.map(({ to, label }) => (
                  <Link
                    key={label}
                    to={to}
                    aria-current={location.pathname === to ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`px-3 py-3 min-h-[44px] flex items-center text-sm font-body font-semibold uppercase tracking-widest transition-colors ${
                      location.pathname === to ? 'text-lime-400' : 'text-snow-200 hover:text-lime-400'
                    }`}
                  >
                    {label}
                  </Link>
                ))}
                {!user && (
                  <>
                    <div className="my-2 border-t border-void-700" role="separator" />
                    <Link to="/login" onClick={() => setMenuOpen(false)} className="px-3 py-3 min-h-[44px] flex items-center text-sm text-snow-200 hover:text-lime-400">
                      Sign In
                    </Link>
                    <Link to="/register" onClick={() => setMenuOpen(false)} className="px-3 py-3 min-h-[44px] flex items-center text-sm text-lime-400 font-semibold">
                      Create Account →
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </nav>
      </header>
    </>
  );
}
