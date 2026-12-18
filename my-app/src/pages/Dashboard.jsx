import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext.jsx";
export default function Dashboard() {
  const { user, logout, lastOrder, cartCount } = useStore();
  const navigate = useNavigate();
  return <section className="p9x-page"><header className="p9x-heading"><span>MY PRINT9JA</span><h1>Customer dashboard</h1><p>Welcome, {user?.name || "Customer"}.</p></header><div className="p9x-dashboard-grid"><article className="p9x-panel"><h2>My orders</h2>{lastOrder ? <><p>Latest order: <strong>{lastOrder.id}</strong></p><p>Status: Awaiting order confirmation</p><p>Total: ₦{lastOrder.total.toLocaleString("en-NG")}</p></> : <p>You have not placed an order in this browser session yet.</p>}</article><article className="p9x-panel"><h2>My cart</h2><p>{cartCount} item(s) currently in your cart.</p><Link className="p9x-secondary" to="/cart">View cart</Link></article><article className="p9x-panel"><h2>Account</h2><p>{user?.email}</p><button className="p9x-secondary" onClick={() => { logout(); navigate("/"); }}>Sign out</button></article></div></section>;
}
