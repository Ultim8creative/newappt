import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext.jsx";
const money = n => `₦${Number(n || 0).toLocaleString("en-NG")}`;
export default function Confirmation() {
  const { lastOrder } = useStore();
  return <section className="p9x-page p9x-empty p9x-payment-confirmation">
    <div className="p9x-success-mark">✓</div><span className="p9x-kicker">STEP 4 OF 4 · ORDER CONFIRMATION</span>
    <h1>Thank you for your order!</h1>
    {lastOrder ? <><p>Your Print9ja order reference is <strong>{lastOrder.id}</strong>.</p><p>Order subtotal: <strong>{money(lastOrder.total)}</strong></p><p>Payment method: <strong>{lastOrder.payment?.method === "paystack" ? "Paystack" : lastOrder.payment?.method === "bank-transfer" ? "OPay bank transfer" : "Arrange payment with Print9ja"}</strong></p><p className="p9x-payment-status">Payment status: {lastOrder.paymentStatus}. {lastOrder.payment?.method === "paystack" ? "Your payment has been verified successfully." : "Our team will contact you to confirm payment and production details."}</p></> : <p>Your order confirmation is not available in this browser. Please contact Print9ja if you have already submitted an order.</p>}
    <p>We appreciate your business. You can now return to the Print9ja homepage.</p>
    <div className="p9x-actions-center"><Link className="p9x-button" to="/">Back to homepage</Link><Link className="p9x-secondary" to="/dashboard">View my account</Link></div>
  </section>;
}
