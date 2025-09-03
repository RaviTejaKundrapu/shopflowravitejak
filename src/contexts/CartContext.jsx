import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const syncLocalCartWithDB = async (userId) => {
    const localCartRaw = localStorage.getItem('cart');
    if (localCartRaw) {
      const localCart = JSON.parse(localCartRaw);
      if (localCart.length > 0) {
        const itemsToUpsert = localCart.map(item => ({
          user_id: userId,
          product_id: item.id,
          quantity: item.quantity,
        }));

        await supabase.from('cart').upsert(itemsToUpsert, {
          onConflict: 'user_id, product_id',
          ignoreDuplicates: false,
        });
        localStorage.removeItem('cart');
      }
    }
  };

  useEffect(() => {
    const fetchCart = async () => {
      setLoading(true);
      if (user) {
        await syncLocalCartWithDB(user.id);
        
        const { data, error } = await supabase
          .from('cart')
          .select('quantity, products(*)')
          .eq('user_id', user.id);

        if (error) {
          console.error('Error fetching cart:', error);
          setCartItems([]);
        } else {
          const formattedCart = data.map(item => ({
            ...item.products,
            quantity: item.quantity,
          }));
          setCartItems(formattedCart);
        }
      } else {
        const savedCart = localStorage.getItem('cart');
        setCartItems(savedCart ? JSON.parse(savedCart) : []);
      }
      setLoading(false);
    };

    fetchCart();
  }, [user]);

  // Persist to local storage if user is not logged in
  useEffect(() => {
    if (!user) {
      localStorage.setItem('cart', JSON.stringify(cartItems));
    }
  }, [cartItems, user]);

  const addToCart = async (product, quantity = 1) => {
    const toastId = toast.loading('Adding to cart...');
    const existingItem = cartItems.find(item => item.id === product.id);
    const newQuantity = (existingItem ? existingItem.quantity : 0) + quantity;

    if (user) {
      const { error } = await supabase
        .from('cart')
        .upsert({ user_id: user.id, product_id: product.id, quantity: newQuantity });
      
      if (error) {
        console.error('Error adding to cart:', error);
        toast.error('Failed to add item.', { id: toastId });
        return;
      }
    }

    setCartItems(prevItems => {
      if (existingItem) {
        return prevItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: newQuantity }
            : item
        );
      }
      return [...prevItems, { ...product, quantity }];
    });
    toast.success('Item added to cart!', { id: toastId });
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    if (user) {
      const { error } = await supabase
        .from('cart')
        .update({ quantity })
        .eq('user_id', user.id)
        .eq('product_id', productId);
      
      if (error) {
        console.error('Error updating quantity:', error);
        toast.error('Failed to update quantity.');
        return;
      }
    }
    
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = async (productId) => {
    if (user) {
      const { error } = await supabase
        .from('cart')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId);

      if (error) {
        console.error('Error removing from cart:', error);
        toast.error('Failed to remove item.');
        return;
      }
    }
    setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
    toast.success('Item removed from cart.');
  };

  const clearCart = async () => {
    if (user) {
      const { error } = await supabase
        .from('cart')
        .delete()
        .eq('user_id', user.id);
      
      if (error) {
        console.error('Error clearing cart:', error);
        toast.error('Failed to clear cart.');
        return;
      }
    }
    setCartItems([]);
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartItemsCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const value = {
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartTotal,
    getCartItemsCount,
    loading
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};
