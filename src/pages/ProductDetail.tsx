import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../services/database';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();

  const product = id ? db.getProductById(id) : undefined;

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-700 mb-2">Product Not Found</h2>
          <p className="text-slate-500 mb-4">The product you're looking for doesn't exist.</p>
          <Link to="/" className="text-indigo-600 hover:underline font-medium">Back to Shop</Link>
        </div>
      </div>
    );
  }

  const handleAdd = () => {
    addItem(product.id, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <svg
          key={i}
          className={`w-5 h-5 ${i <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`}
          viewBox="0 0 24 24"
          fill={i <= Math.round(rating) ? 'currentColor' : 'none'}
          stroke="currentColor" strokeWidth="2"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>,
      );
    }
    return stars;
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-slate-500 mb-6">
          <Link to="/" className="hover:text-indigo-600">Shop</Link>
          <span className="mx-2">/</span>
          <Link to={`/?category=${product.category}`} className="hover:text-indigo-600">{product.category}</Link>
          <span className="mx-2">/</span>
          <span className="text-slate-800">{product.name}</span>
        </nav>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Image */}
            <div className="aspect-square bg-slate-100">
              {product.image ? (
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100">
                  <svg className="w-24 h-24 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="2" y="2" width="20" height="20" rx="2" strokeWidth="2" />
                    <path d="M6 8h12M6 12h12M6 16h8" strokeWidth="2" />
                  </svg>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="p-6 md:p-10 flex flex-col">
              <span className="text-sm font-medium text-indigo-600 uppercase tracking-wide">{product.category}</span>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mt-1 mb-3">{product.name}</h1>

              <div className="flex items-center gap-2 mb-4">
                {renderStars(product.rating)}
                <span className="text-sm text-slate-500">{product.rating} ({product.reviews} reviews)</span>
              </div>

              <p className="text-3xl font-bold text-slate-900 mb-4">${product.price.toFixed(2)}</p>

              <p className="text-slate-600 leading-relaxed mb-6">{product.description}</p>

              {/* Stock status */}
              <div className="mb-6">
                {product.stock > 10 ? (
                  <span className="inline-flex items-center gap-1 text-sm text-green-600 font-medium">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    In Stock ({product.stock} available)
                  </span>
                ) : product.stock > 0 ? (
                  <span className="inline-flex items-center gap-1 text-sm text-amber-600 font-medium">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                    Low Stock - Only {product.stock} left!
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-sm text-red-600 font-medium">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                    Out of Stock
                  </span>
                )}
              </div>

              {/* Add to cart */}
              {isAuthenticated && product.stock > 0 && (
                <div className="mt-auto">
                  <div className="flex items-center gap-3 mb-4">
                    <label className="text-sm font-medium text-slate-700">Quantity:</label>
                    <div className="flex items-center border border-slate-200 rounded-lg">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-3 py-2 text-slate-600 hover:bg-slate-100 transition-colors"
                      >
                        -
                      </button>
                      <span className="px-4 py-2 text-sm font-medium min-w-[3rem] text-center">{quantity}</span>
                      <button
                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                        className="px-3 py-2 text-slate-600 hover:bg-slate-100 transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handleAdd}
                      className={`flex-1 py-3 rounded-xl font-semibold text-white transition-all ${
                        added
                          ? 'bg-green-500 hover:bg-green-600'
                          : 'bg-indigo-600 hover:bg-indigo-700'
                      }`}
                    >
                      {added ? '✓ Added to Cart!' : 'Add to Cart'}
                    </button>
                    <button
                      onClick={() => { addItem(product.id, quantity); navigate('/cart'); }}
                      className="flex-1 py-3 rounded-xl font-semibold border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 transition-all"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              )}

              {!isAuthenticated && (
                <div className="mt-auto bg-slate-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-slate-600 mb-2">Sign in to start shopping</p>
                  <Link to="/login" className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors">
                    Sign In
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
