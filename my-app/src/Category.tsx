import { Link } from "react-router-dom";
import "./Category.css";

const categories = [
  {
    id: "corporate-branding",
    number: "01",
    title: "Corporate Branding",
    subtitle: "Build a professional business identity.",
    description:
      "Give your business a consistent and professional appearance with quality corporate printing and branding materials.",
    products: [
      "Business cards",
      "Letterheads",
      "Branded envelopes",
      "Company profiles",
      "Corporate folders",
      "Office stationery",
      "Complimentary slips",
      "Company ID cards",
    ],
  },
  {
    id: "event-branding",
    number: "02",
    title: "Event Branding",
    subtitle: "Make every event memorable.",
    description:
      "Create a strong visual identity for conferences, weddings, celebrations, exhibitions and corporate events.",
    products: [
      "Event banners",
      "Roll-up banners",
      "Invitation cards",
      "Event backdrops",
      "Programme booklets",
      "Souvenir items",
      "Branded T-shirts",
      "Event tags and badges",
    ],
  },
  {
    id: "personal-branding",
    number: "03",
    title: "Personal Branding",
    subtitle: "Make your personal identity stand out.",
    description:
      "Personalised printing and creative products that help individuals express their style, identity and ideas.",
    products: [
      "Personalised mugs",
      "Custom T-shirts",
      "Personalised notebooks",
      "Photo prints",
      "Custom gift items",
      "Personal business cards",
      "Branded caps",
      "Personalised calendars",
    ],
  },
  {
    id: "school-branding",
    number: "04",
    title: "School Branding",
    subtitle: "Creative printing for educational institutions.",
    description:
      "Printing and branding solutions for schools, colleges, universities, educational organisations and students.",
    products: [
      "School ID cards",
      "Exercise books",
      "School diaries",
      "Certificates",
      "School files",
      "School brochures",
      "Branded uniforms",
      "Admission forms",
    ],
  },
];

function Category() {
  return (
    <div className="category-page">

      {/* NAVIGATION */}
      <nav className="category-navbar">
        <Link to="/" className="category-logo">
          <img src="/print9ja-logo.png" alt="Print9ja Logo" />
        </Link>

        <div className="category-nav-links">
          <Link to="/">Home</Link>

          <div className="category-page-dropdown">
            <Link to="/category" className="category-page-trigger">
              Categories <span>⌄</span>
            </Link>

            <div className="category-page-dropdown-menu">
              {categories.map((category) => (
                <a key={category.id} href={`#${category.id}`}>
                  {category.title}
                </a>
              ))}
            </div>
          </div>

          <Link to="/#products">Products</Link>
          <Link to="/#services">Services</Link>
          <Link to="/#contact">Contact</Link>
        </div>

        <Link to="/#products" className="category-shop-button">
          Explore Products
        </Link>
      </nav>

      {/* HERO */}
      <header className="category-hero">
        <div className="category-hero-content">
          <span className="category-eyebrow">EXPLORE PRINT9JA</span>

          <h1>
            Our Branding
            <span> Categories</span>
          </h1>

          <p>
            From corporate identity to event, personal and school branding,
            discover printing solutions designed to make your ideas stand out.
          </p>

          <Link to="/#products" className="category-hero-button">
            Explore Our Products →
          </Link>
        </div>
      </header>

      {/* CATEGORY INTRODUCTION */}
      <main className="category-main">
        <div className="category-intro">
          <span>FIND WHAT YOU NEED</span>
          <h2>Explore Our Categories</h2>
          <p>
            Select a branding category to discover the products and
            services available at Print9ja.
          </p>
        </div>

        {/* CATEGORY CARDS */}
        <div className="category-cards">
          {categories.map((category) => (
            <section
              className="category-card"
              id={category.id}
              key={category.id}
            >
              <div className="category-card-top">
                <span className="category-card-number">
                  {category.number}
                </span>
                <span className="category-card-label">
                  PRINT9JA BRANDING
                </span>
              </div>

              <h2>{category.title}</h2>
              <h3>{category.subtitle}</h3>

              <p className="category-description">
                {category.description}
              </p>

              <div className="category-products-heading">
                Available Products
              </div>

              <ul className="category-products-list">
                {category.products.map((product) => (
                  <li key={product}>
                    <span className="category-check">✓</span>
                    {product}
                  </li>
                ))}
              </ul>

              <a
                className="category-enquiry-button"
                href={`https://wa.me/2348138552507?text=${encodeURIComponent(
                  `Hello Print9ja, I am interested in ${category.title}. Please send me your available products, prices and details.`
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                Make an Enquiry →
              </a>
            </section>
          ))}
        </div>
      </main>

      {/* CALL TO ACTION */}
      <section className="category-cta">
        <span>LET'S BRING YOUR IDEAS TO LIFE</span>
        <h2>Have a Branding Project in Mind?</h2>
        <p>
          Talk to Print9ja about your printing needs and let us help
          you create something exceptional.
        </p>

        <a
          href="https://wa.me/2348138552507"
          target="_blank"
          rel="noreferrer"
        >
          Chat with Us on WhatsApp →
        </a>
      </section>

      {/* FOOTER */}
      <footer className="category-footer">
        <Link to="/" className="category-footer-logo">
          <img src="/print9ja-logo.png" alt="Print9ja Logo" />
        </Link>

        <h3>Print. Create. Inspire.</h3>
        <p>Your ideas, our creativity.</p>

        <div className="category-footer-links">
          <Link to="/">Home</Link>
          <Link to="/category">Categories</Link>
          <Link to="/#products">Products</Link>
          <Link to="/#contact">Contact</Link>
        </div>

        <p className="category-copyright">
          © {new Date().getFullYear()} Print9ja. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}

export default Category;