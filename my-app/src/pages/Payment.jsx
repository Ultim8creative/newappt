import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, LockKeyhole, Copy, Check, CreditCard, Building2, ArrowLeft, CheckCircle2, Clock3, WalletCards } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import "../payment-page.css";

const money = n => `₦${Number(n || 0).toLocaleString("en-NG")}`;
const ACCOUNT_NUMBER = "8060415370";

export default function Payment() {
  const { cart, cartTotal, checkoutDetails, placeOrder } = useStore();
  const navigate = useNavigate();
  const [method, setMethod] = useState("transfer");
  const [copied, setCopied] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [reference, setReference] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [paying, setPaying] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const verifiedReference = useRef("");
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4242";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const referenceFromPaystack = params.get("reference") || params.get("trxref");
    if (!referenceFromPaystack || verifiedReference.current === referenceFromPaystack) return;
    verifiedReference.current = referenceFromPaystack;
    setPaying(true);
    setPaymentMessage("Verifying your payment securely with Paystack…");
    fetch(`${API_URL}/api/paystack/verify/${encodeURIComponent(referenceFromPaystack)}`)
      .then(async response => {
        const data = await response.json();
        if (!response.ok || !data.verified) throw new Error(data.message || "Payment could not be verified.");
        placeOrder({ method: "paystack", provider: "Paystack", reference: data.reference, paymentStatus: "Paid", verifiedAt: data.paidAt });
        navigate("/payment-confirmation", { replace: true, state: { paymentVerified: true, reference: data.reference } });
      })
      .catch(error => { setPaymentMessage(error.message); setPaying(false); });
  }, [API_URL, navigate, placeOrder]);

  async function startPaystackPayment() {
    if (!checkoutDetails?.email) { setPaymentMessage("Please provide your email address in order details."); return; }
    setPaying(true); setPaymentMessage("Connecting securely to Paystack…");
    try {
      const response = await fetch(`${API_URL}/api/paystack/initialize`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer: checkoutDetails, items: cart.map(item => ({ productId: item.product.id, quantity: item.quantity })) })
      });
      const data = await response.json();
      if (!response.ok || !data.authorizationUrl) throw new Error(data.message || "Could not start Paystack checkout.");
      window.location.assign(data.authorizationUrl);
    } catch (error) { setPaymentMessage(error.message); setPaying(false); }
  }

  if (!cart.length) return <section className="p9x-page p9x-empty"><h1>Your cart is empty</h1><Link className="p9x-button" to="/products">Browse products</Link></section>;
  if (!checkoutDetails) return <section className="p9x-page p9x-empty"><h1>Order details needed</h1><p>Please complete your delivery information first.</p><button className="p9x-button" onClick={() => navigate("/order-details")}>Enter order details</button></section>;

  async function copyAccount() {
    try { await navigator.clipboard.writeText(ACCOUNT_NUMBER); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setCopied(false); }
  }
  function finishOrder() {
    placeOrder({ method: method === "transfer" ? "bank-transfer" : "contact-me", submittedAt: new Date().toISOString(), transferReference: reference.trim(), paymentStatus: method === "transfer" ? "Awaiting manual transfer verification" : "Payment arrangement requested" });
    setShowConfirmation(false);
    navigate("/payment-confirmation", { replace: true });
  }

  return <main className="p9x-page p9x-payment-page">
    <div className="p9x-payment-topline"><Link to="/order-details"><ArrowLeft size={16}/> Back to order details</Link><span><LockKeyhole size={14}/> Secure checkout</span></div>
    <header className="p9x-payment-heading"><span className="p9x-payment-kicker">PRINT9JA CHECKOUT · STEP 3 OF 4</span><h1>Complete your payment</h1><p>Review your order and choose your preferred payment method.</p></header>
    <div className="p9x-payment-steps"><span className="done"><Check size={14}/> Cart</span><i/><span className="done"><Check size={14}/> Details</span><i/><span className="current">3&nbsp; Payment</span><i/><span>4&nbsp; Confirmation</span></div>
    <div className="p9x-payment-layout">
      <section className="p9x-payment-main">
        <div className="p9x-payment-panel">
          <div className="p9x-panel-title"><div className="p9x-payment-icon"><WalletCards size={21}/></div><div><h2>Payment method</h2><p>Choose how you would like to pay for this order.</p></div></div>
          <button type="button" className={`p9x-method-card ${method === "transfer" ? "selected" : ""}`} onClick={() => setMethod("transfer")}><span className="p9x-method-radio"/><span className="p9x-method-symbol"><Building2 size={20}/></span><span className="p9x-method-copy"><strong>Bank transfer</strong><small>Transfer directly to Print9ja's business account</small></span><span className="p9x-method-tag">Recommended</span></button>
          <button type="button" className={`p9x-method-card ${method === "paystack" ? "selected" : ""}`} onClick={() => setMethod("paystack")}><span className="p9x-method-radio"/><span className="p9x-method-symbol"><CreditCard size={20}/></span><span className="p9x-method-copy"><strong>Pay online with Paystack</strong><small>Card, bank transfer, USSD and supported channels</small></span><span className="p9x-method-tag">Secure checkout</span></button>
          <button type="button" className={`p9x-method-card ${method === "contact" ? "selected" : ""}`} onClick={() => setMethod("contact")}><span className="p9x-method-radio"/><span className="p9x-method-symbol"><CreditCard size={20}/></span><span className="p9x-method-copy"><strong>Arrange payment with us</strong><small>Our team will contact you to agree on payment.</small></span></button>
          {method === "paystack" ? <div className="p9x-contact-payment"><ShieldCheck size={22}/><div><strong>Secure payment powered by Paystack</strong><p>You will continue to Paystack's secure checkout to choose an available payment method. Print9ja will confirm your order only after Paystack verifies the payment.</p><button type="button" className="p9x-pay-submit" disabled={paying} onClick={startPaystackPayment}>{paying ? "Please wait…" : `Continue to Paystack · ${money(cartTotal)}`} <LockKeyhole size={17}/></button>{paymentMessage && <p role="status">{paymentMessage}</p>}</div></div> : method === "transfer" ? <div className="p9x-transfer-box">
            <div className="p9x-transfer-head"><div><span>TRANSFER DETAILS</span><h3>Pay to Print9ja</h3></div><span className="p9x-opay-mark">OPay</span></div>
            <div className="p9x-account-row"><div><small>Bank / provider</small><strong>OPay</strong></div><div><small>Account name</small><strong>Print9ja Gifts and signs Ltd.</strong></div></div>
            <div className="p9x-account-number"><div><small>Account number</small><strong>{ACCOUNT_NUMBER}</strong></div><button type="button" onClick={copyAccount} aria-label="Copy account number">{copied ? <Check size={17}/> : <Copy size={17}/>} {copied ? "Copied" : "Copy"}</button></div>
            <div className="p9x-transfer-amount"><span>Amount to transfer</span><strong>{money(cartTotal)}</strong></div>
            <p className="p9x-transfer-note"><ShieldCheck size={16}/> Please confirm the account name and amount in your banking app before sending.</p>
            <label className="p9x-reference-label">Transfer reference <span>Optional</span><input value={reference} onChange={e => setReference(e.target.value)} placeholder="Enter your transaction reference"/></label>
            <label className="p9x-transfer-check"><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)}/><span>I understand that my transfer will be manually checked by Print9ja before the order is marked as paid.</span></label>
          </div> : <div className="p9x-contact-payment"><ShieldCheck size={22}/><div><strong>We'll help you complete payment</strong><p>Submit your order and Print9ja will contact you using the phone number in your delivery details.</p></div></div>}
        </div>
        <div className="p9x-payment-security"><ShieldCheck size={18}/><div><strong>Your checkout information is protected</strong><p>Never share your PIN, password or one-time banking code with anyone.</p></div></div>
      </section>
      <aside className="p9x-order-summary"><div className="p9x-summary-title"><h2>Order summary</h2><span>{cart.length} {cart.length === 1 ? "item" : "items"}</span></div>
        <div className="p9x-summary-items">{cart.map(item=><div className="p9x-summary-item" key={item.key}><div className="p9x-summary-thumb"><img src={item.product.image} alt="" onError={e=>{e.currentTarget.src="/print9ja-logo.png"}}/></div><div className="p9x-summary-item-info"><strong>{item.product.name}</strong><small>Qty: {item.options?.quantity || item.quantity} · {item.options?.size || "Custom"}</small></div><b>{item.product.price ? money(item.product.price * item.quantity) : "Quote"}</b></div>)}</div>
        <div className="p9x-summary-line"><span>Subtotal</span><strong>{money(cartTotal)}</strong></div><div className="p9x-summary-line"><span>Delivery</span><strong>Confirmed separately</strong></div><div className="p9x-summary-total"><span>Total due</span><strong>{money(cartTotal)}</strong></div>
        {method !== "paystack" && <button className="p9x-pay-submit" type="button" disabled={method === "transfer" && !accepted} onClick={() => setShowConfirmation(true)}>{method === "transfer" ? "I've made the transfer" : "Submit order request"} <CheckCircle2 size={17}/></button>}
        <small className="p9x-summary-disclaimer">Paystack payments are verified with Paystack before being marked paid. Manual OPay transfers remain pending until checked by our team.</small>
      </aside>
    </div>
    {showConfirmation && <div className="p9x-payment-modal-backdrop" role="presentation"><section className="p9x-payment-modal" role="dialog" aria-modal="true" aria-labelledby="p9x-payment-modal-title"><div className="p9x-modal-check"><CheckCircle2 size={32}/></div><h2 id="p9x-payment-modal-title">{method === "transfer" ? "Have you completed the transfer?" : "Submit your order request?"}</h2><p>{method === "transfer" ? "Your order will be submitted for manual payment verification. This confirmation does not mean the funds have been received." : "Print9ja will contact you to arrange payment and confirm the order."}</p><div className="p9x-modal-amount"><span>Order total</span><strong>{money(cartTotal)}</strong></div><div className="p9x-modal-actions"><button type="button" className="p9x-modal-cancel" onClick={() => setShowConfirmation(false)}>Go back</button><button type="button" className="p9x-modal-confirm" onClick={finishOrder}>Yes, submit order</button></div></section></div>}
  </main>;
}
