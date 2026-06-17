// Simulated database layer using localStorage
// In production, replace with actual API calls to MySQL/PostgreSQL/MongoDB

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // In production, never store plain-text passwords
  role: 'admin' | 'user';
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  rating: number;
  reviews: number;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: { productId: string; name: string; price: number; quantity: number }[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingAddress {
  fullName: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

const DB_PREFIX = 'shopverse_';

function getItem<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(DB_PREFIX + key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  localStorage.setItem(DB_PREFIX + key, JSON.stringify(value));
}

// Initialize seed data
const seedProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'Wireless Noise-Cancelling Headphones',
    description: 'Premium over-ear headphones with active noise cancellation, 30-hour battery life, and crystal-clear audio. Features Bluetooth 5.3 and multipoint connection.',
    price: 249.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
    stock: 25,
    rating: 4.5,
    reviews: 128,
    createdAt: '2025-01-15T08:00:00Z',
  },
  {
    id: 'prod-2',
    name: 'Slim Fit Cotton T-Shirt',
    description: 'Soft, breathable 100% organic cotton t-shirt. Pre-shrunk fabric with a modern slim fit. Available in multiple colors.',
    price: 29.99,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80',
    stock: 150,
    rating: 4.2,
    reviews: 345,
    createdAt: '2025-01-20T10:30:00Z',
  },
  {
    id: 'prod-3',
    name: 'Stainless Steel Water Bottle',
    description: 'Double-walled vacuum insulated bottle. Keeps drinks cold for 24 hours or hot for 12 hours. BPA-free, 32oz capacity.',
    price: 34.99,
    category: 'Home & Living',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80',
    stock: 200,
    rating: 4.7,
    reviews: 891,
    createdAt: '2025-02-01T09:00:00Z',
  },
  {
    id: 'prod-4',
    name: 'Ergonomic Office Chair',
    description: 'Adjustable lumbar support, breathable mesh back, 3D armrests, and smooth-rolling casters. Supports up to 300 lbs.',
    price: 399.99,
    category: 'Furniture',
    image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=600&q=80',
    stock: 15,
    rating: 4.4,
    reviews: 67,
    createdAt: '2025-02-10T14:00:00Z',
  },
  {
    id: 'prod-5',
    name: 'Smart Fitness Watch',
    description: 'Track heart rate, sleep, SpO2, and 20+ workout modes. 14-day battery, water resistant to 50m, AMOLED display.',
    price: 179.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
    stock: 60,
    rating: 4.3,
    reviews: 234,
    createdAt: '2025-02-15T11:00:00Z',
  },
  {
    id: 'prod-6',
    name: 'Artisan Coffee Beans (1 lb)',
    description: 'Single-origin, medium roast Arabica beans from Ethiopia. Notes of blueberry, chocolate, and jasmine. Freshly roasted.',
    price: 18.99,
    category: 'Food & Drink',
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&q=80',
    stock: 500,
    rating: 4.8,
    reviews: 456,
    createdAt: '2025-03-01T07:00:00Z',
  },
  {
    id: 'prod-7',
    name: 'Leather Minimalist Wallet',
    description: 'Genuine full-grain leather, RFID blocking, slim design holds up to 8 cards and cash. Handcrafted with precision stitching.',
    price: 49.99,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80',
    stock: 80,
    rating: 4.6,
    reviews: 178,
    createdAt: '2025-03-05T13:00:00Z',
  },
  {
    id: 'prod-8',
    name: 'Mechanical Keyboard (RGB)',
    description: 'Hot-swappable switches, per-key RGB lighting, aluminum frame, PBT keycaps. Compact 75% layout with USB-C.',
    price: 129.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600&q=80',
    stock: 40,
    rating: 4.5,
    reviews: 312,
    createdAt: '2025-03-10T10:00:00Z',
  },
  {
    id: 'prod-9',
    name: 'Yoga Mat Premium 6mm',
    description: 'Non-slip, eco-friendly TPE material. Extra thick for joint protection. Includes carrying strap. Machine washable.',
    price: 39.99,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=80',
    stock: 120,
    rating: 4.4,
    reviews: 203,
    createdAt: '2025-03-15T08:30:00Z',
  },
  {
    id: 'prod-10',
    name: 'Portable Bluetooth Speaker',
    description: '360° immersive sound, deep bass, IP67 waterproof, 20-hour battery. Built-in microphone for calls. Floatable design.',
    price: 79.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80',
    stock: 90,
    rating: 4.6,
    reviews: 567,
    createdAt: '2025-03-20T15:00:00Z',
  },
  {
    id: 'prod-11',
    name: 'Scented Soy Candle Set',
    description: 'Set of 3 hand-poured soy candles: vanilla, lavender, and eucalyptus. 45-hour burn time each. Cotton wick, clean burn.',
    price: 44.99,
    category: 'Home & Living',
    image: 'https://images.unsplash.com/photo-1602523961358-f9f03dd557b6?w=600&q=80',
    stock: 75,
    rating: 4.3,
    reviews: 145,
    createdAt: '2025-04-01T09:00:00Z',
  },
  {
    id: 'prod-12',
    name: 'Running Shoes Ultralight',
    description: 'Responsive cushioning, breathable knit upper, carbon rubber outsole. Weighs only 8.5oz. Ideal for daily training.',
    price: 119.99,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
    stock: 55,
    rating: 4.5,
    reviews: 289,
    createdAt: '2025-04-05T11:30:00Z',
  },
];

