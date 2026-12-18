import { useState } from "react";
import { Phone, UserRound, ShoppingBag } from "lucide-react";
import { Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import Products from "./pages/Products.jsx";
import CategoryHub from "./pages/CategoryHub.jsx";
import CategoryPage from "./pages/CategoryPage.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import Cart from "./pages/Cart.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Payment from "./pages/Payment.jsx";
import Confirmation from "./pages/Confirmation.jsx";
import OrderDetails from "./pages/OrderDetails.jsx";
import Recommendations from "./pages/Recommendations.jsx";
import AskAI from "./components/AskAI.jsx";
import FloatingWhatsApp from "./components/FloatingWhatsApp.jsx";
import CartQuickCheckout from "./components/CartQuickCheckout.jsx";
import Admin from "./pages/Admin.jsx";
import { useStore } from "./context/StoreContext.jsx";
import "./App.css";

const WHATSAPP_NUMBER = "2348138552507";

// All images and video are stored in public/
const products = [
  {
    id: 1,
    name: "Business Letterheads",
    description: "Professional company letterheads for your business.",
    image: "/products/letterhead.png",
    sizes: ["A4", "A5"],
    materials: ["70gsm Paper", "80gsm Paper"],
    prices: {
      "100 pieces": 15000,
      "500 pieces": 70000,
    },
  },
  {
    id: 2,
    name: "Branded Envelopes",
    description: "Custom printed envelopes for professional correspondence.",
    image: "/products/envelope.png",
    sizes: ["DL", "A5", "A4"],
    materials: ["Standard Paper", "Premium Paper"],
    basePrice: 20000,
  },
  {
    id: 3,
    name: "Hardcover Notebooks",
    description: "Premium branded notebooks for businesses and events.",
    image: "/products/notebook.png",
    sizes: ["A5", "A4"],
    materials: ["Standard Hardcover", "Premium Hardcover"],
    basePrice: 60000,
  },
  {
    id: 4,
    name: "File Jackets",
    description: "Professional corporate file jackets.",
    image: "/products/file-jacket.png",
    sizes: ["A4", "Custom Size"],
    materials: ["300gsm Card", "350gsm Card"],
    basePrice: null,
  },
  {
    id: 5,
    name: "Presentation Folders",
    description: "Beautiful branded folders for your business.",
    image: "/products/folder.png",
    sizes: ["A4", "A5"],
    materials: ["300gsm Card", "350gsm Card"],
    basePrice: 70000,
  },
  {
    id: 6,
    name: "Business Cards",
    description: "Make a lasting impression with professionally printed cards.",
    image: "/products/business card.png",
    sizes: ["Standard", "Custom Size"],
    materials: ["300gsm Card", "350gsm Card"],
    basePrice: null,
  },
];

function money(amount) {
  return "₦" + Number(amount).toLocaleString("en-NG");
}

// PRODUCT CARD
function ProductCard({ product, onAdd }) {
  const [size, setSize] = useState(product.sizes[0]);
  const [material, setMaterial] = useState(product.materials[0]);

  const [quantity, setQuantity] = useState(
    product.prices ? "100 pieces" : "Standard package"
  );

  const price = product.prices
    ? product.prices[quantity]
    : quantity === "Custom quantity"
      ? null
      : product.basePrice;

  return (
    <article className="product-card">
      <div className="product-image">
        <img src={product.image} alt={product.name} />
        <span className="product-label">PRINT9JA</span>
      </div>

      <div className="product-info">
        <h3>{product.name}</h3>
        <p>{product.description}</p>

        <label htmlFor={`size-${product.id}`}>Product Size</label>
        <select
          id={`size-${product.id}`}
          value={size}
          onChange={(event) => setSize(event.target.value)}
        >
          {product.sizes.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <label htmlFor={`material-${product.id}`}>Printing Material</label>
        <select
          id={`material-${product.id}`}
          value={material}
          onChange={(event) => setMaterial(event.target.value)}
        >
          {product.materials.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <label htmlFor={`quantity-${product.id}`}>Quantity</label>
        <select
          id={`quantity-${product.id}`}
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
        >
          {product.prices ? (
            <>
              <option value="100 pieces">100 pieces</option>
              <option value="500 pieces">500 pieces</option>
              <option value="Custom quantity">Custom quantity</option>
            </>
          ) : (
            <>
              <option value="Standard package">Standard package</option>
              <option value="Custom quantity">Custom quantity</option>
            </>
          )}
        </select>

        <div className="product-price">
          {price !== null && price !== undefined
            ? money(price)
            : "Request a Quote"}
        </div>

        <button
          className="add-cart-button"
          onClick={() =>
            onAdd(
              { ...product, price: price ?? null, unit: quantity, category: "Landing page catalogue" },
              1,
              { size, material, quantityLabel: quantity }
            )
          }
        >
          Add to Cart +
        </button>
      </div>
    </article>
  );
}

// Shared navigation keeps the cart badge visible on every route.
function SiteNavbar() {
  const { user, cartCount } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <nav className="navbar p9x-site-navbar">
      <Link to="/" className="logo-link" onClick={() => setMenuOpen(false)}>
        <img src="/print9ja-logo.png" alt="Print9ja Logo" className="logo" />
      </Link>
      <button className="menu-toggle" onClick={() => setMenuOpen(v => !v)} aria-label="Toggle navigation" aria-expanded={menuOpen}>☰</button>
      <div className={`nav-links ${menuOpen ? "show-menu" : ""}`}>
        <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
        <div className="nav-dropdown">
          <Link to="/category" className="nav-dropdown-trigger" onClick={() => setMenuOpen(false)}>Categories <span>⌄</span></Link>
          <div className="nav-dropdown-menu">
            <Link to="/category#corporate-branding" onClick={() => setMenuOpen(false)}>Corporate Branding</Link>
            <Link to="/category#event-branding" onClick={() => setMenuOpen(false)}>Event Branding</Link>
            <Link to="/category#personal-branding" onClick={() => setMenuOpen(false)}>Personal Branding</Link>
            <Link to="/category#school-branding" onClick={() => setMenuOpen(false)}>School Branding</Link>
          </div>
        </div>
        <Link to="/products" onClick={() => setMenuOpen(false)}>Products</Link>
        <Link to="/#services" onClick={() => setMenuOpen(false)}>Services</Link>
        <Link to="/#studio" onClick={() => setMenuOpen(false)}>AI Design</Link>
        <Link to="/#contact" className="p9x-nav-icon-link" onClick={() => setMenuOpen(false)} aria-label="Contact Print9ja" title="Contact"><Phone size={18}/></Link>
        <Link to={user ? "/dashboard" : "/login"} className="p9x-nav-icon-link" onClick={() => setMenuOpen(false)} aria-label={user ? "My account" : "Sign in"} title={user ? "My account" : "Sign in"}><UserRound size={19}/></Link>
      </div>
      <Link to="/cart" className="cart-nav p9x-cart-nav" aria-label={`Shopping cart, ${cartCount} items`}>
        <ShoppingBag size={19} aria-hidden="true"/> <b className="p9x-cart-badge">{cartCount}</b>
      </Link>
    </nav>
  );
}

// HOMEPAGE
function HomePage() {
  const { cart, cartCount, cartTotal, addToCart, removeFromCart } = useStore();
  const addHomeProduct = (product, quantity, options) => {
    addToCart(product, quantity, options);
  };

  const showcaseProducts = [...products, ...products];

  return (
    <div className="website">

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">WELCOME TO PRINT9JA</span>

          <h1>
            Your Ideas.
            <span>Our Creativity.</span>
            Quality Printing.
          </h1>

          <p>
            Your trusted destination for professional printing,
            graphic design, branding and creative solutions.
            We turn your ideas into beautiful realities.
          </p>

          <div className="hero-actions">
            <a href="#products" className="primary-btn">
              Explore Products →
            </a>
            <a href="#studio" className="outline-btn">
              ✨ Explore AI Design
            </a>
          </div>

          <div className="hero-benefits">
            <span>✓ Quality Printing</span>
            <span>✓ Affordable Prices</span>
            <span>✓ Professional Design</span>
          </div>
        </div>

        <div className="hero-visual">
          <video
            className="hero-animation"
            src="/print9ja-hero.webm"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
          />
        </div>
      </section>

      {/* ANIMATED PRODUCT SHOWCASE */}
      <section className="showcase">
        <div className="section-heading">
          <span>MADE FOR YOUR BRAND</span>
          <h2>Explore Our Popular Products</h2>
          <p>Quality printing solutions for every occasion.</p>
        </div>

        <div className="showcase-window">
          <div className="showcase-track">
            {showcaseProducts.map((product, index) => (
              <a
                href="#products"
                className="showcase-card"
                key={`${product.id}-${index}`}
              >
                <img src={product.image} alt={product.name} />
                <h3>{product.name}</h3>
                <strong>
                  {product.prices
                    ? "From " + money(15000)
                    : product.basePrice
                      ? money(product.basePrice)
                      : "Request a Quote"}
                </strong>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCT CATALOGUE */}
      <section className="catalogue section" id="products">
        <div className="section-heading">
          <span>SHOP PRINT9JA</span>
          <h2>Our Product Catalogue</h2>
          <p>
            Select your products, choose your specifications
            and add them to your shopping cart.
          </p>
        </div>

        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={addHomeProduct}
            />
          ))}
        </div>
      </section>

      {/* SHARED SHOPPING CART SUMMARY */}
      <section className="cart-section section" id="cart">
        <div className="section-heading">
          <span>YOUR SELECTION</span>
          <h2>Shopping Cart 🛒</h2>
          <p>{cartCount} item(s) added to your Print9ja cart.</p>
        </div>
        <div className="cart-container">
          {cart.length === 0 ? (
            <div className="empty-cart">
              <div>🛒</div><h3>Your shopping cart is empty</h3>
              <p>Explore our products and add your favourites.</p>
              <a href="#products" className="primary-btn">Browse Products</a>
            </div>
          ) : (
            <>
              {cart.slice(0, 3).map(item => (
                <div className="cart-item" key={item.key}>
                  <div><h3>{item.product.name}</h3><p>Package: {item.product.unit}</p><p>Quantity: {item.quantity}</p></div>
                  <button className="remove-button" onClick={() => removeFromCart(item.key)}>Remove</button>
                </div>
              ))}
              <div className="cart-total"><span>Subtotal of priced items</span><strong>{money(cartTotal)}</strong></div>
              <Link className="checkout-btn" to="/cart">View cart and continue →</Link>
            </>
          )}
        </div>
      </section>

      {/* SERVICES */}
      <section className="services section" id="services">
        <div className="section-heading">
          <span>WHAT WE DO</span>
          <h2>Our Creative Services</h2>
          <p>We provide complete printing and branding solutions.</p>
        </div>

        <div className="services-grid">
          {[
            ["📄", "Printing Services", "Letterheads, flyers, banners, envelopes and more."],
            ["🎨", "Graphic Design", "Creative designs that communicate your brand."],
            ["👕", "Branding", "Professional branded apparel and business materials."],
            ["📦", "Packaging", "Custom packaging and product labels."],
            ["💻", "Digital Design", "Logos, social media graphics and marketing designs."],
            ["✨", "AI Design", "Explore creative ideas with AI-powered design tools."],
          ].map(([icon, name, description]) => (
            <div className="service-card" key={name}>
              <div>{icon}</div>
              <h3>{name}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* AI DESIGN STUDIO */}
      <section className="studio section" id="studio">
        <div className="studio-content">
          <span className="hero-tag">CREATIVITY MEETS TECHNOLOGY</span>
          <h2>
            Meet Your
            <span> AI Design Studio.</span>
          </h2>
          <p>
            Imagine a design, describe your idea and explore
            creative possibilities for your business.
          </p>
          <ul>
            <li>✓ Create flyer and poster concepts.</li>
            <li>✓ Explore logo and branding ideas.</li>
            <li>✓ Preview product mockups.</li>
            <li>✓ Get professional design assistance.</li>
          </ul>
        </div>

        <div className="studio-box">
          <div className="studio-symbol">✦</div>
          <h3>What would you like to design?</h3>
          <p>Describe your creative idea below.</p>
          <textarea
            placeholder="Example: Design a green and white promotional flyer for my business..."
          />
          <button className="studio-button" disabled>
            ✨ AI Generation Coming Soon
          </button>
          <small>
            AI image generation will be activated after
            connecting an AI image generation service.
          </small>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how section" id="how">
        <div className="section-heading">
          <span>ORDER WITH EASE</span>
          <h2>How It Works</h2>
          <p>Four simple steps to get your printing done.</p>
        </div>

        <div className="steps-grid">
          {[
            ["01", "Choose", "Browse our printing products."],
            ["02", "Customise", "Select sizes, materials and quantities."],
            ["03", "Submit Order", "Review your cart and send your order."],
            ["04", "Get Delivered", "Confirm production and delivery with our team."],
          ].map(([number, title, description]) => (
            <div className="step-card" key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section className="contact section" id="contact">
        <span>LET'S CREATE SOMETHING GREAT</span>
        <h2>Ready to Print Your Ideas?</h2>
        <p>
          Contact Print9ja for enquiries, quotations,
          professional designs and printing services.
        </p>
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noreferrer"
          className="primary-btn"
        >
          Contact Us on WhatsApp →
        </a>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <img src="/print9ja-logo.png" alt="Print9ja Logo" />
        <h3>Print. Create. Inspire.</h3>
        <p>Your ideas, our creativity.</p>

        <div className="footer-links">
          <a href="#home">Home</a>
          <Link to="/category">Categories</Link>
          <a href="#products">Products</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
        </div>

        <p className="copyright">
          © {new Date().getFullYear()} Print9ja. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}

// Customer-only pages redirect visitors to sign in and remember their destination.
function Protected({ children }) {
  const { user } = useStore();
  const location = useLocation();
  return user ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

// APP ROUTES — the existing landing page and category page remain in place.
function App() {
  return (
    <>
      <SiteNavbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/category" element={<CategoryHub />} />
        <Route path="/category/:categorySlug" element={<CategoryPage />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:slug" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/order-details" element={<Protected><OrderDetails /></Protected>} />
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/payment" element={<Protected><Payment /></Protected>} />
        <Route path="/confirmation" element={<Protected><Confirmation /></Protected>} />
        <Route path="/payment-confirmation" element={<Protected><Confirmation /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Recommendations />
      <AskAI />
      <FloatingWhatsApp />
      <CartQuickCheckout />
    </>
  );
}

export default App;