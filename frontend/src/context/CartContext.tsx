import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Cart } from '../types';
import api from '../api/client';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: Cart | null;
  cartCount: number;
  cartTotal: number;
  loading: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateItem: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refetch: () => Promise<void>;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const refetch = useCallback(async () => {
    if (!user) { setCart(null); return; }
    try {
      setLoading(true);
      const { data } = await api.get('/cart');
      setCart(data);
    } catch { /* noop */ }
    finally { setLoading(false); }
  }, [user]);

  useEffect(() => { refetch(); }, [refetch]);

  const addItem = async (productId: string, quantity = 1) => {
    const { data } = await api.post('/cart/items', { productId, quantity });
    setCart(data);
  };

  const updateItem = async (productId: string, quantity: number) => {
    const { data } = await api.patch(`/cart/items/${productId}`, { quantity });
    setCart(data);
  };

  const removeItem = async (productId: string) => {
    const { data } = await api.delete(`/cart/items/${productId}`);
    setCart(data);
  };

  const clearCart = async () => {
    await api.delete('/cart');
    setCart(prev => prev ? { ...prev, items: [] } : null);
  };

  const cartCount = cart?.items.reduce((s, i) => s + i.quantity, 0) ?? 0;
  const cartTotal = cart?.items.reduce((s, i) => s + i.product.price * i.quantity, 0) ?? 0;

  return (
    <CartContext.Provider value={{ cart, cartCount, cartTotal, loading, isOpen, openCart: () => setIsOpen(true), closeCart: () => setIsOpen(false), addItem, updateItem, removeItem, clearCart, refetch }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
