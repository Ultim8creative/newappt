// src/App.tsx — Printify Nigeria landing page (Vite + React + TS + Tailwind)
// npm i react react-dom zustand lucide-react && npm i -D tailwindcss @tailwindcss/vite
import { useMemo, useState, type ReactNode } from "react";
import { create } from "zustand";
import {
  Truck, Search, User, ShoppingCart, Menu, X, Printer, Sparkles, Palette, Star, Plus, Minus,
  Trash2, ChevronDown, Check, MessageCircle, FileText, Shirt, Package, Megaphone, PartyPopper,
  Image as Img, Layers, ShieldCheck, Wallet, MousePointerClick, Users, Headphones,
} from "lucide-react";

/* ---------- CONFIG (easy to replace) ---------- */
const BRAND = { name: "PRINTIFY NIGERIA", tagline: "Your Ideas. Our Prints. Delivered." };
const CONTACT = { phone: "+234 000 000 0000", whatsapp: "2340000000000", email: "hello@example.com", address: "Your business address, Nigeria" };
const STATS = [ // PLACEHOLDER figures — replace with verified data
  ["500+", "Completed Projects"], ["200+", "Happy Customers"], ["30+", "Printing Solutions"], ["100%", "Commitment to Quality"],
];
const naira = (n: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);
const NG_PHONE = /^(\+234|0)[789][01]\d{8}$/;
const STATES = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"];

/* ---------- DATA ---------- */
const CATEGORIES = [
  { id: "stationery", title: "Business Stationery", icon: FileText, desc: "Business cards, letterheads, envelopes, notepads." },
  { id: "marketing", title: "Marketing & Advertising", icon: Megaphone, desc: "Flyers, posters, brochures, stickers." },
  { id: "large", title: "Large Format Printing", icon: Img, desc: "Flex banners, roll-ups, backdrops, posters." },
  { id: "packaging", title: "Packaging & Labels", icon: Package, desc: "Labels, shopping bags, custom boxes." },
  { id: "apparel", title: "Clothing & Apparel", icon: Shirt, desc: "T-shirts, polos, caps, uniforms." },
  { id: "events", title: "Events & Celebrations", icon: PartyPopper, desc: "Invitations, programmes, souvenirs, backdrops." },
];
interface Product { id: string; name: string; desc: string; cat: string; price: number | null }
const PRODUCTS: Product[] = [ // SAMPLE prices — not real
  { id: "p1", name: "Premium Business Cards", desc: "Sturdy stock, crisp finish.", cat: "stationery", price: 5000 },
  { id: "p2", name: "A5 Flyers", desc: "Vibrant full-colour print.", cat: "marketing", price: 8000 },
  { id: "p3", name: "A4 Flyers", desc: "Ideal for promos and menus.", cat: "marketing", price: 12000 },
  { id: "p4", name: "Flex Banners", desc: "Durable outdoor banners.", cat: "large", price: null },
  { id: "p5", name: "Roll-up Banners", desc: "Portable display with stand.", cat: "large", price: 25000 },
  { id: "p6", name: "Custom Stickers", desc: "Die-cut or sheet labels.", cat: "packaging", price: 6000 },
  { id: "p7", name: "Invitation Cards", desc: "Elegant cards for any event.", cat: "events", price: null },
  { id: "p8", name: "Branded T-shirts", desc: "Your logo, your colours.", cat: "apparel", price: 4500 },
];
const STEPS = [
  ["Choose Your Product", "Browse our printing catalogue and select what you need."],
  ["Customise Your Order", "Choose size, material, quantity and finishing options."],
  ["Upload Your Design", "Upload your artwork or request professional design help."],
  ["We Print & Deliver", "Approve your artwork and receive your finished products."],
];
const DESIGNS = ["Logo Design", "Business Card Design", "Flyer Design", "Banner Design", "Social Media Graphics", "Brand Identity Design"];
const WHY = [
  [Printer, "Premium Print Quality", "Sharp colours and clean finishing on every job."],
  [Wallet, "Competitive Pricing", "Clear pricing, with bulk quotes on request."],
  [MousePointerClick, "Easy Online Ordering", "Pick, customise and upload in minutes."],
  [Palette, "Professional Designers", "Print-ready artwork from a creative team."],
  [Truck, "Reliable Delivery", "Delivery options confirmed at checkout."],
  [Headphones, "Dedicated Support", "Reach us by WhatsApp, phone or email."],
] as const;
const PORTFOLIO = [ // DEMO content
  ["Business cards", "Business Branding"], ["Event banners", "Events"], ["Corporate branding", "Business Branding"],
  ["Product packaging", "Packaging"], ["Flyers", "Marketing"], ["Branded clothing", "Marketing"],
];
const TESTIMONIALS = [ // DEMO testimonials — not real reviews
  ["Sample Customer A", "Sample Business Ltd", "Placeholder review text. Replace with a real customer testimonial."],
  ["Sample Customer B", "Sample Events Co.", "Placeholder review text. Replace with a real customer testimonial."],
  ["Sample Customer C", "Sample School", "Placeholder review text. Replace with a real customer testimonial."],
];
const FAQS = [
  ["How do I place an order?", "Choose a product, customise it, upload your artwork and add it to your cart. (Checkout requires backend integration.)"],
  ["Can I upload my own design?", "Yes. You'll be able to upload print-ready artwork during customisation."],
  ["What if I don't have a design?", "Request our design team's help or explore the AI Design Studio concepts."],
  ["Do you accept bulk printing orders?", "Yes — use the quote form for bulk pricing."],
  ["How long does printing take?", "Turnaround depends on product and quantity. We'll confirm it when you order. [Edit]"],
  ["Do you deliver outside your city?", "Delivery coverage will be confirmed per location. [Edit]"],
  ["What payment methods are accepted?", "Payment is being prepared for Paystack and Flutterwave. [Edit]"],
  ["Can I track my order?", "Order tracking will be available once the backend is connected."],
];

