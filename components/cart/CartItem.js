import { useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { TrashIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart();
  const [updating, setUpdating] = useState(false);
  const [removing, setRemoving] = useState(false);

  const handleQuantityChange = async (newQuantity) => {
    if (newQuantity === item.quantity) return;
    
    setUpdating(true);
    await updateQuantity(item.product._id, newQuantity);
    setUpdating(false);
  };

  const handleRemove = async () => {
    setRemoving(true);
    await removeFromCart(item.product._id);
    setRemoving(false);
  };

  return (
    <div className="flex items-center space-x-4 bg-white p-4 rounded-lg border border-gray-200">
      <Link href={`/products/${item.product._id}`}>
        <img
          src={item.product.images[0]?.url || '/placeholder-product.jpg'}
          alt={item.product.name}
          className="w-16 h-16 object-cover rounded-md cursor-pointer"
        />
      </Link>
      
      <div className="flex-1 min-w-0">
        <Link href={`/products/${item.product._id}`}>
          <h3 className="text-lg font-medium text-gray-900 hover:text-blue-600 cursor-pointer truncate">
            {item.product.name}
          </h3>
        </Link>
        <p className="text-gray-500">${item.product.price}</p>
      </div>

      <div className="flex items-center space-x-2">
        <select
          value={item.quantity}
          onChange={(e) => handleQuantityChange(parseInt(e.target.value))}
          disabled={updating}
          className="border border-gray-300 rounded-md px-2 py-1 text-sm"
        >
          {[...Array(Math.min(10, item.product.inventory))].map((_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1}
            </option>
          ))}
        </select>
        
        <div className="w-20 text-right font-medium">
          ${(item.product.price * item.quantity).toFixed(2)}
        </div>

        <button
          onClick={handleRemove}
          disabled={removing}
          className="text-red-500 hover:text-red-700 disabled:opacity-50 p-1"
        >
          <TrashIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}