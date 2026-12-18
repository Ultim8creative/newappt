import { useState } from "react";
import { Link, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useStore } from "../context/StoreContext.jsx";
export default function Login() {
  const { login, register, user } = useStore();
  const navigate = useNavigate(); const location = useLocation();
  const [mode, setMode] = useState("login"); const [name, setName] = useState("");
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState("");
  if (user) return <Navigate to={location.state?.from || "/order-details"} replace />;
  function submit(e) {
    e.preventDefault(); setError("");
    if (password.trim().length < 6) { setError("Password must contain at least 6 characters."); return; }
    if (mode === "register") { if (!name.trim()) { setError("Enter your full name."); return; } register({ name, email }); }
    else login(email, email.split("@")[0]);
    navigate(location.state?.from || (location.state?.checkout ? "/order-details" : "/dashboard"), { replace: true });
  }
  return <section className="p9x-page p9x-auth"><form className="p9x-form" onSubmit={submit}>
    <span className="p9x-kicker">PRINT9JA CUSTOMER ACCOUNT</span><h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1><p>Sign in or register to continue with your print order.</p>
    <div className="p9x-auth-tabs"><button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Sign in</button><button type="button" className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Create account</button></div>
    {mode === "register" && <><label className="p9x-label">Full name</label><input className="p9x-input" value={name} onChange={e => setName(e.target.value)} autoComplete="name" required /></>}
    <label className="p9x-label">Email address</label><input className="p9x-input" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
    <label className="p9x-label">Password</label><input className="p9x-input" type="password" value={password} onChange={e => setPassword(e.target.value)} minLength="6" autoComplete={mode === "login" ? "current-password" : "new-password"} required />
    {error && <p className="p9x-error">{error}</p>}<button className="p9x-button p9x-wide" type="submit">{mode === "login" ? "Sign in" : "Create account"}</button>
    <small className="p9x-muted">This is a local demonstration account system. Connect secure authentication before production use.</small><p><Link to="/cart">Return to cart</Link></p>
  </form></section>;
}