/* ---------- STORE ---------- */
interface CartState { items: Record<string, number>; open: boolean; add: (id: string) => void; setQty: (id: string, q: number) => void; toggle: (o?: boolean) => void }
const useCart = create<CartState>((set) => ({
  items: {}, open: false,
  add: (id) => set((s) => ({ items: { ...s.items, [id]: (s.items[id] ?? 0) + 1 }, open: true })),
  setQty: (id, q) => set((s) => { const items = { ...s.items }; q <= 0 ? delete items[id] : (items[id] = q); return { items }; }),
  toggle: (o) => set((s) => ({ open: o ?? !s.open })),
}));

/* ---------- UI PRIMITIVES ---------- */
const Btn = ({ children, variant = "primary", ...p }: { variant?: "primary" | "outline" | "dark" | "light" } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...p} className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${
    { primary: "bg-orange-600 text-white shadow-lg shadow-orange-600/25 hover:bg-orange-700", outline: "border border-slate-300 text-slate-900 hover:bg-slate-50",
      dark: "bg-slate-900 text-white hover:bg-slate-800", light: "bg-white text-slate-900 hover:bg-orange-50" }[variant]} ${p.className ?? ""}`}>{children}</button>
);
const Section = ({ id, title, sub, children, tone = "" }: { id?: string; title: string; sub?: string; children: ReactNode; tone?: string }) => (
  <section id={id} className={`py-16 sm:py-20 ${tone}`}><div className="mx-auto max-w-7xl px-4 sm:px-6">
    <div className="mx-auto mb-10 max-w-2xl text-center"><h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-slate-600">{sub}</p>}</div>{children}</div></section>
);
const Tile = ({ icon: I, className = "" }: { icon: typeof Printer; className?: string }) => (
  <div className={`grid place-items-center bg-gradient-to-br from-orange-100 to-slate-100 text-orange-600 ${className}`}><I size={40} aria-hidden /></div>
);
const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
const wa = (msg = "Hello, I'd like to place a print order.") => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`;
const inputCls = "w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-200";

