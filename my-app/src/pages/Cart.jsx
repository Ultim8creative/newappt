import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext.jsx";
const money = n => `₦${Number(n || 0).toLocaleString("en-NG")}`;

function AccountPopup({ onClose }) {
  const { login, register } = useStore();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault(); setError("");
    if (password.trim().length < 6) { setError("Please use a password with at least 6 characters."); return; }
    if (mode === "register" && !name.trim()) { setError("Enter your full name."); return; }
    if (mode === "register") register({ name, email });
    else login(email, email.split("@")[0]);
    navigate("/order-details", { replace: true });
  }
  return <div className="p9x-modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="p9x-auth-modal" role="dialog" aria-modal="true" aria-labelledby="p9x-auth-title">
      <button className="p9x-modal-close" onClick={onClose} aria-label="Close sign in popup">×</button>
      <span className="p9x-kicker">YOUR PRINT9JA ACCOUNT</span>
      <h2 id="p9x-auth-title">{mode === "login" ? "Sign in to continue" : "Create your account"}</h2>
      <p>Sign in or create an account to save your order details and continue to checkout.</p>
      <div className="p9x-auth-tabs"><button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Sign in</button><button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Create account</button></div>
      <form onSubmit={submit}>
        {mode === "register" && <><label className="p9x-label">Full name</label><input className="p9x-input" value={name} onChange={e => setName(e.target.value)} autoComplete="name" required /></>}
        <label className="p9x-label">Email address</label><input className="p9x-input" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
        <label className="p9x-label">Password</label><input className="p9x-input" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength="6" required />
        {error && <p className="p9x-error">{error}</p>}
        <button className="p9x-button p9x-wide" type="submit">{mode === "login" ? "Sign in and continue" : "Create account and continue"}</button>
      </form>
      <small className="p9x-muted">Demo account flow: account information is stored in this browser only. Connect a secure authentication service before accepting real customer accounts.</small>
    </section>
  </div>;
}

export default function Cart() {
  const { cart, cartCount, cartTotal, user, updateQuantity, removeFromCart } = useStore();
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(() => !user && cart.length > 0);
  const continueToOrder = () => user ? navigate("/order-details") : setShowAuth(true);
  return <section className="p9x-page">
    <header className="p9x-heading"><span>YOUR ORDER</span><h1>Shopping cart</h1><p>{cartCount} item(s) selected. Review your products before checkout.</p></header>
    <div className="p9x-cart">
      {!cart.length ? <div className="p9x-empty"><h2>Your cart is empty</h2><p>Browse our catalogue and add products to get started.</p><Link className="p9x-button" to="/products">Explore products</Link></div> : <>
        {cart.map(item => <div className="p9x-cart-row" key={item.key}>
          <div className="p9x-cart-product"><h3>{item.product.name}</h3><p>{item.product.unit || "Standard package"} · {item.product.price == null ? "Quote required" : money(item.product.price)}</p>
            {item.options?.size && <p>Size: {item.options.size}</p>}{item.options?.material && <p>Material: {item.options.material}</p>}{item.options?.notes && <p>Instructions: {item.options.notes}</p>}
          </div>
          <input aria-label={`Quantity for ${item.product.name}`} type="number" min="1" value={item.quantity} onChange={e => updateQuantity(item.key, e.target.value)} />
          <strong>{item.product.price == null ? "Quote" : money(item.product.price * item.quantity)}</strong>
          <button className="p9x-remove" onClick={() => removeFromCart(item.key)}>Remove</button>
        </div>)}
        <div className="p9x-total"><span>Subtotal of priced products</span><strong>{money(cartTotal)}</strong></div>
        <p className="p9x-muted">Products marked as quote required will be confirmed by Print9ja before payment.</p>
        <button className="p9x-button p9x-wide" onClick={continueToOrder}>{user ? "Continue to order details" : "Sign in / Create account to continue"} →</button>
        <Link className="p9x-back" to="/products">Continue shopping</Link>
      </>}
    </div>
    {showAuth && !user && cart.length > 0 && <AccountPopup onClose={() => setShowAuth(false)} />}
  </section>;
}
