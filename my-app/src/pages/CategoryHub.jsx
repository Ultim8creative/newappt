import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, PartyPopper, Gift, GraduationCap } from "lucide-react";
import { categories, products } from "../data/products.js";
import ProductCard from "../components/ProductCard.jsx";
import "../product-catalogue.css";
const icons = {"corporate-branding":BriefcaseBusiness,"event-branding":PartyPopper,"personal-branding":Gift,"school-branding":GraduationCap};
export default function CategoryHub(){
 return <main className="p9x-catalogue-page"><header className="p9x-catalogue-hero"><span>SHOP BY CATEGORY</span><h1>Find the right print for every idea.</h1><p>Explore curated printing and branding products. Choose your specifications, quantity and finish before adding to cart.</p></header>
 {categories.map(category=>{const Icon=icons[category.slug];const items=products.filter(p=>p.categorySlug===category.slug);return <section className="p9x-category-preview" key={category.slug}><div className="p9x-category-heading"><div className="p9x-category-icon"><Icon size={22}/></div><div><span>20 PRODUCTS</span><h2>{category.name}</h2><p>{category.description}</p></div><Link to={`/category/${category.slug}`} className="p9x-view-category">View all <ArrowRight size={16}/></Link></div>
 <div className="p9x-products-grid">{items.slice(0,4).map(p=><ProductCard key={p.id} product={p} compact/>)}<div className="p9x-show-more-card"><div className="p9x-show-more-blur"><ProductCard product={items[4]} compact/></div><Link to={`/category/${category.slug}`} className="p9x-show-more-overlay"><span className="p9x-show-more-arrow"><ArrowRight size={23}/></span><strong>Show more</strong><small>Explore all 20 products</small></Link></div></div>
 </section>})}</main>;
}
