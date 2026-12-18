import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useState } from "react";
import { useStore } from "../context/StoreContext.jsx";
export default function Navbar() {
 const [open,setOpen]=useState(false); const {cart,user}=useStore();
 return <header className="site-header"><div className="nav-wrap">
  <Link to="/" className="brand"><span className="brand-mark">P</span><span>Print<span className="brand-green">9ja</span><small>PRINT. CREATE. INSPIRE.</small></span></Link>
  <button className="mobile-toggle" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button>
  <nav className={open?"nav-links show":"nav-links"} onClick={()=>setOpen(false)}>
   <NavLink to="/">Home</NavLink><NavLink to="/category">Categories</NavLink><NavLink to="/products">Products</NavLink><a href="/#services">Services</a><a href="/#contact">Contact</a>
   <Link to="/cart" className="cart-link"><ShoppingBag size={18}/> Cart <b>{cart.reduce((n,x)=>n+x.quantity,0)}</b></Link>
   <Link className="nav-account" to={user?"/dashboard":"/login"}>{user?"My Account":"Sign in"}</Link>
  </nav>
 </div></header>;
}