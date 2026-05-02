import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, LogOut, LayoutDashboard, Menu, X, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount, openCart } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
    setUserMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-charcoal-950/95 backdrop-blur-sm border-b border-charcoal-700">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="font-display text-2xl text-gold-400 tracking-widest">LUXE</span>
            <span className="hidden sm:block w-px h-5 bg-charcoal-600" />
            <span className="hidden sm:block font-body text-xs text-ivory-300/60 tracking-widest uppercase">Store</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/products" className="font-body text-sm tracking-wide text-ivory-200/80 hover:text-gold-400 transition-colors uppercase">
              Shop
            </Link>
            <Link to="/products?type=DIGITAL" className="font-body text-sm tracking-wide text-ivory-200/80 hover:text-gold-400 transition-colors uppercase">
              Digital
            </Link>
            <Link to="/products?featured=true" className="font-body text-sm tracking-wide text-ivory-200/80 hover:text-gold-400 transition-colors uppercase">
              Featured
            </Link>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link to="/products" className="p-2 text-ivory-200/60 hover:text-gold-400 transition-colors">
              <Search size={18} />
            </Link>

            {/* Cart */}
            {user && (
              <button onClick={openCart} className="relative p-2 text-ivory-200/60 hover:text-gold-400 transition-colors">
                <ShoppingBag size={18} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gold-400 text-charcoal-950 text-[10px] font-bold rounded-full flex items-center justify-center">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </button>
            )}

            {/* User Menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-2 text-ivory-200/60 hover:text-gold-400 transition-colors"
                >
                  <div className="w-7 h-7 bg-gold-400/20 border border-gold-400/40 flex items-center justify-center">
                    <span className="font-body text-xs text-gold-400 font-semibold">{user.name[0].toUpperCase()}</span>
                  </div>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-charcoal-800 border border-charcoal-600 shadow-2xl animate-fade-in">
                    <div className="p-3 border-b border-charcoal-700">
                      <p className="font-body text-sm text-ivory-100 font-medium truncate">{user.name}</p>
                      <p className="font-body text-xs text-ivory-300/60 truncate">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link to="/orders" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-ivory-200 hover:bg-charcoal-700 hover:text-gold-400 transition-colors">
                        <ShoppingBag size={14} /> My Orders
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-ivory-200 hover:bg-charcoal-700 hover:text-gold-400 transition-colors">
                          <LayoutDashboard size={14} /> Admin Panel
                        </Link>
                      )}
                      <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-ivory-200 hover:bg-charcoal-700 hover:text-red-400 transition-colors">
                        <LogOut size={14} /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
                <Link to="/register" className="btn-primary text-xs py-2">Get Started</Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-ivory-200/60 hover:text-gold-400">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-charcoal-700 py-4 animate-slide-up">
            <div className="flex flex-col gap-2">
              <Link to="/products" onClick={() => setMenuOpen(false)} className="px-2 py-2 text-sm text-ivory-200 hover:text-gold-400 uppercase tracking-wide">Shop All</Link>
              <Link to="/products?type=DIGITAL" onClick={() => setMenuOpen(false)} className="px-2 py-2 text-sm text-ivory-200 hover:text-gold-400 uppercase tracking-wide">Digital</Link>
              <Link to="/products?featured=true" onClick={() => setMenuOpen(false)} className="px-2 py-2 text-sm text-ivory-200 hover:text-gold-400 uppercase tracking-wide">Featured</Link>
              {!user && (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="px-2 py-2 text-sm text-ivory-200 hover:text-gold-400">Sign In</Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="px-2 py-2 text-sm text-gold-400">Create Account</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
