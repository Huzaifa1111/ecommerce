'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { StarIcon } from '@heroicons/react/24/solid';
import Link from 'next/link';
import toast from 'react-hot-toast';
import ReviewList from '@/components/reviews/ReviewList'; 


export default function ProductDetail() {
  const params = useParams();
  const { addToCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchProduct();
    }
  }, [params.id]);

  // Check if product is in wishlist when product or user changes
  useEffect(() => {
    if (user && user.wishlist && product) {
      const inWishlist = user.wishlist.some(item => 
        item.product?._id === product._id || item.product === product._id
      );
      setIsInWishlist(inWishlist);
    }
  }, [user, product]);

  const fetchProduct = async () => {
    try {
      const res = await fetch(`/api/products/${params.id}`);
      const data = await res.json();
      
      if (data.success) {
        setProduct(data.product);
      }
    } catch (error) {
      console.error('Failed to fetch product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    setAddingToCart(true);
    try {
      await addToCart(product, quantity);
      toast.success('Product added to cart!', {
        duration: 3000,
        position: 'top-right',
        icon: '🛒',
        style: {
          background: '#10b981',
          color: 'white',
          borderRadius: '8px',
          padding: '12px 16px',
          fontSize: '14px',
          fontWeight: '500',
        },
      });
    } catch (error) {
      toast.error('Failed to add product to cart', {
        duration: 3000,
        position: 'top-right',
        style: {
          background: '#ef4444',
          color: 'white',
          borderRadius: '8px',
          padding: '12px 16px',
          fontSize: '14px',
          fontWeight: '500',
        },
      });
    } finally {
      setAddingToCart(false);
    }
  };

  const toggleWishlist = async () => {
    if (!isAuthenticated) {
      toast('Please login to add items to wishlist', {
        duration: 4000,
        position: 'top-right',
        icon: '🔒',
        style: {
          background: '#3b82f6',
          color: 'white',
          borderRadius: '8px',
          padding: '12px 16px',
          fontSize: '14px',
          fontWeight: '500',
        },
      });
      return;
    }

    setWishlistLoading(true);
    
    try {
      const method = isInWishlist ? 'DELETE' : 'POST';
      const url = isInWishlist 
        ? `/api/user/wishlist?productId=${product._id}`
        : '/api/user/wishlist';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: method === 'POST' ? JSON.stringify({ productId: product._id }) : undefined,
      });

      // Check if response is OK before trying to parse JSON
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setIsInWishlist(!isInWishlist);
        // Update user context and trigger wishlist updates
        window.dispatchEvent(new Event('wishlistUpdated'));
        
        // Show beautiful toast messages
        if (isInWishlist) {
          toast.success('Product removed from wishlist', {
            duration: 3000,
            position: 'top-right',
            icon: '💔',
            style: {
              background: '#10b981',
              color: 'white',
              borderRadius: '8px',
              padding: '12px 16px',
              fontSize: '14px',
              fontWeight: '500',
            },
          });
        } else {
          toast.success('Product added to wishlist!', {
            duration: 3000,
            position: 'top-right',
            icon: '❤️',
            style: {
              background: '#10b981',
              color: 'white',
              borderRadius: '8px',
              padding: '12px 16px',
              fontSize: '14px',
              fontWeight: '500',
            },
          });
        }
      } else {
        console.error('Failed to update wishlist:', data.error);
        
        // If it's "already in wishlist" error, just update UI state
        if (data.error && data.error.includes('already in your wishlist')) {
          setIsInWishlist(true);
          window.dispatchEvent(new Event('wishlistUpdated'));
          toast('Product is already in your wishlist', {
            duration: 3000,
            position: 'top-right',
            icon: 'ℹ️',
            style: {
              background: '#3b82f6',
              color: 'white',
              borderRadius: '8px',
              padding: '12px 16px',
              fontSize: '14px',
              fontWeight: '500',
            },
          });
        } else {
          toast.error(data.error || 'Failed to update wishlist', {
            duration: 4000,
            position: 'top-right',
            style: {
              background: '#ef4444',
              color: 'white',
              borderRadius: '8px',
              padding: '12px 16px',
              fontSize: '14px',
              fontWeight: '500',
            },
          });
        }
      }
    } catch (error) {
      console.error('Error updating wishlist:', error);
      if (error.message.includes('404')) {
        toast.error('Wishlist feature is currently unavailable. Please try again later.', {
          duration: 4000,
          position: 'top-right',
          style: {
            background: '#ef4444',
            color: 'white',
            borderRadius: '8px',
            padding: '12px 16px',
            fontSize: '14px',
            fontWeight: '500',
          },
        });
      } else {
        toast.error('Error updating wishlist. Please try again.', {
          duration: 4000,
          position: 'top-right',
          style: {
            background: '#ef4444',
            color: 'white',
            borderRadius: '8px',
            padding: '12px 16px',
            fontSize: '14px',
            fontWeight: '500',
          },
        });
      }
    } finally {
      setWishlistLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-gray-300 h-96 rounded-lg"></div>
            <div className="space-y-4">
              <div className="bg-gray-300 h-8 rounded w-3/4"></div>
              <div className="bg-gray-300 h-4 rounded w-1/2"></div>
              <div className="bg-gray-300 h-6 rounded w-1/4"></div>
              <div className="bg-gray-300 h-12 rounded w-full"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
          </svg>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Product not found</h2>
          <Link href="/products" className="text-blue-600 hover:text-blue-700">
            ← Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Breadcrumb */}
        <nav className="flex mb-8" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-4">
            <li>
              <Link href="/" className="text-gray-400 hover:text-gray-500">
                Home
              </Link>
            </li>
            <li>
              <svg className="flex-shrink-0 h-5 w-5 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </li>
            <li>
              <Link href="/products" className="text-gray-400 hover:text-gray-500">
                Products
              </Link>
            </li>
            <li>
              <svg className="flex-shrink-0 h-5 w-5 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </li>
            <li>
              <span className="text-gray-500">{product.name}</span>
            </li>
          </ol>
        </nav>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            {/* Product Images */}
            <div className="space-y-4">
              {/* Main Image */}
              <div className="aspect-w-1 aspect-h-1 bg-gray-100 rounded-lg overflow-hidden">
                {product.images && product.images[selectedImage] ? (
                  <img
                    src={product.images[selectedImage].url}
                    alt={product.name}
                    className="w-full h-96 object-cover"
                  />
                ) : (
                  <div className="w-full h-96 bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400">No Image</span>
                  </div>
                )}
              </div>

              {/* Thumbnail Images */}
              {product.images && product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-w-1 aspect-h-1 bg-gray-100 rounded-md overflow-hidden border-2 ${
                        selectedImage === index ? 'border-blue-500' : 'border-transparent'
                      }`}
                    >
                      <img
                        src={image.url}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-20 object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
                
                {/* Rating */}
                {product.averageRating > 0 && (
                  <div className="flex items-center space-x-2 mt-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <StarIcon
                          key={i}
                          className={`w-5 h-5 ${
                            i < Math.floor(product.averageRating)
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-gray-600">
                      {product.averageRating.toFixed(1)} ({product.reviewCount || 0} reviews)
                    </span>
                  </div>
                )}

                <p className="text-2xl font-bold text-blue-600 mt-2">${product.price}</p>
                
                {product.category && (
                  <span className="inline-block bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm mt-2 capitalize">
                    {product.category}
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600 leading-relaxed">
                  {product.description || 'No description available.'}
                </p>
              </div>

              <div className="space-y-4">
                {/* Inventory Status */}
                <div className="flex items-center space-x-2">
                  {product.inventory > 0 ? (
                    <>
                      <span className="w-3 h-3 bg-green-400 rounded-full"></span>
                      <span className="text-green-600 font-medium">In Stock</span>
                      <span className="text-gray-500 text-sm">({product.inventory} available)</span>
                    </>
                  ) : (
                    <>
                      <span className="w-3 h-3 bg-red-400 rounded-full"></span>
                      <span className="text-red-600 font-medium">Out of Stock</span>
                    </>
                  )}
                </div>

                {/* Quantity Selector */}
                {product.inventory > 0 && (
                  <div className="flex items-center space-x-4">
                    <label htmlFor="quantity" className="text-sm font-medium text-gray-700">
                      Quantity:
                    </label>
                    <select
                      id="quantity"
                      value={quantity}
                      onChange={(e) => setQuantity(parseInt(e.target.value))}
                      className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                    >
                      {[...Array(Math.min(product.inventory, 10))].map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-4">
                  <button
                    onClick={handleAddToCart}
                    disabled={product.inventory === 0 || addingToCart}
                    className={`flex-1 py-3 px-6 rounded-md font-medium ${
                      product.inventory > 0
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    } transition-colors`}
                  >
                    {addingToCart ? 'Adding...' : product.inventory > 0 ? 'Add to Cart' : 'Out of Stock'}
                  </button>
                  
                  <button
                    onClick={toggleWishlist}
                    disabled={wishlistLoading}
                    className={`flex items-center justify-center py-3 px-6 rounded-md font-medium transition-colors ${
                      isInWishlist
                        ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                        : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                    } ${wishlistLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {wishlistLoading ? (
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      <svg 
                        className={`w-5 h-5 mr-2 ${isInWishlist ? 'fill-current' : ''}`} 
                        viewBox="0 0 24 24" 
                        stroke="currentColor" 
                        strokeWidth={isInWishlist ? "0" : "2"}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    )}
                    {isInWishlist ? 'In Wishlist' : 'Wishlist'}
                  </button>
                </div>
              </div>

              {/* Additional Info */}
              <div className="border-t border-gray-200 pt-6">
                <dl className="space-y-2">
                  <div className="flex">
                    <dt className="text-sm font-medium text-gray-500 w-24">SKU:</dt>
                    <dd className="text-sm text-gray-900">{product.sku || 'N/A'}</dd>
                  </div>
                  <div className="flex">
                    <dt className="text-sm font-medium text-gray-500 w-24">Brand:</dt>
                    <dd className="text-sm text-gray-900">{product.brand || 'N/A'}</dd>
                  </div>
                  <div className="flex">
                    <dt className="text-sm font-medium text-gray-500 w-24">Weight:</dt>
                    <dd className="text-sm text-gray-900">{product.weight || 'N/A'}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
        {/* ✅ ADD THIS: Reviews Section */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
            <ReviewList productId={product._id} />
          </div>
        </div>
      </div>
    </div>
  );
}