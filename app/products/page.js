// app/products/page.js - FIXED VERSION
'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductGrid from '@/components/products/ProductGrid';
import ProductFilter from '@/components/products/ProductFilter';

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || 'all',
    search: searchParams.get('search') || '',
    sort: searchParams.get('sort') || 'newest',
    minPrice: '',
    maxPrice: '',
    page: 1
  });
  const [pagination, setPagination] = useState({});

  // Update filters when URL params change
  useEffect(() => {
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort');
    
    setFilters(prev => ({
      ...prev,
      category: category || 'all',
      search: search || '',
      sort: sort || 'newest',
      page: 1 // Reset to first page when filters change
    }));
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      // Add all filters that have values
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'all' && value !== '') {
          params.append(key, value);
        }
      });

      console.log('Fetching products with params:', params.toString()); // Debug log

      const res = await fetch(`/api/products?${params}`);
      const data = await res.json();
      
      if (data.success) {
        setProducts(data.products);
        setPagination(data.pagination || {});
      } else {
        console.error('Failed to fetch products:', data.error);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page when filters change
    }));
  };

  const getCategoryDisplayName = () => {
    if (filters.category && filters.category !== 'all') {
      const categoryMap = {
        'smartphones': 'Smartphones',
        'laptops': 'Laptops', 
        'tablets': 'Tablets',
        'headphones': 'Headphones',
        'smartwatches': 'Smart Watches',
        'cameras': 'Cameras',
        'gaming': 'Gaming',
        'accessories': 'Accessories',
        'electronics': 'Electronics',
        'clothing': 'Clothing',
        'books': 'Books',
        'home': 'Home',
        'sports': 'Sports',
        'beauty': 'Beauty'
      };
      return categoryMap[filters.category] || filters.category;
    }
    return null;
  };

  const categoryDisplayName = getCategoryDisplayName();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <div className="lg:w-1/4">
          <ProductFilter 
            filters={filters} 
            onFilterChange={updateFilter}
          />
        </div>

        {/* Products Grid */}
        <div className="lg:w-3/4">
          {/* Page Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {filters.search 
                  ? `Search: "${filters.search}"` 
                  : categoryDisplayName 
                    ? categoryDisplayName 
                    : 'All Products'
                }
              </h1>
              {categoryDisplayName && (
                <p className="text-gray-600 mt-1">
                  Browse our collection of {categoryDisplayName.toLowerCase()}
                </p>
              )}
              {filters.search && products.length > 0 && (
                <p className="text-gray-600 mt-1">
                  Found {products.length} products matching "{filters.search}"
                </p>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Sort by:</span>
              <select
                value={filters.sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name</option>
                <option value="rating">Rating</option>
              </select>
            </div>
          </div>

          {/* Products Grid */}
          <ProductGrid products={products} loading={loading} />

          {/* No Products Message */}
          {!loading && products.length === 0 && (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No products found
              </h3>
              <p className="text-gray-600 mb-6">
                {filters.category !== 'all' 
                  ? `We couldn't find any products in the ${categoryDisplayName} category.`
                  : filters.search
                    ? `No products found matching "${filters.search}".`
                    : 'No products available at the moment.'
                }
              </p>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Try these suggestions:</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Check different categories</li>
                  <li>• Adjust your filters</li>
                  <li>• Browse all products</li>
                </ul>
              </div>
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-8">
              <button
                onClick={() => updateFilter('page', filters.page - 1)}
                disabled={!pagination.hasPrev}
                className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                Previous
              </button>
              
              <span className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              
              <button
                onClick={() => updateFilter('page', filters.page + 1)}
                disabled={!pagination.hasNext}
                className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}