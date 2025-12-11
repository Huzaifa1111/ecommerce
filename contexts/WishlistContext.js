'use client';
import { createContext, useContext, useReducer, useEffect } from 'react';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

const wishlistReducer = (state, action) => {
  switch (action.type) {
    case 'LOAD_WISHLIST':
      return {
        ...state,
        items: action.payload || [],
        loading: false
      };
    
    case 'ADD_TO_WISHLIST':
      // Check if product already exists in wishlist
      const existingItem = state.items.find(item => 
        item.product?._id === action.payload.product?._id
      );

      if (existingItem) {
        return state; // Already in wishlist
      }

      return {
        ...state,
        items: [...state.items, action.payload]
      };
    
    case 'REMOVE_FROM_WISHLIST':
      return {
        ...state,
        items: state.items.filter(item => item.product?._id !== action.payload)
      };
    
    case 'CLEAR_WISHLIST':
      return {
        ...state,
        items: []
      };
    
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    
    default:
      return state;
  }
};

const initialState = {
  items: [],
  loading: true
};

export function WishlistProvider({ children }) {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      loadWishlist();
    } else {
      dispatch({ type: 'LOAD_WISHLIST', payload: [] });
    }
  }, [isAuthenticated]);

  const loadWishlist = async () => {
    if (!isAuthenticated) return;

    try {
      const res = await fetch('/api/wishlist');
      const data = await res.json();
      
      if (data.success) {
        dispatch({ type: 'LOAD_WISHLIST', payload: data.wishlist });
      } else {
        console.error('Failed to load wishlist:', data.error);
        dispatch({ type: 'LOAD_WISHLIST', payload: [] });
      }
    } catch (error) {
      console.error('Failed to load wishlist:', error);
      dispatch({ type: 'LOAD_WISHLIST', payload: [] });
    }
  };

  const addToWishlist = async (product) => {
    if (!isAuthenticated) {
      return { success: false, error: 'Please login to add to wishlist' };
    }

    try {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId: product._id }),
      });

      const data = await res.json();

      if (data.success) {
        dispatch({
          type: 'ADD_TO_WISHLIST',
          payload: { product, addedAt: new Date() }
        });
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'Failed to add to wishlist' };
    }
  };

  const removeFromWishlist = async (productId) => {
    if (!isAuthenticated) {
      return { success: false, error: 'Please login to remove from wishlist' };
    }

    try {
      const res = await fetch('/api/wishlist', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId }),
      });

      const data = await res.json();

      if (data.success) {
        dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: productId });
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'Failed to remove from wishlist' };
    }
  };

  const clearWishlist = async () => {
    if (!isAuthenticated) {
      return { success: false, error: 'Please login to clear wishlist' };
    }

    try {
      const res = await fetch('/api/wishlist', {
        method: 'DELETE',
      });

      const data = await res.json();

      if (data.success) {
        dispatch({ type: 'CLEAR_WISHLIST' });
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'Failed to clear wishlist' };
    }
  };

  const isInWishlist = (productId) => {
    return state.items.some(item => item.product?._id === productId);
  };

  const getWishlistCount = () => {
    return state.items.length;
  };

  const value = {
    items: state.items,
    loading: state.loading,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    isInWishlist,
    getWishlistCount,
    reloadWishlist: loadWishlist
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return context;
}