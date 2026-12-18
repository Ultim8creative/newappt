import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { X, CheckCircle2, ShoppingBag, Minus, Plus, Trash2, ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import "./CartQuickCheckout.css";

const money = n => `₦${Number(n || 0).toLocaleString("en-NG")}`;

export default function CartQuickCheckout() {
  const {
    recentlyAdded, setRecentlyAdded, cart, cartTotal, cartCount,
    updateQuantity, removeFromCart, user, saveOrderDetails, checkoutDetails
  } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    name: checkoutDetails?.name || user?.name || "",
    email: checkoutDetails?.email || user?.email || "",
    phone: checkoutDetails?.phone || "",
    address: checkoutDetails?.address || "",
    city: checkoutDetails?.city || "",
    notes: checkoutDetails?.notes || ""
  });
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (recentlyAdded) {
      setShowDetails(false);
      setForm({
        name: checkoutDetails?.name || user?.name || "",
        email: checkoutDetails?.email || user?.email || "",
        phone: checkoutDetails?.phone || "",
        address: checkoutDetails?.address || "",
        city: checkoutDetails?.city || "",
        notes: checkoutDetails?.notes || ""
      });
    }
  }, [recentlyAdded?.addedAt]);

  useEffect(() => {
    if (!recentlyAdded) return;
    const onKey = event => { if (event.key === "Escape") setRecentlyAdded(null); };
    document.addEventListener("keydown", onKey);
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = oldOverflow;
    };
  }, [recentlyAdded, setRecentlyAdded]);

  if (!recentlyAdded) return null;

  const update = event => setForm(value => ({ ...value, [event.target.name]: event.target.value }));
  const close = () => setRecentlyAdded(null);
  const proceed = event => {
    event.preventDefault();
    saveOrderDetails(form);
    close();
    if (user) navigate("/payment");
    else navigate("/login", { state: { from: "/payment", checkout: true, fromPopup: true } });
  };
  const image = recentlyAdded.product?.image || "/print9ja-logo.png";

  return (
    <div className="p9x-qc-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) close(); }}>
      <section className="p9x-qc-modal" role="dialog" aria-modal="true" aria-labelledby="p9x-qc-title">
        <button className="p9x-qc-close" type="button" onClick={close} aria-label="Close checkout popup"><X size={20}/></button>
        <div className="p9x-qc-top">
          <div className="p9x-qc-success"><CheckCircle2 size={19}/> Added to your cart</div>
          <span className="p9x-qc-brand">PRINT9JA · QUICK CHECKOUT</span>
          <h2 id="p9x-qc-title">Great choice. Let's complete your order.</h2>
          <p>Your item is in the cart. Review your selection and continue securely.</p>
        </div>
        <div className="p9x-qc-body">
          <div className="p9x-qc-left">
            <div className="p9x-qc-added">
              <img src={image} alt={recentlyAdded.product?.name || "Added product"} onError={event => { event.currentTarget.src = "/print9ja-logo.png"; }}/>
              <div><small>JUST ADDED</small><strong>{recentlyAdded.product?.name}</strong><span>{recentlyAdded.product?.unit || "Standard package"}</span></div>
              <CheckCircle2 size={19}/>
            </div>
            <div className="p9x-qc-items-head"><strong>Your order</strong><span>{cartCount} item(s)</span></div>
            <div className="p9x-qc-items">
              {cart.map(item => (
                <div className="p9x-qc-item" key={item.key}>
                  <div className="p9x-qc-item-copy">
                    <strong>{item.product.name}</strong>
                    <small>{item.options?.size || "Standard"} · {item.options?.material || "Standard"}</small>
                    <b>{item.product.price == null ? "Quote required" : money(item.product.price * item.quantity)}</b>
                  </div>
                  <div className="p9x-qc-controls">
                    <button type="button" aria-label={`Decrease ${item.product.name} quantity`} onClick={() => updateQuantity(item.key, Math.max(1,item.quantity-1))}><Minus size={13}/></button>
                    <span>{item.quantity}</span>
                    <button type="button" aria-label={`Increase ${item.product.name} quantity`} onClick={() => updateQuantity(item.key,item.quantity+1)}><Plus size={13}/></button>
                    <button type="button" className="p9x-qc-remove" aria-label={`Remove ${item.product.name}`} onClick={() => removeFromCart(item.key)}><Trash2 size={14}/></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="p9x-qc-total"><span>Subtotal</span><strong>{money(cartTotal)}</strong></div>
            <div className="p9x-qc-assurance"><span><ShieldCheck size={15}/> Secure payment options</span><span><Truck size={15}/> Delivery confirmed separately</span></div>
          </div>
          <div className="p9x-qc-right">
            {!showDetails ? (
              <div className="p9x-qc-next">
                <span className="p9x-qc-step">NEXT STEP</span>
                <h3>Ready to place your order?</h3>
                <p>Enter your contact and delivery details, then choose Paystack or bank transfer on the next step.</p>
                <button className="p9x-qc-primary" type="button" onClick={() => setShowDetails(true)} disabled={!cart.length}>Continue to order details <ArrowRight size={17}/></button>
                <button className="p9x-qc-secondary" type="button" onClick={close}>Continue shopping</button>
                <small>You'll be able to review your order before payment.</small>
              </div>
            ) : (
              <form className="p9x-qc-form" onSubmit={proceed}>
                <div><span className="p9x-qc-step">CUSTOMER DETAILS</span><h3>Where should we reach you?</h3></div>
                <label>Full name<input name="name" value={form.name} onChange={update} autoComplete="name" required/></label>
                <label>Email address<input type="email" name="email" value={form.email} onChange={update} autoComplete="email" required/></label>
                <label>Phone number<input type="tel" name="phone" value={form.phone} onChange={update} autoComplete="tel" required/></label>
                <label>Delivery address<textarea name="address" value={form.address} onChange={update} rows="2" required/></label>
                <label>City / State<input name="city" value={form.city} onChange={update} required/></label>
                <label>Order notes <small>(optional)</small><textarea name="notes" value={form.notes} onChange={update} rows="2"/></label>
                <button className="p9x-qc-primary" type="submit">Continue to payment <ArrowRight size={17}/></button>
                <button className="p9x-qc-secondary" type="button" onClick={() => setShowDetails(false)}>Back to order summary</button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
