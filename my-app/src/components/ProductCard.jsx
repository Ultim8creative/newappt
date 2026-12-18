import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowUpRight, ShoppingBag, Ruler, Layers3, Palette, Sparkles } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import "../product-catalogue.css";

const money = n => `₦${Number(n).toLocaleString("en-NG")}`;
const readWishlist = () => { try { return JSON.parse(localStorage.getItem("print9ja-wishlist") || "[]"); } catch { return []; } };

export default function ProductCard({ product, compact = false }) {
  const { addToCart } = useStore();
  const [quantity, setQuantity] = useState(100);
  const [size, setSize] = useState(product.sizes?.[0] || "Standard");
  const [material, setMaterial] = useState(product.materials?.[0] || "Standard");
  const [finish, setFinish] = useState(product.finishes?.[0] || "Matte");
  const [colour, setColour] = useState(product.colours?.[0] || "Full colour");
  const [wishlisted, setWishlisted] = useState(() => readWishlist().includes(product.id));
  useEffect(() => { setWishlisted(readWishlist().includes(product.id)); }, [product.id]);
  const toggleWishlist = () => {
    const current = readWishlist();
    const next = current.includes(product.id) ? current.filter(id => id !== product.id) : [...current, product.id];
    localStorage.setItem("print9ja-wishlist", JSON.stringify(next));
    setWishlisted(next.includes(product.id));
  };
  const price = product.pricePer100 && quantity === 100 ? product.pricePer100 : null;
  const add = () => addToCart({ ...product, price, unit: `${quantity} pieces` }, 1, { quantity, size, material, finish, colour });
  return <article className={`p9x-product-card ${compact ? "is-compact" : ""}`}>
    <div className="p9x-product-visual">
      <Link to={`/products/${product.slug}`} className="p9x-product-image-link" aria-label={`View ${product.name}`}>
        <img src={product.image} alt={product.name} loading="lazy" onError={e => { e.currentTarget.src = "/print9ja-logo.png"; e.currentTarget.classList.add("p9x-image-fallback"); }} />
      </Link>
      <span className="p9x-product-tag">PRINT9JA</span>
      <button className={`p9x-wishlist ${wishlisted ? "is-saved" : ""}`} onClick={toggleWishlist} aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"} title={wishlisted ? "Saved to wishlist" : "Add to wishlist"}><Heart size={18} fill={wishlisted ? "currentColor" : "none"}/></button>
    </div>
    <div className="p9x-product-content">
      <small className="p9x-product-category">{product.category}</small>
      <h3><Link to={`/products/${product.slug}`}>{product.name}</Link></h3>
      <p className="p9x-product-description">{product.description}</p>
      <div className="p9x-product-price">{price ? money(price) : "Request a quote"}<span>{price ? ` / ${quantity} pcs` : "Pricing confirmed after specifications"}</span></div>
      <div className="p9x-product-options">
        <label><span><Ruler size={14}/> Size</span><select value={size} onChange={e=>setSize(e.target.value)}>{(product.sizes||["Standard"]).map(x=><option key={x}>{x}</option>)}</select></label>
        <label><span><Layers3 size={14}/> Material</span><select value={material} onChange={e=>setMaterial(e.target.value)}>{(product.materials||["Standard"]).map(x=><option key={x}>{x}</option>)}</select></label>
        <label><span><Sparkles size={14}/> Finish</span><select value={finish} onChange={e=>setFinish(e.target.value)}>{(product.finishes||["Matte"]).map(x=><option key={x}>{x}</option>)}</select></label>
        <label><span><Palette size={14}/> Colour</span><select value={colour} onChange={e=>setColour(e.target.value)}>{(product.colours||["Full colour"]).map(x=><option key={x}>{x}</option>)}</select></label>
        <label className="p9x-quantity-select"><span><ShoppingBag size={14}/> Quantity</span><select value={quantity} onChange={e=>setQuantity(Number(e.target.value))}>{(product.quantityOptions||[100,200,300,400,500,600,700,800,900,1000]).map(q=><option value={q} key={q}>{q.toLocaleString("en-NG")} pieces</option>)}</select></label>
      </div>
      <div className="p9x-product-footer"><Link className="p9x-details-link" to={`/products/${product.slug}`}>More details <ArrowUpRight size={15}/></Link><button className="p9x-add-button" onClick={add}>Add to cart <ShoppingBag size={16}/></button></div>
    </div>
  </article>;
}
