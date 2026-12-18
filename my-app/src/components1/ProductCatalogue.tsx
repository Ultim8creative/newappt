
import { useState } from "react";
import "./ProductCatalogue.css";

type Product = {
  id: number;
  name: string;
  image: string;
  description: string;
  price: number | null;
  sizes: string[];
  materials: string[];
  quantityPrices?: Record<string, number>;
};

type CartItem = {
  id: number;
  name: string;
  size: string;
  material: string;
  quantity: string;
  price: number | null;
};

const products: Product[] = [
  {
    id: 1,
    name: "Business Letterheads",
    image: "/src/assets/products/letterhead.png",
    description: "Professional branded company letterheads.",
    price: null,
    sizes: ["A4", "A5"],
    materials: ["70gsm Paper", "80gsm Paper"],
    quantityPrices: {
      "100": 15000,
      "500": 70000,
    },
  },
  {
    id: 2,
    name: "Branded Envelopes",
    image: "/src/assets/products/envelope.png",
    description: "Custom printed business envelopes.",
    price: 20000,
    sizes: ["DL", "A5", "A4"],
    materials: ["Standard Paper", "Premium Paper"],
  },
  {
    id: 3,
    name: "Hardcover Notebooks",
    image: "/src/assets/products/notebook.png",
    description: "Custom branded hardcover notebooks.",
    price: 60000,
    sizes: ["A5", "A4"],
    materials: ["Hardcover", "Premium Hardcover"],
  },
  {
    id: 4,
    name: "File Jackets",
    image: "/src/assets/products/file-jacket.png",
    description: "Professional corporate file jackets.",
    price: null,
    sizes: ["A4", "Custom Size"],
    materials: ["300gsm Card", "350gsm Card"],
  },
  {
    id: 5,
    name: "Presentation Folders",
    image: "/src/assets/products/folder.png",
    description: "Custom folders for your business.",
    price: 70000,
    sizes: ["A4", "A5"],
    materials: ["300gsm Card", "350gsm Card"],
  },
];

function formatPrice(price: number) {
  return "₦" + price.toLocaleString("en-NG");
}

function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: (item: CartItem) => void;
}) {
  const [size, setSize] = useState(product.sizes[0]);
  const [material, setMaterial] = useState(product.materials[0]);
  const [quantity, setQuantity] = useState(
    product.quantityPrices ? "100" : "1"
  );

  const price = product.quantityPrices
    ? product.quantityPrices[quantity] ?? null
    : product.price;

  return (
    <div className="catalogue-card">
      <img src={product.image} alt={product.name} />

      <div className="catalogue-details">
        <h3>{product.name}</h3>
        <p>{product.description}</p>

        <label>Choose Size</label>
        <select value={size} onChange={(e) => setSize(e.target.value)}>
          {product.sizes.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <label>Choose Material</label>
        <select
          value={material}
          onChange={(e) => setMaterial(e.target.value)}
        >
          {product.materials.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <label>Quantity / Package</label>
        <select
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        >
          {product.quantityPrices ? (
            <>
              <option value="100">100 pieces</option>
              <option value="500">500 pieces</option>
              <option value="custom">Custom quantity</option>
            </>
          ) : (
            <>
              <option value="1">1 order</option>
              <option value="custom">Custom quantity</option>
            </>
          )}
        </select>

        <div className="catalogue-price">
          {quantity === "custom" || price === null
            ? "Request a Quote"
            : formatPrice(price)}
        </div>

        <button
          className="catalogue-button"
          onClick={() =>
            onAdd({
              id: product.id,
              name: product.name,
              size,
              material,
              quantity:
                quantity === "custom"
                  ? "Custom quantity"
                  : product.quantityPrices
                    ? `${quantity} pieces`
                    : quantity === "1"
                      ? "1 order"
                      : "Custom quantity",
              price: quantity === "custom" ? null : price,
            })
          }
        >
          Add to Cart +
        </button>
      </div>
    </div>
  );
}

function ProductCatalogue() {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (item: CartItem) => {
    setCart((previous) => [...previous, item]);
  };

  const removeItem = (index: number) => {
    setCart((previous) => previous.filter((_, i) => i !== index));
  };

  const total = cart.reduce(
    (sum, item) => sum + (item.price ?? 0),
    0
  );

  const whatsappMessage = encodeURIComponent(
    "Hello Print9ja! I want to place an order:\n\n" +
      cart
        .map(
          (item, index) =>
            `${index + 1}. ${item.name}\nSize: ${item.size}\nMaterial: ${item.material}\nQuantity: ${item.quantity}\nPrice: ${item.price === null ? "Please quote" : formatPrice(item.price)}`
        )
        .join("\n\n") +
      `\n\nTotal of priced items: ${formatPrice(total)}\nPlease confirm my order.`
  );

  return (
    <section className="catalogue-section" id="catalogue">
      <div className="catalogue-heading">
        <span>SHOP PRINT9JA</span>
        <h2>Explore Our Products</h2>
        <p>Choose your products, customise and place your order.</p>
      </div>

      <div className="catalogue-grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAdd={addToCart}
          />
        ))}
      </div>

      <div className="shopping-cart">
        <h2>Your Shopping Cart ({cart.length})</h2>

        {cart.length === 0 ? (
          <p>Your cart is empty. Select a product to get started.</p>
        ) : (
          <>
            {cart.map((item, index) => (
              <div className="cart-item" key={`${item.id}-${index}`}>
                <div>
                  <strong>{item.name}</strong>
                  <p>
                    {item.size} | {item.material} | {item.quantity}
                  </p>
                  <strong>
                    {item.price === null
                      ? "Quote required"
                      : formatPrice(item.price)}
                  </strong>
                </div>

                <button onClick={() => removeItem(index)}>
                  Remove
                </button>
              </div>
            ))}

            <h3>Priced items total: {formatPrice(total)}</h3>
            <p>Items requiring quotations will be confirmed separately.</p>

            <a
              className="checkout-button"
              href={`https://wa.me/2348138552507?text=${whatsappMessage}`}
              target="_blank"
              rel="noreferrer"
            >
              Submit Order on WhatsApp →
            </a>
          </>
        )}
      </div>
    </section>
  );
}

export default ProductCatalogue;