/* ---------- LAYOUT ---------- */
const NAV: [string, string][] = [["Home", "top"], ["Printing Services", "services"], ["Graphic Design", "design"], ["AI Design Studio", "ai"], ["How It Works", "how"], ["About Us", "why"], ["Contact", "contact"]];

function Header({ onSearch }: { onSearch: (q: string) => void }) {
  const [menu, setMenu] = useState(false), [find, setFind] = useState(false);
  const { items, toggle } = useCart(); const count = Object.values(items).reduce((a, b) => a + b, 0);
  const go = (id: string) => { setMenu(false); scrollTo(id); };
  return (<>
    <div className="bg-slate-900 px-4 py-2 text-center text-xs text-white"><Truck size={14} className="mr-2 inline text-orange-400" aria-hidden />Professional Printing Made Easy | Order Online, We Deliver Across Nigeria.</div>
    <header id="top" className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-2 font-extrabold tracking-tight text-slate-900"><span className="grid h-9 w-9 place-items-center rounded-lg bg-orange-600 text-white"><Printer size={20} aria-hidden /></span>PRINTIFY<span className="text-orange-600">NIGERIA</span></a>
        <nav aria-label="Main" className="hidden gap-6 text-sm font-medium text-slate-700 lg:flex">{NAV.map(([n, id]) => <button key={n} onClick={() => go(id)} className="hover:text-orange-600">{n}</button>)}</nav>
        <div className="flex items-center gap-1">
          <button aria-label="Search" onClick={() => setFind(!find)} className="rounded-lg p-2 hover:bg-slate-100"><Search size={20} /></button>
          <button aria-label="Account (needs backend)" className="hidden rounded-lg p-2 hover:bg-slate-100 sm:block"><User size={20} /></button>
          <button aria-label={`Cart, ${count} items`} onClick={() => toggle(true)} className="relative rounded-lg p-2 hover:bg-slate-100"><ShoppingCart size={20} />
            {count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-orange-600 text-[11px] font-bold text-white">{count}</span>}</button>
          <Btn className="ml-2 hidden !py-2 md:inline-flex" onClick={() => go("products")}>Start Your Order</Btn>
          <button aria-label="Open menu" onClick={() => setMenu(true)} className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"><Menu size={22} /></button>
        </div></div>
      {find && <div className="border-t border-slate-200 bg-white px-4 py-3"><div className="mx-auto max-w-2xl"><input autoFocus aria-label="Search products" placeholder="Search products e.g. flyers…" className={inputCls}
        onChange={(e) => { onSearch(e.target.value); scrollTo("products"); }} /></div></div>}
    </header>
    <div className={`fixed inset-0 z-50 transition ${menu ? "visible" : "invisible"}`}>
      <div onClick={() => setMenu(false)} className={`absolute inset-0 bg-slate-900/50 transition-opacity ${menu ? "opacity-100" : "opacity-0"}`} />
      <aside className={`absolute right-0 top-0 h-full w-72 bg-white p-6 shadow-2xl transition-transform ${menu ? "translate-x-0" : "translate-x-full"}`}>
        <button aria-label="Close menu" onClick={() => setMenu(false)} className="mb-6 ml-auto block"><X /></button>
        <div className="flex flex-col gap-4">{NAV.map(([n, id]) => <button key={n} onClick={() => go(id)} className="text-left text-lg font-medium">{n}</button>)}</div>
        <Btn className="mt-8 w-full" onClick={() => go("products")}>Start Your Order</Btn></aside></div>
  </>);
}

function CartDrawer() {
  const { items, open, toggle, setQty } = useCart();
  const rows = PRODUCTS.filter((p) => items[p.id]); const total = rows.reduce((s, p) => s + (p.price ?? 0) * items[p.id], 0);
  return (<div className={`fixed inset-0 z-50 ${open ? "visible" : "invisible"}`}>
    <div onClick={() => toggle(false)} className={`absolute inset-0 bg-slate-900/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
    <aside role="dialog" aria-label="Shopping cart" className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform ${open ? "translate-x-0" : "translate-x-full"}`}>
      <div className="flex items-center justify-between border-b p-5"><h2 className="text-lg font-bold">Your Cart</h2><button aria-label="Close cart" onClick={() => toggle(false)}><X /></button></div>
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {rows.length === 0 && <p className="text-slate-500">Your cart is empty.</p>}
        {rows.map((p) => (<div key={p.id} className="flex items-center gap-3 rounded-xl border p-3">
          <div className="flex-1"><p className="font-semibold">{p.name}</p><p className="text-sm text-slate-500">{p.price ? naira(p.price) : "Quote needed"}</p></div>
          <div className="flex items-center gap-2"><button aria-label="Decrease" onClick={() => setQty(p.id, items[p.id] - 1)} className="rounded border p-1"><Minus size={14} /></button>
            <span className="w-5 text-center text-sm">{items[p.id]}</span><button aria-label="Increase" onClick={() => setQty(p.id, items[p.id] + 1)} className="rounded border p-1"><Plus size={14} /></button></div>
          <button aria-label={`Remove ${p.name}`} onClick={() => setQty(p.id, 0)} className="text-red-600"><Trash2 size={16} /></button></div>))}
      </div>
      <div className="space-y-3 border-t p-5"><div className="flex justify-between font-bold"><span>Estimated total (sample prices)</span><span>{naira(total)}</span></div>
        <Btn className="w-full" onClick={() => alert("Checkout (Paystack / Flutterwave) requires backend integration.")}>Checkout</Btn>
        <p className="text-center text-xs text-slate-500">Delivery fees are confirmed separately.</p></div>
    </aside></div>);
}

/* ---------- SECTIONS ---------- */
function Hero() {
  const mocks = [[FileText, "Cards"], [Megaphone, "Flyers"], [Img, "Roll-ups"], [Package, "Packaging"], [Shirt, "T-shirts"], [Layers, "Posters"]] as const;
  return (<section className="relative overflow-hidden bg-gradient-to-b from-orange-50/60 to-white"><div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
    <div><span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold tracking-wider text-orange-700">YOUR TRUSTED ONLINE PRINT PARTNER</span>
      <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">Everything You Need to <span className="text-orange-600">Print, Brand & Stand Out.</span></h1>
      <p className="mt-5 max-w-xl text-lg text-slate-600">Order high-quality printing, professional graphic designs and custom branding products without visiting a print shop. Upload your artwork, customise your order and let us handle the rest.</p>
      <div className="mt-8 flex flex-wrap gap-3"><Btn onClick={() => scrollTo("services")}>Explore Printing Services</Btn><Btn variant="outline" onClick={() => scrollTo("contact")}>Request a Free Quote</Btn></div>
      <p className="mt-6 text-sm text-slate-500">Designed for individuals, businesses, events and organisations across Nigeria.</p></div>
    <div className="relative"><div className="grid grid-cols-3 gap-3 sm:gap-4">{mocks.map(([I, l], i) => (
      <div key={l} style={{ animation: `float ${5 + (i % 3)}s ease-in-out ${i * 0.3}s infinite` }} className={`rounded-2xl bg-white p-3 shadow-xl ring-1 ring-slate-100 ${i % 2 ? "mt-6" : ""}`}>
        <Tile icon={I} className="aspect-square rounded-xl" /><p className="mt-2 text-center text-xs font-semibold text-slate-700">{l}</p></div>))}</div>
      <div className="mx-auto mt-6 w-fit rounded-2xl bg-slate-900 p-4 text-sm text-white shadow-xl sm:absolute sm:-bottom-4 sm:left-1/2 sm:-translate-x-1/2">
        {["Quality Printing", "Professional Finishing", "Reliable Delivery"].map((t) => <p key={t} className="flex items-center gap-2"><Check size={14} className="text-orange-400" />{t}</p>)}</div></div>
    <style>{`@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}`}</style>
  </div></section>);
}

const Stats = () => (<div className="border-y border-slate-200 bg-white"><div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
  {STATS.map(([n, l]) => <div key={l} className="text-center"><p className="text-3xl font-extrabold text-orange-600">{n}</p><p className="text-sm text-slate-600">{l}</p></div>)}
  <p className="col-span-full text-center text-xs text-slate-400">Placeholder figures — replace with verified data.</p></div></div>);

function Products({ query, cat, setCat }: { query: string; cat: string; setCat: (c: string) => void }) {
  const add = useCart((s) => s.add);
  const list = useMemo(() => PRODUCTS.filter((p) => (cat === "all" || p.cat === cat) && (p.name + p.desc).toLowerCase().includes(query.toLowerCase())), [query, cat]);
  return (<Section id="products" title="Our Most Popular Printing Products" sub="Sample prices shown for demonstration. Final pricing to be supplied.">
    <div className="mb-8 flex flex-wrap justify-center gap-2">{[{ id: "all", title: "All" }, ...CATEGORIES].map((c) => (
      <button key={c.id} onClick={() => setCat(c.id)} aria-pressed={cat === c.id} className={`rounded-full px-4 py-1.5 text-sm font-medium ${cat === c.id ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>{c.title}</button>))}</div>
    {list.length === 0 && <p className="text-center text-slate-500">No products match your search.</p>}
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{list.map((p) => (
      <article key={p.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
        <Tile icon={CATEGORIES.find((c) => c.id === p.cat)!.icon} className="aspect-[4/3]" />
        <div className="p-5"><span className="text-xs font-semibold uppercase text-orange-600">{CATEGORIES.find((c) => c.id === p.cat)!.title}</span>
          <h3 className="mt-1 font-bold text-slate-900">{p.name}</h3><p className="mt-1 text-sm text-slate-600">{p.desc}</p>
          <p className="mt-3 font-bold">{p.price ? <>From {naira(p.price)} <span className="text-xs font-normal text-slate-400">(sample)</span></> : "Request a Quote"}</p>
          <Btn className="mt-4 w-full !py-2.5" onClick={() => (p.price ? add(p.id) : scrollTo("contact"))}>{p.price ? "Customise Product" : "Request a Quote"}</Btn></div></article>))}</div>
  </Section>);
}

function AIStudio() {
  const [prompt, setPrompt] = useState(""), [done, setDone] = useState(false);
  const chips = (a: string[]) => a.map((x, i) => <span key={x} className={`rounded-full border px-3 py-1 text-xs ${i === 0 ? "border-orange-600 bg-orange-50 text-orange-700" : "border-slate-300 text-slate-600"}`}>{x}</span>);
  return (<section id="ai" className="bg-slate-900 py-16 text-white sm:py-20"><div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
    <div><span className="inline-flex items-center gap-2 rounded-full bg-orange-600/20 px-3 py-1 text-xs font-bold text-orange-300"><Sparkles size={14} />AI DESIGN STUDIO · DEMO</span>
      <h2 className="mt-4 text-3xl font-bold sm:text-4xl">Bring Your Creative Ideas to Life with AI</h2>
      <p className="mt-4 text-slate-300">Don't have a design? No problem. Describe your idea and explore creative design concepts before sending your project for professional finishing.</p>
      <Btn className="mt-6" onClick={() => scrollTo("ai-demo")}>Explore AI Design Studio</Btn></div>
    <div id="ai-demo" className="rounded-2xl bg-white p-5 text-slate-900 shadow-2xl">
      <label className="text-sm font-semibold" htmlFor="prompt">Describe your design</label>
      <textarea id="prompt" value={prompt} onChange={(e) => { setPrompt(e.target.value); setDone(false); }} rows={3} placeholder="e.g. Modern flyer for a bakery grand opening" className={`${inputCls} mt-1`} />
      <p className="mt-3 text-xs font-semibold text-slate-500">PRODUCT</p><div className="mt-1 flex flex-wrap gap-2">{chips(["Flyer", "Business Card", "Banner"])}</div>
      <p className="mt-3 text-xs font-semibold text-slate-500">STYLE</p><div className="mt-1 flex flex-wrap gap-2">{chips(["Modern", "Minimal", "Bold"])}</div>
      <p className="mt-3 text-xs font-semibold text-slate-500">COLOUR</p><div className="mt-1 flex gap-2">{["bg-orange-600", "bg-slate-900", "bg-emerald-600", "bg-sky-600"].map((c) => <span key={c} className={`h-6 w-6 rounded-full ${c}`} />)}</div>
      <Btn className="mt-4 w-full" disabled={!prompt.trim()} onClick={() => setDone(true)}><Sparkles size={16} />Generate Design</Btn>
      {done && <div className="mt-4 grid grid-cols-2 gap-3" aria-live="polite"><Tile icon={Megaphone} className="aspect-[3/4] rounded-xl" /><Tile icon={FileText} className="aspect-[3/4] rounded-xl" />
        <p className="col-span-2 text-xs text-slate-500">Demo preview only. Connect an image-generation API (e.g. via your backend) to enable real generation.</p></div>}
    </div></div></section>);
}

function Portfolio() {
  const tabs = ["All", "Business Branding", "Events", "Marketing", "Packaging"], [f, setF] = useState("All");
  return (<Section id="portfolio" title="See What We've Been Creating" sub="Demonstration content — replace with real client projects.">
    <div className="mb-8 flex flex-wrap justify-center gap-2">{tabs.map((t) => <button key={t} onClick={() => setF(t)} aria-pressed={f === t} className={`rounded-full px-4 py-1.5 text-sm font-medium ${f === t ? "bg-orange-600 text-white" : "bg-slate-100 hover:bg-slate-200"}`}>{t}</button>)}</div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{PORTFOLIO.filter(([, c]) => f === "All" || c === f).map(([t, c], i) => (
      <figure key={t} className="relative overflow-hidden rounded-2xl"><Tile icon={[FileText, Img, Layers, Package, Megaphone, Shirt][i]} className={`${i % 3 === 0 ? "aspect-[4/5]" : "aspect-[4/3]"}`} />
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/80 p-4 text-white"><p className="font-semibold">{t}</p><p className="text-xs text-orange-200">{c}</p></figcaption></figure>))}</div>
  </Section>);
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (<Section id="faq" title="Frequently Asked Questions" tone="bg-slate-50"><div className="mx-auto max-w-3xl space-y-3">{FAQS.map(([q, a], i) => (
    <div key={q} className="rounded-xl border border-slate-200 bg-white"><h3><button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between p-5 text-left font-semibold">{q}
      <ChevronDown className={`transition ${open === i ? "rotate-180" : ""}`} size={18} /></button></h3>{open === i && <p className="px-5 pb-5 text-slate-600">{a}</p>}</div>))}</div></Section>);
}

function Forms() {
  const [err, setErr] = useState<Record<string, string>>({}), [ok, setOk] = useState(""), [mail, setMail] = useState(""), [mailOk, setMailOk] = useState(false);
  const submit = (kind: string) => (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>, er: Record<string, string> = {};
    if (!d.name?.trim()) er.name = "Name is required";
    if (!NG_PHONE.test((d.phone ?? "").replace(/\s/g, ""))) er.phone = "Enter a valid Nigerian number (e.g. 08012345678)";
    if (!/^\S+@\S+\.\S+$/.test(d.email ?? "")) er.email = "Enter a valid email";
    if (!d.state) er.state = "Select a state";
    if (!d.message?.trim()) er.message = "Tell us what you need";
    setErr(er); if (!Object.keys(er).length) { setOk(`${kind} captured (demo). Connect a backend to send it.`); e.currentTarget.reset(); }
  };
  const F = ({ n, ...p }: { n: string } & React.InputHTMLAttributes<HTMLInputElement>) => (<div><input name={n} aria-label={n} aria-invalid={!!err[n]} className={inputCls} {...p} />{err[n] && <p role="alert" className="mt-1 text-xs text-red-600">{err[n]}</p>}</div>);
  return (<Section id="contact" title="Request a Quote or Talk to Us" sub="Tell us what you need and we'll get back to you.">
    <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-5">
      <form onSubmit={submit("Quote request")} noValidate className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
        <F n="name" placeholder="Full name" /><F n="phone" placeholder="Phone (e.g. 08012345678)" /><F n="email" type="email" placeholder="Email" />
        <div><select name="state" aria-label="state" defaultValue="" className={inputCls}><option value="" disabled>Select state</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>{err.state && <p role="alert" className="mt-1 text-xs text-red-600">{err.state}</p>}</div>
        <div><textarea name="message" aria-label="message" rows={4} placeholder="Product, quantity, size, deadline…" className={inputCls} />{err.message && <p role="alert" className="mt-1 text-xs text-red-600">{err.message}</p>}</div>
        <Btn type="submit" className="w-full">Send Request</Btn>{ok && <p role="status" className="text-sm text-emerald-700">{ok}</p>}</form>
      <div className="space-y-4 lg:col-span-2">
        <a href={wa()} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-emerald-600 p-5 font-semibold text-white hover:bg-emerald-700"><MessageCircle />Chat on WhatsApp</a>
        <div className="rounded-2xl border border-slate-200 p-5 text-sm text-slate-600"><p>{CONTACT.phone}</p><p>{CONTACT.email}</p><p>{CONTACT.address}</p><p className="mt-2 text-xs text-slate-400">Placeholder contact details.</p></div>
        <form onSubmit={(e) => { e.preventDefault(); setMailOk(/^\S+@\S+\.\S+$/.test(mail)); }} className="rounded-2xl border border-slate-200 p-5"><p className="mb-2 font-semibold">Newsletter</p>
          <input value={mail} onChange={(e) => { setMail(e.target.value); setMailOk(false); }} aria-label="Newsletter email" placeholder="you@email.com" className={inputCls} />
          <Btn type="submit" variant="dark" className="mt-2 w-full !py-2.5">Subscribe</Btn>{mailOk && <p role="status" className="mt-2 text-sm text-emerald-700">Thanks! (demo — needs backend)</p>}</form>
      </div></div></Section>);
}

const Footer = () => (<footer className="bg-slate-900 text-sm text-slate-300"><div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-5">
  <div><p className="font-extrabold text-white">{BRAND.name}</p><p className="mt-3">Professional printing, graphic design and branding solutions for individuals and businesses.</p></div>
  {[["Quick Links", ["Home", "About Us", "Our Services", "Portfolio", "Contact"]], ["Printing Services", ["Business Cards", "Flyers", "Banners", "Packaging", "T-shirt Printing", "Invitation Cards"]],
    ["Customer Support", ["FAQs", "How It Works", "Request a Quote", "Order Tracking", "Contact Support"]]].map(([h, l]) => (
    <div key={h as string}><p className="mb-3 font-semibold text-white">{h}</p><ul className="space-y-2">{(l as string[]).map((x) => <li key={x}><a href="#products" className="hover:text-orange-400">{x}</a></li>)}</ul></div>))}
  <div><p className="mb-3 font-semibold text-white">Contact</p><p>{CONTACT.phone}</p><p>WhatsApp: +{CONTACT.whatsapp}</p><p>{CONTACT.email}</p><p>{CONTACT.address}</p>
    <p className="mt-3 text-xs">Facebook · Instagram · TikTok · LinkedIn</p></div></div>
  <div className="border-t border-slate-800 px-4 py-5 text-center text-xs">© 2026 {BRAND.name}. All Rights Reserved. · <a href="#" className="hover:text-orange-400">Privacy Policy</a> · <a href="#" className="hover:text-orange-400">Terms & Conditions</a></div></footer>);

/* ---------- APP ---------- */
export default function App() {
  const [query, setQuery] = useState(""), [cat, setCat] = useState("all");
  return (<div className="min-h-screen overflow-x-hidden bg-white font-sans text-slate-900 antialiased">
    <Header onSearch={setQuery} /><CartDrawer /><main><Hero /><Stats />
      <Section id="services" title="Everything You Need, All in One Place" sub="Discover our wide range of professional printing and branding solutions.">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{CATEGORIES.map((c) => (
          <button key={c.id} onClick={() => { setCat(c.id); scrollTo("products"); }} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <Tile icon={c.icon} className="aspect-[16/9] transition group-hover:scale-105" /><div className="p-5"><h3 className="font-bold">{c.title}</h3><p className="mt-1 text-sm text-slate-600">{c.desc}</p>
              <span className="mt-3 inline-block text-sm font-semibold text-orange-600">Explore Products →</span></div></button>))}</div></Section>
      <Products query={query} cat={cat} setCat={setCat} />
      <Section id="how" title="Professional Printing in Four Simple Steps" tone="bg-slate-50"><ol className="relative grid gap-8 md:grid-cols-4">
        <div className="absolute left-0 right-0 top-6 hidden h-px bg-orange-200 md:block" />{STEPS.map(([t, d], i) => (
          <li key={t} className="relative text-center"><span className="relative mx-auto grid h-12 w-12 place-items-center rounded-full bg-orange-600 font-bold text-white">{i + 1}</span>
            <h3 className="mt-4 font-bold">{t}</h3><p className="mt-1 text-sm text-slate-600">{d}</p></li>))}</ol></Section>
      <AIStudio />
      <Section id="design" title="Need a Professional Design?" sub="Our creative team helps transform your ideas into beautiful, print-ready designs.">
        <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-3">{DESIGNS.map((d) => <div key={d} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 font-medium"><Palette className="text-orange-600" size={20} />{d}</div>)}</div>
        <div className="mt-8 text-center"><Btn onClick={() => scrollTo("contact")}>Request a Design</Btn></div></Section>
      <Section id="why" title="Printing Made Simple. Quality Made Certain." tone="bg-slate-50"><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{WHY.map(([I, t, d]) => (
        <div key={t} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100"><span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-100 text-orange-600"><I size={22} /></span><h3 className="mt-4 font-bold">{t}</h3><p className="mt-1 text-sm text-slate-600">{d}</p></div>))}</div></Section>
      <Portfolio />
      <Section title="What Our Customers Say" sub="Demonstration testimonials — replace with real reviews." tone="bg-slate-50"><div className="grid gap-6 md:grid-cols-3">{TESTIMONIALS.map(([n, b, t]) => (
        <blockquote key={n} className="rounded-2xl bg-white p-6 shadow-sm"><div className="flex text-orange-500">{[0, 1, 2, 3, 4].map((s) => <Star key={s} size={16} fill="currentColor" />)}</div><p className="mt-3 text-slate-600">{t}</p><footer className="mt-4 text-sm"><b>{n}</b><br />{b}</footer></blockquote>))}</div></Section>
      <section className="bg-gradient-to-r from-orange-600 to-orange-500 py-16 text-center text-white"><div className="mx-auto max-w-3xl px-4"><h2 className="text-3xl font-bold sm:text-4xl">Ready to Bring Your Ideas to Life?</h2>
        <p className="mt-3 text-orange-50">Get professional printing and branding solutions without the stress. Start your order today.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3"><Btn variant="dark" onClick={() => scrollTo("products")}>Start Your Order</Btn><Btn variant="light" onClick={() => scrollTo("contact")}><Users size={16} />Talk to Our Team</Btn></div></div></section>
      <Faq /><Forms /></main><Footer /></div>);
}
