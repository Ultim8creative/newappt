import React, { createContext, useContext, useMemo, useState } from "react";
import { products } from "../data/products.js";

const StoreContext = createContext(null);
const read = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const itemTotal = item => Number.isFinite(Number(item.product?.price))
  ? Number(item.product.price) * item.quantity : 0;

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => read("print9ja-cart", []));
  const [user, setUser] = useState(() => read("print9ja-user", null));
  const [lastOrder, setLastOrder] = useState(() => read("print9ja-last-order", null));
  const [checkoutDetails, setCheckoutDetails] = useState(() => read("print9ja-checkout", null));
  const [recentlyAdded, setRecentlyAdded] = useState(null);

  const saveCart = next => { setCart(next); write("print9ja-cart", next); };
  const addToCart = (product, quantity = 1, options = {}) => {
    const normalized = {
      ...product,
      price: product.price ?? product.basePrice ?? null,
      unit: product.unit || options.quantityLabel || "1 piece",
    };
    const key = `${product.id}-${JSON.stringify(options)}`;
    const found = cart.find(item => item.key === key);
    const addedQuantity = Math.max(1, Number(quantity) || 1);
    const nextCart = found
      ? cart.map(item => item.key === key ? { ...item, quantity: item.quantity + addedQuantity } : item)
      : [...cart, { key, product: normalized, quantity: addedQuantity, options }];
    saveCart(nextCart);
    const addedItem = nextCart.find(item => item.key === key);
    setRecentlyAdded({ ...addedItem, addedAt: Date.now() });
  };
  const removeFromCart = key => saveCart(cart.filter(item => item.key !== key));
  const updateQuantity = (key, quantity) => saveCart(cart.map(item => item.key === key
    ? { ...item, quantity: Math.max(1, Number(quantity) || 1) } : item));
  const clearCart = () => saveCart([]);
  const login = (email, name = "Print9ja Customer") => {
    const next = { email: email.trim().toLowerCase(), name: name.trim() || "Print9ja Customer" };
    setUser(next); write("print9ja-user", next); return next;
  };
  const register = ({ name, email }) => login(email, name);
  const logout = () => { setUser(null); localStorage.removeItem("print9ja-user"); };
  const saveOrderDetails = details => { setCheckoutDetails(details); write("print9ja-checkout", details); };
  const placeOrder = payment => {
    const order = {
      id: `P9-${Date.now().toString().slice(-8)}`,
      items: cart,
      total: cart.reduce((sum, item) => sum + itemTotal(item), 0),
      details: checkoutDetails || {},
      payment: payment || {},
      paymentStatus: payment?.method === "bank-transfer" ? "Awaiting transfer verification" : "Payment arrangement requested",
      status: "Order received",
      createdAt: new Date().toISOString(),
    };
    setLastOrder(order); write("print9ja-last-order", order);
    // Store a copy on the server so the admin dashboard can review orders across devices.
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:4242"}/api/orders`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) }).catch(error => console.error("Order sync failed:", error));
    clearCart(); setCheckoutDetails(null); localStorage.removeItem("print9ja-checkout");
    return order;
  };
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + itemTotal(item), 0);
  const value = useMemo(() => ({
    products, cart, user, lastOrder, checkoutDetails, recentlyAdded,
    addToCart, removeFromCart, setRecentlyAdded,
    updateQuantity, clearCart, login, register, logout, saveOrderDetails, placeOrder,
    cartCount, cartTotal,
  }), [cart, user, lastOrder, checkoutDetails, recentlyAdded, cartCount, cartTotal]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider");
  return value;
}
