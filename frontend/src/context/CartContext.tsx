import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';

interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    type: string;
    imageUrl?: string;
    stock: number;
  };
}

interface CartContextValue {
  items: CartItem[];
  cartCount: number;
  total: number;
  isOpen: boolean;
  loading: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load cart when user logs in
  useEffect(() => {
    if (!user) { setItems([]); return; }
    setLoading(true);
    api.get('/cart')
      .then(r => setItems(r.data.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const cartCount = items.reduce((acc, i) => acc + i.quantity, 0);
  const total     = items.reduce((acc, i) => acc + i.product.price * i.quantity, 0);

  const openCart  = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(async (productId: string, quantity = 1) => {
    const { data } = await api.post('/cart/items', { productId, quantity });
    setItems(data.items);
  }, []);

  const removeItem = useCallback(async (itemId: string) => {
    // Optimistic update
    setItems(prev => prev.filter(i => i.id !== itemId));
    await api.delete(`/cart/items/${itemId}`).catch(() => {
      // Revert on failure
      api.get('/cart').then(r => setItems(r.data.items));
    });
  }, []);

  const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
    if (quantity < 1) { await removeItem(itemId); return; }
    // Optimistic update
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, quantity } : i));
    await api.patch(`/cart/items/${itemId}`, { quantity }).catch(() => {
      api.get('/cart').then(r => setItems(r.data.items));
    });
  }, [removeItem]);

  const clearCart = useCallback(async () => {
    await api.delete('/cart');
    setItems([]);
  }, []);

  return (
    <CartContext.Provider value={{
      items, cartCount, total, isOpen, loading,
      openCart, closeCart, addItem, removeItem, updateQuantity, clearCart,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
