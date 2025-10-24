'use client';

import { createContext, useState, useContext } from 'react';
import { v4 as uuidv4 } from 'uuid'; // We'll need to install this package

const CartContext = createContext();

export function useCart() {
  return useContext(CartContext);
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (itemToAdd) => {
    setCartItems(prevItems => {
      const newItem = {
        ...itemToAdd,
        cartId: uuidv4(), // Assign a unique ID for cart operations
        unitPrice: itemToAdd.totalPrice / itemToAdd.quantity // Store the price of a single unit
      };
      return [...prevItems, newItem];
    });
  };

  const removeFromCart = (cartId) => {
    setCartItems(prevItems => prevItems.filter(item => item.cartId !== cartId));
  };

  const updateQuantity = (cartId, newQuantity) => {
    setCartItems(prevItems => 
      prevItems.map(item => {
        if (item.cartId === cartId) {
          if (newQuantity <= 0) {
            return null; // Mark for removal
          }
          return { 
            ...item, 
            quantity: newQuantity, 
            totalPrice: item.unitPrice * newQuantity // Recalculate total price
          };
        }
        return item;
      }).filter(Boolean) // Remove items marked as null
    );
  };

  const value = {
    cartItems,
    setCartItems, // Expose setCartItems for checkout success
    addToCart,
    removeFromCart,
    updateQuantity,
    cartCount: cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0),
    cartTotal: cartItems.reduce((sum, item) => sum + (item.totalPrice || 0), 0),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
