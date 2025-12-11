'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function AdminOrderDetailPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(''); // ✅ ADDED: error state

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    fetchOrder();
  }, [isAuthenticated, router, id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      setError(''); // Clear any previous errors
      console.log('🔄 Fetching order with ID:', id);

      const res = await fetch(`/api/admin/orders/${id}`);
      console.log('📡 Response status:', res.status);

      // Check if response is OK
      if (!res.ok) {
        const errorText = await res.text();
        console.error('📡 Error response:', errorText);
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      console.log('📡 Response data:', data);

      if (data.success) {
        setOrder(data.order);
      } else {
        console.error('Failed to fetch order:', data.error);
        setError(data.error || 'Failed to load order');
      }
    } catch (error) {
      console.error('Error fetching order:', error);
      setError(error.message || 'Error loading order details');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (newStatus) => {
    setUpdating(true);
    try {
      console.log('🔄 Updating order status:', { id, newStatus });

      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ orderStatus: newStatus }),
      });

      const data = await res.json();
      console.log('📡 API Response:', data);

      if (data.success) {
        console.log('✅ Order updated successfully');
        fetchOrder(); // Refresh the order data
      } else {
        alert('Failed to update order: ' + data.error);
      }
    } catch (error) {
      console.error('❌ Network error:', error);
      alert('Network error updating order: ' + error.message);
    } finally {
      setUpdating(false);
    }
  };

  const updatePaymentStatus = async (newPaymentStatus) => {
    try {
      console.log('🔄 Updating payment status:', { id, newPaymentStatus });

      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ paymentStatus: newPaymentStatus }),
      });

      const data = await res.json();

      if (data.success) {
        console.log('✅ Payment status updated successfully');
        fetchOrder(); // Refresh the order data
      } else {
        alert('Failed to update payment status: ' + data.error);
      }
    } catch (error) {
      console.error('❌ Payment status update error:', error);
      alert('Network error updating payment status: ' + error.message);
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

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'refunded': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <svg className="w-16 h-16 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Order</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link href="/dashboard/admin/orders" className="text-blue-600 hover:underline">
            ← Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Order Not Found</h2>
          <p className="text-gray-600 mb-4">The order you're looking for doesn't exist.</p>
          <Link href="/dashboard/admin/orders" className="text-blue-600 hover:underline">
            ← Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <Link href="/dashboard/admin/orders" className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back to Orders
          </Link>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Order #{order.orderNumber || order._id}</h1>
              <p className="text-gray-600 mt-1">
                Placed on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => window.print()}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
              >
                Print Invoice
              </button>
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Order Items & Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Order Items */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b">
                <h2 className="text-xl font-semibold text-gray-900">Order Items ({order.items?.length || 0})</h2>
              </div>
              <div className="divide-y">
                {order.items?.map((item, index) => (
                  <div key={index} className="px-6 py-4 flex items-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-md flex items-center justify-center mr-4 overflow-hidden">
  {item.product?.image ? (
    <img 
      src={item.product.image} 
      alt={item.product.name} 
      className="w-full h-full object-cover"
      onError={(e) => {
        console.log('❌ Image failed to load:', item.product.image);
        // Replace with fallback
        e.target.onerror = null;
        e.target.src = 'https://via.placeholder.com/150x150?text=No+Image';
      }}
    />
  ) : (
    <div className="text-center">
      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
      </svg>
      <div className="text-xs text-gray-500 mt-1">No image</div>
    </div>
  )}
</div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{item.product?.name || 'Unknown Product'}</h3>
                      <p className="text-sm text-gray-500">SKU: {item.product?.sku || 'N/A'}</p>
                      <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">${item.price?.toFixed(2)}</p>
                      <p className="text-sm text-gray-500">Total: ${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b">
                <h2 className="text-xl font-semibold text-gray-900">Order Summary</h2>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">${order.subtotal?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">${order.shippingFee?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium">${order.tax?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between pt-4 border-t">
                  <span className="text-lg font-semibold text-gray-900">Total</span>
                  <span className="text-lg font-bold text-gray-900">${order.total?.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Order Info & Actions */}
          <div className="space-y-8">
            {/* Order Status */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b">
                <h2 className="text-xl font-semibold text-gray-900">Order Status</h2>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Current Status:</span>
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(order.orderStatus)}`}>
                    {order.orderStatus?.charAt(0).toUpperCase() + order.orderStatus?.slice(1)}
                  </span>
                </div>

                <div className="pt-4 border-t">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Update Status</h3>
                  <div className="space-y-2">
                    {['confirmed', 'processing', 'shipped', 'delivered'].map(status => (
                      <button
                        key={status}
                        onClick={() => updateOrderStatus(status)}
                        disabled={updating || order.orderStatus === status}
                        className={`w-full px-4 py-2 rounded-md transition-colors ${order.orderStatus === status
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {updating ? (
                          <div className="flex items-center justify-center">
                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
                            Updating...
                          </div>
                        ) : (
                          `Mark as ${status.charAt(0).toUpperCase() + status.slice(1)}`
                        )}
                      </button>
                    ))}
                    <button
                      onClick={() => updateOrderStatus('cancelled')}
                      disabled={updating || order.orderStatus === 'cancelled'}
                      className={`w-full px-4 py-2 rounded-md transition-colors ${order.orderStatus === 'cancelled'
                        ? 'bg-red-600 text-white'
                        : 'bg-red-100 text-red-700 hover:bg-red-200'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      Cancel Order
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b">
                <h2 className="text-xl font-semibold text-gray-900">Payment Information</h2>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Payment Method:</span>
                  <span className="font-medium">
                    {order.paymentMethod === 'cod' ? 'Cash on Delivery' :
                      order.paymentMethod === 'card' ? 'Credit Card' :
                        order.paymentMethod}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Payment Status:</span>
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getPaymentStatusColor(order.paymentStatus)}`}>
                    {order.paymentStatus?.charAt(0).toUpperCase() + order.paymentStatus?.slice(1)}
                  </span>
                </div>

                {/* Update Payment Status for COD */}
                {order.paymentMethod === 'cod' && order.paymentStatus === 'pending' && (
                  <div className="pt-4 border-t">
                    <button
                      onClick={() => updatePaymentStatus('paid')}
                      className="w-full px-4 py-2 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
                    >
                      Mark as Paid (COD Received)
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Customer Information */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b">
                <h2 className="text-xl font-semibold text-gray-900">Customer Information</h2>
              </div>
              <div className="px-6 py-4 space-y-3">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Contact</h3>
                  <p className="text-gray-900">{order.shippingAddress?.firstName} {order.shippingAddress?.lastName}</p>
                  <p className="text-gray-600">{order.shippingAddress?.email}</p>
                  <p className="text-gray-600">{order.shippingAddress?.phone}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Shipping Address</h3>
                  <p className="text-gray-900">{order.shippingAddress?.street}</p>
                  <p className="text-gray-900">{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zipCode}</p>
                  <p className="text-gray-900">{order.shippingAddress?.country}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}