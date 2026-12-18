import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { randomUUID } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { products } from './products.js';

dotenv.config();
const app = express();
const PORT = Number(process.env.PORT || 4242);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const SECRET = process.env.PAYSTACK_SECRET_KEY;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;
const DATA_DIR = path.join(process.cwd(), 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
let savedOrders = [];
async function persistOrders() { await mkdir(DATA_DIR, { recursive: true }); await writeFile(ORDERS_FILE, JSON.stringify(savedOrders, null, 2)); }
async function loadOrders() { try { savedOrders = JSON.parse(await readFile(ORDERS_FILE, 'utf8')); } catch { savedOrders = []; } }
function requireAdmin(req, res, next) { if (!ADMIN_TOKEN || req.get('x-admin-token') !== ADMIN_TOKEN) return res.status(401).json({ message: 'Invalid admin token.' }); next(); }
app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());

// Demo order store. Replace with a persistent database before production deployment.
const pendingOrders = new Map();
const productById = new Map(products.map(product => [String(product.id), product]));

app.get('/api/admin/orders', requireAdmin, (_req, res) => res.json({ orders: savedOrders.slice().sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)) }));

app.post('/api/orders', async (req, res) => { try { const order = req.body; if (!order?.id || !Array.isArray(order.items) || !order.items.length) return res.status(400).json({ message: 'Invalid order.' }); const safe = { ...order, receivedAt: new Date().toISOString() }; const index = savedOrders.findIndex(o => o.id === safe.id); if (index >= 0) savedOrders[index] = { ...savedOrders[index], ...safe }; else savedOrders.push(safe); await persistOrders(); res.status(201).json({ saved: true }); } catch { res.status(500).json({ message: 'Could not save order.' }); } });

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'Print9ja Paystack API' }));

app.post('/api/assistant/chat', async (req, res) => {
  try {
    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    if (!OPENAI_API_KEY) {
      return res.status(503).json({ message: 'The AI assistant has not been activated yet. Please add OPENAI_API_KEY to server/.env.' });
    }

    const incoming = Array.isArray(req.body?.messages) ? req.body.messages.slice(-12) : [];
    const messages = incoming
      .filter(message => ['user', 'assistant'].includes(message?.role) && typeof message?.content === 'string')
      .map(message => ({ role: message.role, content: message.content.slice(0, 2000) }));
    if (!messages.length || messages[messages.length - 1].role !== 'user') {
      return res.status(400).json({ message: 'Please enter a question.' });
    }

    const catalogue = products.map(product => ({
      name: product.name,
      category: product.category,
      description: product.description,
      price: Number.isFinite(Number(product.price)) && Number(product.price) > 0
        ? `₦${Number(product.price).toLocaleString('en-NG')} (${product.unit || 'listed package'})`
        : 'Request a quote'
    }));

    const systemPrompt = `You are the customer support assistant for Print9ja, a Nigerian printing and branding business.
Answer quickly, politely and clearly in simple English. Help customers understand products, categories, printing options and how to place an order.
Print9ja serves Abuja, Minna and Port Harcourt. WhatsApp: +234 813 855 2507. Email: print9jahub@gmail.com.
Use ONLY the catalogue information below for exact prices. Never invent a price, delivery fee, production time, discount, stock availability, payment confirmation or order status. If a product is marked "Request a quote", explain that the customer should contact Print9ja for a quote. Prices can depend on specifications, so clarify when appropriate.
For payment, explain that customers can use the Paystack option on the website or the manual OPay transfer option shown on the payment page. Never ask for card details, passwords, OTPs or secret keys. Do not claim to access a customer's private order status; direct them to their account/order page or WhatsApp support.
Catalogue:
${JSON.stringify(catalogue)}`;

    const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        temperature: 0.4,
        max_tokens: 450
      })
    });
    const result = await aiResponse.json();
    if (!aiResponse.ok) {
      console.error('OpenAI assistant error:', result?.error?.message || aiResponse.status);
      return res.status(502).json({ message: 'The AI assistant could not respond right now. Please try again or contact us on WhatsApp.' });
    }
    const reply = result?.choices?.[0]?.message?.content?.trim();
    if (!reply) return res.status(502).json({ message: 'No response was returned. Please try again.' });
    res.json({ reply });
  } catch (error) {
    console.error('AI assistant route error:', error);
    res.status(500).json({ message: 'The AI assistant is temporarily unavailable. Please try again.' });
  }
});



