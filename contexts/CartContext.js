'use client';
import { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'LOAD_CART':
      // Filter out any items with null products
      const validItems = (action.payload || []).filter(item => item.product && item.product._id);
      return {
        ...state,
        items: validItems,
        loading: false
      };
    
    case 'ADD_ITEM':
      // Check if product exists and has _id
      if (!action.payload.product || !action.payload.product._id) {
        console.error('Invalid product in ADD_ITEM:', action.payload.product);
        return state;
      }

      const existingItem = state.items.find(item => 
        item.product && item.product._id === action.payload.product._id
      );

      if (existingItem) {
        return {
          ...state,
          items: state.items.map(item =>
            item.product && item.product._id === action.payload.product._id
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          )
        };
      } else {
        return {
          ...state,
          items: [...state.items, action.payload]
        };
      }
    
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item.product && item.product._id !== action.payload)
      };
    
    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map(item =>
          item.product && item.product._id === action.payload.productId
            ? { ...item, quantity: action.payload.quantity }
            : item
        )
      };
    
    case 'CLEAR_CART':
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

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const res = await fetch('/api/cart');
      const data = await res.json();
      
      if (data.success) {
        console.log('Cart items loaded:', data.items);
        dispatch({ type: 'LOAD_CART', payload: data.items });
      } else {
        console.error('Failed to load cart:', data.error);
        dispatch({ type: 'LOAD_CART', payload: [] });
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
      dispatch({ type: 'LOAD_CART', payload: [] });
    }
  };

  const addToCart = async (product, quantity = 1) => {
    // Validate product before adding
    if (!product || !product._id) {
      console.error('Invalid product:', product);
      return { success: false, error: 'Invalid product' };
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId: product._id, quantity }),
      });

      const data = await res.json();

      if (data.success) {
        dispatch({
          type: 'ADD_ITEM',
          payload: { product, quantity }
        });
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'Failed to add to cart' };
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const res = await fetch('/api/cart', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId }),
      });

      const data = await res.json();

      if (data.success) {
        dispatch({ type: 'REMOVE_ITEM', payload: productId });
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'Failed to remove from cart' };
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) {
      return removeFromCart(productId);
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId, quantity }),
      });

      const data = await res.json();

      if (data.success) {
        dispatch({
          type: 'UPDATE_QUANTITY',
          payload: { productId, quantity }
        });
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'Failed to update quantity' };
    }
  };

  const clearCart = async () => {
    try {
      const res = await fetch('/api/cart', {
        method: 'DELETE',
      });

      const data = await res.json();

      if (data.success) {
        dispatch({ type: 'CLEAR_CART' });
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'Failed to clear cart' };
    }
  };

  const getCartTotal = () => {
    return state.items.reduce((total, item) => {
      if (item.product && item.product.price) {
        return total + (item.product.price * item.quantity);
      }
      return total;
    }, 0);
  };

  const getCartItemsCount = () => {
    return state.items.reduce((count, item) => {
      if (item.product && item.product._id) {
        return count + item.quantity;
      }
      return count;
    }, 0);
  };

  const value = {
    items: state.items,
    loading: state.loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemsCount,
    reloadCart: loadCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}