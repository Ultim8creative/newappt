import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext.jsx";
const money = n => `₦${Number(n || 0).toLocaleString("en-NG")}`;
export default function OrderDetails() {
  const { user, cart, cartTotal, checkoutDetails, saveOrderDetails } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: checkoutDetails?.name || user?.name || "", email: checkoutDetails?.email || user?.email || "", phone: checkoutDetails?.phone || "", address: checkoutDetails?.address || "", city: checkoutDetails?.city || "", notes: checkoutDetails?.notes || "" });
  useEffect(() => { if (!cart.length) navigate("/products", { replace: true }); }, [cart.length, navigate]);
  const update = e => setForm(v => ({ ...v, [e.target.name]: e.target.value }));
  function submit(e) { e.preventDefault(); saveOrderDetails(form); navigate("/payment"); }
  if (!cart.length) return null;
  return <section className="p9x-page p9x-checkout-layout">
    <header className="p9x-heading"><span>STEP 2 OF 4</span><h1>Order details</h1><p>Confirm the contact and delivery details for this order.</p></header>
    <div className="p9x-checkout-grid"><form className="p9x-form p9x-order-form" onSubmit={submit}>
      <label className="p9x-label">Full name</label><input className="p9x-input" name="name" value={form.name} onChange={update} required />
      <label className="p9x-label">Email address</label><input className="p9x-input" name="email" type="email" value={form.email} onChange={update} required />
      <label className="p9x-label">Phone number</label><input className="p9x-input" name="phone" type="tel" value={form.phone} onChange={update} required />
      <label className="p9x-label">Delivery address</label><textarea className="p9x-input" name="address" rows="3" value={form.address} onChange={update} required />
      <label className="p9x-label">City / State</label><input className="p9x-input" name="city" value={form.city} onChange={update} required />
      <label className="p9x-label">Additional order instructions (optional)</label><textarea className="p9x-input" name="notes" rows="3" value={form.notes} onChange={update} />
      <button className="p9x-button p9x-wide" type="submit">Review details and continue to payment →</button>
    </form>
    <aside className="p9x-order-summary"><h2>Order summary</h2>{cart.map(item => <div className="p9x-summary-row" key={item.key}><span>{item.product.name} × {item.quantity}</span><strong>{item.product.price == null ? "Quote" : money(item.product.price * item.quantity)}</strong></div>)}<div className="p9x-total"><span>Subtotal</span><strong>{money(cartTotal)}</strong></div><p className="p9x-muted">Any delivery or custom finishing charge will be confirmed by Print9ja.</p><Link className="p9x-back" to="/cart">← Back to cart</Link></aside></div>
  </section>;
}
