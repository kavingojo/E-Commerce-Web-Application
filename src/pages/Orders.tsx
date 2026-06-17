import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useOrders } from '../contexts/OrderContext';

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function Orders() {
  const { isAuthenticated } = useAuth();
  const { orders } = useOrders();

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-700 mb-2">Sign in to view orders</h2>
          <Link to="/login" className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">My Orders</h1>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">
            <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <h2 className="text-lg font-semibold text-slate-700 mb-2">No orders yet</h2>
            <p className="text-slate-500 mb-4">Place your first order and it will appear here.</p>
            <Link to="/" className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                {/* Order header */}
                <div className="p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3 bg-slate-50 border-b border-slate-100">
                  <div>
                    <p className="text-sm text-slate-500">
                      Order <span className="font-mono font-medium text-slate-700">#{order.id}</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[order.status] || 'bg-slate-100 text-slate-600'}`}>
                    {order.status}
                  </span>
                </div>

                {/* Order items */}
                <div className="p-4 sm:p-6">
                  <ul className="divide-y divide-slate-100">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="py-3 flex justify-between items-center">
                        <div>
                          <p className="font-medium text-slate-800">{item.name}</p>
                          <p className="text-sm text-slate-500">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                        </div>
                        <span className="font-medium text-slate-700">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex justify-between items-center pt-4 mt-2 border-t border-slate-100">
                    <span className="text-slate-600 font-medium">Total</span>
                    <span className="text-xl font-bold text-slate-900">${order.total.toFixed(2)}</span>
                  </div>

                  {/* Shipping info */}
                  <div className="mt-4 p-3 bg-slate-50 rounded-lg text-xs text-slate-500">
                    <p className="font-medium text-slate-600 mb-1">Shipping Address</p>
                    <p>{order.shippingAddress.fullName}</p>
                    <p>{order.shippingAddress.street}</p>
                    <p>
                      {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}
                    </p>
                    <p className="mt-1">Payment: <span className="capitalize">{order.paymentMethod.replace('_', ' ')}</span></p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
