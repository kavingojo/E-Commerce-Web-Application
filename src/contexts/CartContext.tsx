import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { db, type CartItem, type Product } from '../services/database';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: (CartItem & { product?: Product })[];
  itemCount: number;
  subtotal: number;
  addItem: (productId: string, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<(CartItem & { product?: Product })[]>([]);

  // Load cart from DB when user changes
  useEffect(() => {
    if (user) {
      const cart = db.getCart(user.id);
      const enriched = cart
        .map((ci) => ({ ...ci, product: db.getProductById(ci.productId) }))
        .filter((ci) => ci.product);
      setItems(enriched);
    } else {
      setItems([]);
    }
  }, [user]);

  const addItem = useCallback(
    (productId: string, quantity = 1) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        let next: (CartItem & { product?: Product })[];
        if (existing) {
          next = prev.map((i) =>
            i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i,
          );
        } else {
          const product = db.getProductById(productId);
          if (!product) return prev;
          next = [...prev, { productId, quantity, product }];
        }
        if (user) {
          db.saveCart(user.id, next.map(({ productId: pid, quantity: q }) => ({ productId: pid, quantity: q })));
        }
        return next;
      });
    },
    [user],
  );

  const removeItem = useCallback(
    (productId: string) => {
      setItems((prev) => {
        const next = prev.filter((i) => i.productId !== productId);
        if (user) {
          db.saveCart(user.id, next.map(({ productId: pid, quantity: q }) => ({ productId: pid, quantity: q })));
        }
        return next;
      });
    },
    [user],
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (quantity < 1) {
        removeItem(productId);
        return;
      }
      setItems((prev) => {
        const next = prev.map((i) => (i.productId === productId ? { ...i, quantity } : i));
        if (user) {
          db.saveCart(user.id, next.map(({ productId: pid, quantity: q }) => ({ productId: pid, quantity: q })));
        }
        return next;
      });
    },
    [user, removeItem],
  );

  const clearCart = useCallback(() => {
    if (user) db.clearCart(user.id);
    setItems([]);
  }, [user]);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, itemCount, subtotal, addItem, removeItem, updateQuantity, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
