import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import CartDrawer from './components/cart/CartDrawer';

// Code-split pages
const HomePage      = lazy(() => import('./pages/HomePage'));
const ProductsPage  = lazy(() => import('./pages/ProductsPage'));
const ProductDetail = lazy(() => import('./pages/ProductDetailPage'));
const CheckoutPage  = lazy(() => import('./pages/CheckoutPage'));
const OrdersPage    = lazy(() => import('./pages/OrdersPage'));
const AdminPage     = lazy(() => import('./pages/admin/AdminPage'));
const { LoginPage, RegisterPage } = await import('./pages/AuthPages');

/* ── Loading fallback ── */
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

/* ── Route guard: require auth ── */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageSkeleton />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

/* ── Route guard: require admin ── */
function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageSkeleton />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

/* ── Focus management: scroll to top on route change ── */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    // Move focus to main content for screen readers
    const main = document.getElementById('main-content');
    if (main) {
      main.setAttribute('tabindex', '-1');
      main.focus({ preventScroll: true });
    }
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ScrollToTop />

          {/* Announce route changes to screen readers */}
          <div aria-live="assertive" aria-atomic="true" className="sr-only" id="route-announcer" />

          <div className="flex flex-col min-h-screen">
            <Navbar />
            <CartDrawer />

            <Suspense fallback={<PageSkeleton />}>
              <Routes>
                <Route path="/"          element={<HomePage />} />
                <Route path="/products"  element={<ProductsPage />} />
                <Route path="/products/:slug" element={<ProductDetail />} />
                <Route path="/login"     element={<LoginPage />} />
                <Route path="/register"  element={<RegisterPage />} />

                <Route path="/checkout" element={
                  <ProtectedRoute><CheckoutPage /></ProtectedRoute>
                } />
                <Route path="/orders" element={
                  <ProtectedRoute><OrdersPage /></ProtectedRoute>
                } />
                <Route path="/admin/*" element={
                  <AdminRoute><AdminPage /></AdminRoute>
                } />

                {/* 404 */}
                <Route path="*" element={
                  <main id="main-content" className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
                    <p className="font-mono text-8xl font-bold text-void-700" aria-hidden="true">404</p>
                    <h1 className="font-display text-3xl font-bold text-snow-50 mt-4">Page not found</h1>
                    <p className="font-body text-sm text-snow-300/50 mt-3">The page you're looking for doesn't exist.</p>
                    <a href="/" className="btn-primary mt-8">Go Home</a>
                  </main>
                } />
              </Routes>
            </Suspense>

            <Footer />
          </div>

          {/* Toast notifications */}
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
