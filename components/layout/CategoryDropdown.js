// components/layout/CategoryDropdown.js - FIXED VERSION
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronDownIcon } from '@heroicons/react/24/outline';

const CategoryDropdown = () => {
  const [categories, setCategories] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      if (data.success) {
        setCategories(data.categories);
      } else {
        // If API fails, use fallback categories
        setCategories(getFallbackCategories());
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories(getFallbackCategories());
    } finally {
      setLoading(false);
    }
  };

  const getFallbackCategories = () => {
    return [
      { name: 'Smartphones', slug: 'smartphones' },
      { name: 'Laptops', slug: 'laptops' },
      { name: 'Tablets', slug: 'tablets' },
      { name: 'Headphones', slug: 'headphones' },
      { name: 'Smart Watches', slug: 'smartwatches' },
      { name: 'Cameras', slug: 'cameras' },
      { name: 'Gaming', slug: 'gaming' },
      { name: 'Accessories', slug: 'accessories' },
      { name: 'Electronics', slug: 'electronics' },
      { name: 'Clothing', slug: 'clothing' },
      { name: 'Books', slug: 'books' },
      { name: 'Home', slug: 'home' },
      { name: 'Sports', slug: 'sports' },
      { name: 'Beauty', slug: 'beauty' }
    ];
  };

  const popularCategories = [
    { name: 'Smartphones', slug: 'smartphones', icon: '📱' },
    { name: 'Laptops', slug: 'laptops', icon: '💻' },
    { name: 'Tablets', slug: 'tablets', icon: '📟' },
    { name: 'Headphones', slug: 'headphones', icon: '🎧' }
  ];

  const handleCategoryClick = (categorySlug) => {
    setIsOpen(false);
    router.push(`/products?category=${categorySlug}`);
  };

  const handleViewAllProducts = () => {
    setIsOpen(false);
    router.push('/products');
  };

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button className="flex items-center space-x-1 px-3 py-2 text-gray-700 hover:text-blue-600 transition-colors font-medium">
        <span>Products</span>
        <ChevronDownIcon className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 w-96 bg-white border border-gray-200 rounded-lg shadow-xl z-50">
          <div className="p-4">
            {/* Popular Categories */}
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">
                Popular Categories
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {popularCategories.map((category) => (
                  <button
                    key={category.slug}
                    onClick={() => handleCategoryClick(category.slug)}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-blue-50 transition-all duration-200 border border-transparent hover:border-blue-200 text-left w-full"
                  >
                    <span className="text-xl">{category.icon}</span>
                    <div>
                      <span className="text-sm font-medium text-gray-900 block">
                        {category.name}
                      </span>
                      <span className="text-xs text-gray-500">Shop now</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* All Categories */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                  All Categories
                </h3>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {categories.length} categories
                </span>
              </div>
              
              {loading ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1 max-h-60 overflow-y-auto">
                  {categories.map((category) => (
                    <button
                      key={category.slug || category._id}
                      onClick={() => handleCategoryClick(category.slug || category.name?.toLowerCase())}
                      className="flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-md transition-colors group text-left w-full"
                    >
                      <span className="group-hover:translate-x-1 transition-transform">
                        {category.name}
                      </span>
                      <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                        →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* View All Products Link */}
            <div className="border-t border-gray-100 mt-4 pt-4">
              <button
                onClick={handleViewAllProducts}
                className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium py-2 hover:bg-blue-50 rounded-md transition-colors"
              >
                View All Products →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryDropdown;