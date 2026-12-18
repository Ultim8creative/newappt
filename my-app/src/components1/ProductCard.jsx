import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext.jsx";
export default function ProductCard({product}) {
 const {addToCart}=useStore();
 return <article className="product-card"><Link to={`/products/${product.slug}`} className="product-image"><img src={product.image} alt={product.name} onError={e=>{e.currentTarget.src="/media/images/mockup-placeholder.svg"}}/><span className="image-tag">Print9ja quality</span></Link><div className="product-info"><small>{product.category}</small><h3><Link to={`/products/${product.slug}`}>{product.name}</Link></h3><div className="product-bottom"><strong>{product.price?`₦${product.price.toLocaleString("en-NG")}`:"Request quote"}</strong><button onClick={()=>addToCart(product)} className="small-btn">Add to cart</button></div><small className="unit-label">{product.unit}</small></div></article>;
}