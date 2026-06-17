import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { db, type Order, type ShippingAddress } from '../services/database';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';

interface OrderContextType {
  orders: Order[];
  allOrders: Order[]; // Admin only
  placeOrder: (shipping: ShippingAddress, paymentMethod: string) => Promise<{ success: boolean; message: string; orderId?: string }>;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  loading: boolean;
}

const OrderContext = createContext<OrderContextType | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const { user, isAdmin } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setOrders(db.getOrdersByUser(user.id));
      if (isAdmin) {
        setAllOrders(db.getOrders());
      }
    } else {
      setOrders([]);
      setAllOrders([]);
    }
  }, [user, isAdmin]);

  const placeOrder = useCallback(
    async (shipping: ShippingAddress, paymentMethod: string) => {
      if (!user) return { success: false, message: 'You must be logged in to place an order.' };
      if (items.length === 0) return { success: false, message: 'Your cart is empty.' };

      setLoading(true);
      await new Promise((r) => setTimeout(r, 800));

      try {
        // Validate stock
        for (const item of items) {
          const product = db.getProductById(item.productId);
          if (!product || product.stock < item.quantity) {
            return {
              success: false,
              message: `Insufficient stock for "${product?.name || item.productId}".`,
            };
          }
        }

        // Deduct stock
        const products = db.getProducts();
        for (const item of items) {
          const idx = products.findIndex((p) => p.id === item.productId);
          if (idx >= 0) {
            products[idx].stock -= item.quantity;
          }
        }
        db.saveProducts(products);

        const order: Order = {
          id: 'ord-' + Date.now(),
          userId: user.id,
          items: items.map((i) => ({
            productId: i.productId,
            name: i.product?.name || 'Unknown',
            price: i.product?.price || 0,
            quantity: i.quantity,
          })),
          total: subtotal,
          status: 'pending',
          shippingAddress: shipping,
          paymentMethod,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        const allOrdersData = db.getOrders();
        allOrdersData.push(order);
        db.saveOrders(allOrdersData);

        clearCart();
        setOrders((prev) => [order, ...prev]);
        if (isAdmin) setAllOrders((prev) => [order, ...prev]);

        return { success: true, message: 'Order placed successfully!', orderId: order.id };
      } finally {
        setLoading(false);
      }
    },
    [user, items, subtotal, clearCart, isAdmin],
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: Order['status']) => {
      if (!isAdmin) return;
      const allOrdersData = db.getOrders();
      const idx = allOrdersData.findIndex((o) => o.id === orderId);
      if (idx >= 0) {
        allOrdersData[idx].status = status;
        allOrdersData[idx].updatedAt = new Date().toISOString();
        db.saveOrders(allOrdersData);
        setAllOrders([...allOrdersData]);
        // Also update user-specific orders if this belongs to current user
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o)),
        );
      }
    },
    [isAdmin],
  );

  return (
    <OrderContext.Provider value={{ orders, allOrders, placeOrder, updateOrderStatus, loading }}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrders must be used within OrderProvider');
  return ctx;
}