const seedUsers: User[] = [
  {
    id: 'user-admin-1',
    name: 'Admin User',
    email: 'admin@shopverse.com',
    password: 'admin123',
    role: 'admin',
    createdAt: '2025-01-01T00:00:00Z',
  },
  {
    id: 'user-customer-1',
    name: 'Jane Customer',
    email: 'jane@email.com',
    password: 'user123',
    role: 'user',
    createdAt: '2025-02-01T00:00:00Z',
  },
];

// Database initialization
export function initDatabase(): void {
  if (!localStorage.getItem(DB_PREFIX + 'initialized')) {
    setItem('products', seedProducts);
    setItem('users', seedUsers);
    setItem('orders', []);
    setItem('carts', {}); // userId -> CartItem[]
    setItem('initialized', true);
  }
}

// Generic CRUD operations
export const db = {
  // Users
  getUsers: (): User[] => getItem<User[]>('users', []),
  saveUsers: (users: User[]): void => setItem('users', users),
  getUserByEmail: (email: string): User | undefined =>
    getItem<User[]>('users', []).find((u) => u.email === email),
  getUserById: (id: string): User | undefined =>
    getItem<User[]>('users', []).find((u) => u.id === id),

  // Products
  getProducts: (): Product[] => getItem<Product[]>('products', []),
  saveProducts: (products: Product[]): void => setItem('products', products),
  getProductById: (id: string): Product | undefined =>
    getItem<Product[]>('products', []).find((p) => p.id === id),

  // Cart (keyed by userId)
  getCart: (userId: string): CartItem[] => {
    const carts = getItem<Record<string, CartItem[]>>('carts', {});
    return carts[userId] || [];
  },
  saveCart: (userId: string, cart: CartItem[]): void => {
    const carts = getItem<Record<string, CartItem[]>>('carts', {});
    carts[userId] = cart;
    setItem('carts', carts);
  },
  clearCart: (userId: string): void => {
    const carts = getItem<Record<string, CartItem[]>>('carts', {});
    delete carts[userId];
    setItem('carts', carts);
  },

  // Orders
  getOrders: (): Order[] => getItem<Order[]>('orders', []),
  saveOrders: (orders: Order[]): void => setItem('orders', orders),
  getOrdersByUser: (userId: string): Order[] =>
    getItem<Order[]>('orders', []).filter((o) => o.userId === userId),
  getOrderById: (id: string): Order | undefined =>
    getItem<Order[]>('orders', []).find((o) => o.id === id),
};

export { seedProducts, seedUsers };