app.post('/api/paystack/initialize', async (req, res) => {
  try {
    if (!SECRET) return res.status(500).json({ message: 'Paystack secret key is not configured on the server.' });
    const { customer, items } = req.body || {};
    if (!customer?.email || !/^\S+@\S+\.\S+$/.test(customer.email)) return res.status(400).json({ message: 'A valid customer email is required.' });
    if (!Array.isArray(items) || !items.length) return res.status(400).json({ message: 'Your cart is empty.' });

    // Prices are looked up from the server-side catalogue; browser-supplied prices are ignored.
    const normalizedItems = [];
    let totalNaira = 0;
    for (const item of items) {
      const product = productById.get(String(item.productId));
      const quantity = Number(item.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 1000) return res.status(400).json({ message: 'One or more cart items are invalid.' });
      if (!Number.isFinite(Number(product.price)) || Number(product.price) <= 0) return res.status(400).json({ message: `${product.name} requires a custom quote and cannot be paid online yet. Please contact Print9ja.` });
      totalNaira += Number(product.price) * quantity;
      normalizedItems.push({ productId: product.id, name: product.name, quantity, unitPrice: Number(product.price) });
    }
    const amount = Math.round(totalNaira * 100);
    if (!Number.isSafeInteger(amount) || amount < 100) return res.status(400).json({ message: 'The order total is invalid.' });

    const orderId = `P9-${randomUUID()}`;
    const reference = `P9_${randomUUID().replaceAll('-', '')}`;
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: { Authorization: `Bearer ${SECRET}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: customer.email,
        amount: String(amount),
        currency: 'NGN',
        reference,
        callback_url: `${FRONTEND_URL}/payment?payment=callback`,
        channels: ['card', 'bank', 'bank_transfer', 'ussd', 'qr', 'mobile_money'],
        metadata: { order_id: orderId, customer_name: String(customer.name || '').slice(0, 100), phone: String(customer.phone || '').slice(0, 30), custom_fields: [{ display_name: 'Print9ja Order', variable_name: 'print9ja_order', value: orderId }] }
      })
    });
    const result = await response.json();
    if (!response.ok || !result.status) return res.status(502).json({ message: result.message || 'Paystack could not initialize this payment.' });
    const paystackOrder = { id: orderId, orderId, reference, amount, total: amount / 100, currency: 'NGN', items: normalizedItems, customer, createdAt: new Date().toISOString(), payment: { method: 'paystack', reference }, paymentStatus: 'Pending Paystack verification', status: 'Order received' }; pendingOrders.set(reference, paystackOrder); savedOrders.push(paystackOrder); await persistOrders();
    res.json({ authorizationUrl: result.data.authorization_url, reference, orderId });
  } catch (error) {
    console.error('Paystack initialize error:', error);
    res.status(500).json({ message: 'Unable to start payment. Please try again.' });
  }
});

app.get('/api/paystack/verify/:reference', async (req, res) => {
  try {
    if (!SECRET) return res.status(500).json({ message: 'Paystack secret key is not configured.' });
    const reference = String(req.params.reference || '');
    const order = pendingOrders.get(reference);
    if (!order) return res.status(404).json({ message: 'Payment reference was not found. Contact Print9ja if you have completed payment.' });
    const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${SECRET}` } });
    const result = await response.json();
    const payment = result?.data;
    const verified = response.ok && result.status && payment?.status === 'success' && payment.reference === reference && payment.currency === order.currency && Number(payment.amount) === order.amount;
    if (!verified) return res.status(402).json({ verified: false, status: payment?.status || 'unverified', message: 'Paystack has not confirmed the full payment for this order.' });
    order.status = 'paid';
    order.paymentStatus = 'Paid';
    order.total = order.amount / 100;
    await persistOrders();
    order.paidAt = payment.paid_at || new Date().toISOString();
    pendingOrders.set(reference, order);
    res.json({ verified: true, orderId: order.orderId, reference, amount: order.amount / 100, currency: order.currency, paidAt: order.paidAt, items: order.items });
  } catch (error) {
    console.error('Paystack verify error:', error);
    res.status(500).json({ message: 'Payment verification failed. Please contact Print9ja before trying again.' });
  }
});

await loadOrders();
app.listen(PORT, () => console.log(`Print9ja payment API running on http://localhost:${PORT}`));
