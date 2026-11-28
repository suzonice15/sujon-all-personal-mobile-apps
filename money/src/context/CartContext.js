import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { readCart, saveCart } from '../db/cart';
import { refreshCart } from '../utils/cartLine';

const CartContext = createContext({ items: [], count: 0, addItem: () => {}, setItem: () => {}, removeItem: () => {}, updateQty: () => {}, clearCart: () => {}, refreshItems: () => {} });

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  // nothing is saved until the saved cart has been read, or it would be overwritten with an empty one
  const [loaded, setLoaded] = useState(false);
  // saves run one after another, so an older cart never lands after a newer one
  const saving = useRef(Promise.resolve());

  useEffect(() => {
    readCart()
      .then((saved) => {
        // a product added while reading stays
        setItems((current) => [...saved.filter((s) => !current.some((c) => c.id === s.id)), ...current]);
        setLoaded(true);
      })
      .catch((error) => console.log('Cart read failed:', error?.message));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    saving.current = saving.current
      .then(() => saveCart(items))
      .catch((error) => console.log('Cart save failed:', error?.message));
  }, [items, loaded]);

  // A package (fixedQty) is always one: its price already covers its pieces
  const addItem = useCallback((product, amount = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => i.id === product.id ? { ...product, qty: i.fixedQty ? 1 : i.qty + amount } : i);
      }
      return [...prev, { ...product, qty: product.fixedQty ? 1 : amount }];
    });
  }, []);

  // puts the product in the cart with exactly this quantity: used by "buy now", so pressing it twice does not add up
  const setItem = useCallback((product, amount = 1) => {
    const line = { ...product, qty: product.fixedQty ? 1 : amount };
    setItems((prev) => (prev.some((i) => i.id === line.id)
      ? prev.map((i) => (i.id === line.id ? line : i))
      : [...prev, line]));
  }, []);

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const updateQty = useCallback((id, delta) => {
    setItems((prev) => prev.map((i) => i.id === id && !i.fixedQty ? { ...i, qty: Math.max(1, i.qty + delta) } : i));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  // prices, point limits, commission and free delivery from the latest product data
  const refreshItems = useCallback((products) => setItems((prev) => refreshCart(prev, products).items), []);

  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider value={{ items, count, addItem, setItem, removeItem, updateQty, clearCart, refreshItems }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
