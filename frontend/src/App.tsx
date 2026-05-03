import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import CartDrawer from './components/cart/CartDrawer';

const HomePage          = lazy(() => import('./pages/HomePage'));
const ProductsPage      = lazy(() => import('./pages/ProductsPage'));
const ProductDetail     = lazy(() => import('./pages/ProductDetailPage'));
const CheckoutPage      = lazy(() => import('./pages/CheckoutPage'));
const OrdersPage        = lazy(() => import('./pages/OrdersPage'));
const AdminPage         = lazy(() => import('./pages/admin/AdminPage'));
const AccessibilityPage = lazy(() => import('./pages/AccessibilityPage'));
const AuthPages         = lazy(() => import('./pages/AuthPages'));

function PageSkeleton() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center" aria-busy="true" aria-label="Loading page">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-void-600 border-t-lime-400 rounded-full animate-spin" aria-hidden="true" />
        <span className="font-mono text-xs text-snow-300/40 uppercase tracking-widest">Loading</span>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageSkeleton />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageSkeleton />;
  if (!user)    return <Navigate to="/login" state={{ from: location }} replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const main = document.getElementById('main-content');
    if (main) { main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true }); }
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ScrollToTop />
          <a href="#main-content" className="skip-link">Skip to main content</a>
          <div aria-live="assertive" aria-atomic="true" className="sr-only" id="route-announcer" />
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <CartDrawer />
            <main id="main-content" className="flex-1">
              <Suspense fallback={<PageSkeleton />}>
                <Routes>
                  <Route path="/"               element={<HomePage />} />
                  <Route path="/products"       element={<ProductsPage />} />
                  <Route path="/products/:slug" element={<ProductDetail />} />
                  <Route path="/accessibility"  element={<AccessibilityPage />} />
                  <Route path="/login"          element={<AuthPages />} />
                  <Route path="/register"       element={<AuthPages />} />
                  <Route path="/checkout"       element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                  <Route path="/orders"         element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
                  <Route path="/admin/*"        element={<AdminRoute><AdminPage /></AdminRoute>} />
                  <Route path="*" element={
                    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
                      <p className="font-mono text-8xl font-bold text-void-700" aria-hidden="true">404</p>
                      <h1 className="font-display text-3xl font-bold text-snow-50 mt-4">Page not found</h1>
                      <p className="font-body text-sm text-snow-300/50 mt-3">The page you're looking for doesn't exist.</p>
                      <a href="/" className="btn-primary mt-8">Go Home</a>
                    </div>
                  } />
                </Routes>
              </Suspense>
            </main>
            <Footer />
          </div>
          <Toaster
            position="bottom-right"
            toastOptions={{
              className: 'toast-2026',
              duration: 4000,
              success: { iconTheme: { primary: '#a3e635', secondary: '#04060f' } },
              error:   { iconTheme: { primary: '#fb7185', secondary: '#04060f' } },
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
