'use client';
import { useAuth } from '../../../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function UserOrdersPage() {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    fetchOrders();
    
    // Set up real-time updates every 30 seconds
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated, router]);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      
      if (data.success) {
        setOrders(data.orders);
      } else {
        console.error('Failed to fetch orders:', data.error);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-purple-100 text-purple-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusDescription = (status) => {
    switch (status) {
      case 'pending': return 'Order received, waiting for confirmation';
      case 'confirmed': return 'Order confirmed, preparing for processing';
      case 'processing': return 'Order is being processed';
      case 'shipped': return 'Order has been shipped';
      case 'delivered': return 'Order has been delivered';
      case 'cancelled': return 'Order has been cancelled';
      default: return 'Status unknown';
    }
  };

  const getPaymentMethodDisplay = (order) => {
  switch (order.paymentMethod) {
    case 'card':
      return { label: 'Credit Card', color: 'text-green-600' };
    case 'cod':
      return { label: 'Cash on Delivery', color: 'text-orange-600' };
    case 'paypal':
      return { label: 'PayPal', color: 'text-blue-600' };
    default:
      return { label: order.paymentMethod, color: 'text-gray-600' };
  }
};

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">Auto-refresh: 30s</span>
            <button
              onClick={fetchOrders}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Refresh Now
            </button>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
            </svg>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h2>
            <p className="text-gray-600">You haven't placed any orders yet.</p>
            <Link href="/products" className="inline-block mt-4 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="border-b border-gray-200 px-6 py-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Order #{order.orderNumber}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Placed on {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="mt-2 sm:mt-0">
                      <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(order.orderStatus)}`}>
                        {order.orderStatus?.charAt(0).toUpperCase() + order.orderStatus?.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4">
                  <p className="text-sm text-gray-600 mb-4">
                    {getStatusDescription(order.orderStatus)}
                  </p>

                  <div className="space-y-3">
                    {order.items?.map((item, index) => (
                      <div key={index} className="flex items-center space-x-4">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-12 h-12 object-cover rounded-md"
                          />
                        )}
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-500">
                            Qty: {item.quantity} × ${item.price?.toFixed(2)}
                          </p>
                        </div>
                        <p className="font-medium text-gray-900">
                          ${(item.price * item.quantity)?.toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                 <div className="flex justify-between items-center">
  <div>
    <p className="text-sm text-gray-600">
      {order.items?.length} items • Total: 
      <span className="font-semibold text-gray-900 ml-1">
        ${order.total?.toFixed(2)}
      </span>
    </p>
    <p className={`text-xs ${getPaymentMethodDisplay(order).color}`}>
      {getPaymentMethodDisplay(order).label}
    </p>
  </div>
  <Link
    href={`/dashboard/user/orders/${order._id}`}
    className="text-blue-600 hover:text-blue-700 font-medium text-sm"
  >
    View Details →
  </Link>
</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Status Legend */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Status Guide</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="flex items-center">
              <span className="w-3 h-3 bg-yellow-400 rounded-full mr-2"></span>
              <span className="text-sm text-gray-600">Pending - Order received</span>
            </div>
            <div className="flex items-center">
              <span className="w-3 h-3 bg-blue-400 rounded-full mr-2"></span>
              <span className="text-sm text-gray-600">Confirmed - Order confirmed</span>
            </div>
            <div className="flex items-center">
              <span className="w-3 h-3 bg-purple-400 rounded-full mr-2"></span>
              <span className="text-sm text-gray-600">Processing - Preparing order</span>
            </div>
            <div className="flex items-center">
              <span className="w-3 h-3 bg-indigo-400 rounded-full mr-2"></span>
              <span className="text-sm text-gray-600">Shipped - Order shipped</span>
            </div>
            <div className="flex items-center">
              <span className="w-3 h-3 bg-green-400 rounded-full mr-2"></span>
              <span className="text-sm text-gray-600">Delivered - Order delivered</span>
            </div>
            <div className="flex items-center">
              <span className="w-3 h-3 bg-red-400 rounded-full mr-2"></span>
              <span className="text-sm text-gray-600">Cancelled - Order cancelled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}