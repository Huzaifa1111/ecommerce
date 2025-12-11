// components/layout/SearchBar.js - UPDATED
'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/contexts/AppContext';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchRef = useRef(null);
  const { addRecentSearch, recentSearches } = useApp();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search as user types
  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    const searchProducts = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=5`);
        const data = await res.json();
        
        if (data.success) {
          setResults(data.products || []);
          setSuggestions(data.suggestions || []);
          setIsOpen(true);
        }
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(searchProducts, 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      addRecentSearch(query);
      router.push(`/search?q=${encodeURIComponent(query)}`);
      setIsOpen(false);
      setQuery('');
    }
  };

  const handleSuggestionClick = (suggestion) => {
    addRecentSearch(suggestion.query);
    if (suggestion.type === 'category') {
      // Navigate to category page
      router.push(`/products?category=${encodeURIComponent(suggestion.query)}`);
    } else {
      // Navigate to search results
      router.push(`/search?q=${encodeURIComponent(suggestion.query)}`);
    }
    setIsOpen(false);
    setQuery('');
  };

  const handleProductClick = (productId) => {
    router.push(`/products/${productId}`);
    setIsOpen(false);
    setQuery('');
  };

  const handleRecentSearchClick = (searchTerm) => {
    setQuery(searchTerm);
    addRecentSearch(searchTerm);
    router.push(`/search?q=${encodeURIComponent(searchTerm)}`);
    setIsOpen(false);
  };

  const formatCategoryName = (category) => {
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
    return categoryMap[category] || category;
  };

  // Generate smart suggestions based on query
  const generateSmartSuggestions = () => {
    const smartSuggestions = [];
    const lowerQuery = query.toLowerCase();

    // Category suggestions based on query
    const categoryMatches = [
      { query: 'laptop', category: 'laptops', name: 'Laptops' },
      { query: 'phone', category: 'smartphones', name: 'Smartphones' },
      { query: 'tablet', category: 'tablets', name: 'Tablets' },
      { query: 'headphone', category: 'headphones', name: 'Headphones' },
      { query: 'watch', category: 'smartwatches', name: 'Smart Watches' },
      { query: 'camera', category: 'cameras', name: 'Cameras' },
      { query: 'game', category: 'gaming', name: 'Gaming' },
      { query: 'accessory', category: 'accessories', name: 'Accessories' },
      { query: 'electronic', category: 'electronics', name: 'Electronics' },
      { query: 'cloth', category: 'clothing', name: 'Clothing' },
      { query: 'book', category: 'books', name: 'Books' },
      { query: 'home', category: 'home', name: 'Home' },
      { query: 'sport', category: 'sports', name: 'Sports' },
      { query: 'beauty', category: 'beauty', name: 'Beauty' }
    ];

    // Check for category matches
    categoryMatches.forEach(match => {
      if (lowerQuery.includes(match.query)) {
        smartSuggestions.push({
          type: 'category',
          text: `Browse ${match.name}`,
          query: match.category
        });
      }
    });

    // Brand suggestions
    const brandMatches = [
      { query: 'apple', brand: 'Apple' },
      { query: 'samsung', brand: 'Samsung' },
      { query: 'dell', brand: 'Dell' },
      { query: 'hp', brand: 'HP' },
      { query: 'lenovo', brand: 'Lenovo' },
      { query: 'sony', brand: 'Sony' },
      { query: 'lg', brand: 'LG' },
      { query: 'nike', brand: 'Nike' },
      { query: 'adidas', brand: 'Adidas' }
    ];

    brandMatches.forEach(match => {
      if (lowerQuery.includes(match.query)) {
        smartSuggestions.push({
          type: 'brand',
          text: `${match.brand} Products`,
          query: match.brand
        });
      }
    });

    // Feature-based suggestions
    if (lowerQuery.includes('wireless')) {
      smartSuggestions.push({
        type: 'feature',
        text: 'Wireless Products',
        query: 'wireless'
      });
    }
    if (lowerQuery.includes('gaming')) {
      smartSuggestions.push({
        type: 'feature',
        text: 'Gaming Products',
        query: 'gaming'
      });
    }
    if (lowerQuery.includes('pro')) {
      smartSuggestions.push({
        type: 'feature',
        text: 'Pro Series Products',
        query: 'pro'
      });
    }

    return smartSuggestions.slice(0, 3);
  };

  const smartSuggestions = generateSmartSuggestions();

  return (
    <div ref={searchRef} className="relative w-full max-w-lg">
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products, brands, categories..."
          className="w-full px-4 py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          onFocus={() => {
            if (query.length >= 2 || recentSearches.length > 0) {
              setIsOpen(true);
            }
          }}
        />
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </form>

      {/* Search Results Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-xl z-50 mt-1 max-h-96 overflow-y-auto">
          {/* Recent Searches - Show when query is empty or short */}
          {!loading && query.length < 2 && recentSearches.length > 0 && (
            <div className="border-b border-gray-100">
              <div className="px-4 py-2 text-xs font-semibold text-gray-500 bg-gray-50 uppercase tracking-wide">
                Recent Searches
              </div>
              {recentSearches.map((searchTerm, index) => (
                <button
                  key={index}
                  onClick={() => handleRecentSearchClick(searchTerm)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center space-x-3 border-b border-gray-100 last:border-b-0"
                >
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm text-gray-700">{searchTerm}</span>
                </button>
              ))}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="p-4 text-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          )}

          {/* Smart Suggestions */}
          {!loading && smartSuggestions.length > 0 && (
            <div className="border-b border-gray-100">
              <div className="px-4 py-2 text-xs font-semibold text-gray-500 bg-gray-50 uppercase tracking-wide">
                Quick Links
              </div>
              {smartSuggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center space-x-3 border-b border-gray-100 last:border-b-0"
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    suggestion.type === 'category' 
                      ? 'bg-green-100 text-green-600'
                      : suggestion.type === 'brand'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-purple-100 text-purple-600'
                  }`}>
                    {suggestion.type === 'category' ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    ) : suggestion.type === 'brand' ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-gray-700">{suggestion.text}</span>
                </button>
              ))}
            </div>
          )}

          {/* Products Results */}
          {!loading && results.length > 0 && (
            <div className="border-b border-gray-100">
              <div className="px-4 py-2 text-xs font-semibold text-gray-500 bg-gray-50 uppercase tracking-wide">
                Products
              </div>
              {results.map((product) => (
                <button
                  key={product._id}
                  onClick={() => handleProductClick(product._id)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center space-x-3 border-b border-gray-100 last:border-b-0"
                >
                  <img
                    src={product.images?.[0]?.url || '/images/placeholder-product.jpg'}
                    alt={product.name}
                    className="w-10 h-10 object-cover rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {product.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      ${product.price} • {formatCategoryName(product.category)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Search Suggestions from API */}
          {!loading && suggestions.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-gray-500 bg-gray-50 uppercase tracking-wide">
                Suggestions
              </div>
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center space-x-3 border-b border-gray-100 last:border-b-0"
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    suggestion.type === 'brand' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                  }`}>
                    {suggestion.type === 'brand' ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-gray-700">
                    {suggestion.type === 'brand' ? `Brand: ${suggestion.text}` : `Category: ${suggestion.text}`}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* No Results */}
          {!loading && query.length >= 2 && results.length === 0 && suggestions.length === 0 && smartSuggestions.length === 0 && (
            <div className="p-4 text-center text-gray-500">
              No results found for "{query}"
            </div>
          )}

          {/* View All Results */}
          {(results.length > 0 || suggestions.length > 0 || smartSuggestions.length > 0) && query.length >= 2 && (
            <div className="border-t border-gray-100">
              <button
                onClick={handleSubmit}
                className="w-full text-left px-4 py-3 text-sm font-medium text-blue-600 hover:bg-blue-50 flex items-center justify-center"
              >
                View all results for "{query}"
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;