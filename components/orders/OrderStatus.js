'use client';
import { useEffect, useState } from 'react';

export default function OrderStatus({ orderId, currentStatus, onStatusUpdate }) {
  const [localStatus, setLocalStatus] = useState(currentStatus);
  
  const statusFlow = [
    { status: 'pending', label: 'Order Received', description: 'We have received your order' },
    { status: 'confirmed', label: 'Order Confirmed', description: 'Order has been confirmed' },
    { status: 'processing', label: 'Processing', description: 'Preparing your order for shipment' },
    { status: 'shipped', label: 'Shipped', description: 'Your order is on the way' },
    { status: 'delivered', label: 'Delivered', description: 'Order has been delivered' }
  ];

  const getStatusIndex = (status) => {
    return statusFlow.findIndex(s => s.status === status);
  };

  const currentIndex = getStatusIndex(localStatus);

  // Real-time status updates
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        const data = await res.json();
        
        if (data.success && data.order.orderStatus !== localStatus) {
          setLocalStatus(data.order.orderStatus);
          if (onStatusUpdate) {
            onStatusUpdate(data.order.orderStatus);
          }
        }
      } catch (error) {
        console.error('Error checking order status:', error);
      }
    };

    // Check every 30 seconds for real-time updates
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, [orderId, localStatus, onStatusUpdate]);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Order Status</h3>
      
      <div className="space-y-4">
        {statusFlow.map((step, index) => {
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;
          
          return (
            <div key={step.status} className="flex items-start space-x-4">
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                isCompleted ? 'bg-green-500' : 'bg-gray-300'
              }`}>
                {isCompleted ? (
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                ) : (
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                )}
              </div>
              
              <div className="flex-1">
                <p className={`font-medium ${
                  isCompleted ? 'text-gray-900' : 'text-gray-400'
                }`}>
                  {step.label}
                </p>
                <p className="text-sm text-gray-500">
                  {isCurrent ? step.description : ''}
                </p>
                
                {/* COD Specific Status */}
                {step.status === 'confirmed' && localStatus === 'confirmed' && (
                  <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
                    <div className="flex items-center">
                      <svg className="w-4 h-4 text-yellow-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm text-yellow-700">
                        Please have cash ready for delivery: ${/* You might want to pass total here */}
                      </span>
                    </div>
                  </div>
                )}
              </div>
              
              {isCurrent && (
                <div className="flex-shrink-0">
                  <div className="animate-pulse bg-green-500 w-3 h-3 rounded-full"></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Auto-refresh indicator */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>Status updates every 30 seconds</span>
          <div className="flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
            <span>Live</span>
          </div>
        </div>
      </div>
    </div>
  );
}