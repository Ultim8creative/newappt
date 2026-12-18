import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { categories, products } from "../data/products.js";
import ProductCard from "../components/ProductCard.jsx";
import "../product-catalogue.css";

function pickFive(items, seed) {
  const copy = [...items];
  let value = seed * 9301 + 49297;
  for (let i = copy.length - 1; i > 0; i--) {
    value = (value * 233280 + 49297) % 233280;
    const j = Math.floor((value / 233280) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 5);
}

export default function Recommendations() {
  const groups = useMemo(() => categories.map((category, index) => ({
    category,
    picks: pickFive(products.filter(p => p.categorySlug === category.slug), index + 19),
  })), []);
  return <section className="p9x-recommendations">
    <header className="p9x-recommendations-heading"><span><Sparkles size={15}/> DISCOVER MORE</span><h2>You may be interested in these</h2><p>Fresh ideas and popular picks from across Print9ja.</p></header>
    {groups.map(({category,picks}) => <div className="p9x-recommendation-group" key={category.slug}>
      <div className="p9x-recommendation-title"><h3>{category.name}</h3><Link to={`/category/${category.slug}`}>Explore category <ArrowRight size={15}/></Link></div>
      <div className="p9x-products-grid">{picks.slice(0,4).map(product=><ProductCard key={product.id} product={product} compact/>)}
        {picks[4] && <div className="p9x-show-more-card"><div className="p9x-show-more-blur"><ProductCard product={picks[4]} compact/></div><Link to={`/category/${category.slug}`} className="p9x-show-more-overlay"><span className="p9x-show-more-arrow"><ArrowRight size={23}/></span><strong>See more</strong><small>View all {category.name.toLowerCase()}</small></Link></div>}
      </div>
    </div>)}
  </section>;
}
