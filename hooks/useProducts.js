// hooks/useProducts.js
import { useState, useEffect } from 'react';

export function useProducts(filters = {}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({});

  const fetchProducts = async (customFilters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const allFilters = { ...filters, ...customFilters };
      const params = new URLSearchParams();
      
      Object.entries(allFilters).forEach(([key, value]) => {
        if (value && value !== 'all' && value !== '') {
          params.append(key, value);
        }
      });

      const res = await fetch(`/api/products?${params}`);
      const data = await res.json();
      
      if (data.success) {
        setProducts(data.products);
        setPagination(data.pagination || {});
      } else {
        setError(data.error || 'Failed to fetch products');
      }
    } catch (err) {
      setError('Network error: Failed to fetch products');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const searchProducts = async (query, searchFilters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams({ q: query, ...searchFilters });
      const res = await fetch(`/api/search?${params}`);
      const data = await res.json();
      
      if (data.success) {
        setProducts(data.products || []);
      } else {
        setError(data.error || 'Search failed');
      }
    } catch (err) {
      setError('Network error: Search failed');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getProductById = async (id) => {
    try {
      const res = await fetch(`/api/products/${id}`);
      const data = await res.json();
      
      if (data.success) {
        return data.product;
      } else {
        throw new Error(data.error || 'Product not found');
      }
    } catch (err) {
      console.error('Error fetching product:', err);
      throw err;
    }
  };

  // Fetch products when filters change
  useEffect(() => {
    fetchProducts();
  }, [filters]);

  return {
    products,
    loading,
    error,
    pagination,
    fetchProducts,
    searchProducts,
    getProductById,
    refetch: fetchProducts
  };
}