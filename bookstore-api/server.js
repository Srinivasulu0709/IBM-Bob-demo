'use strict';

const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const jwt = require('jsonwebtoken');

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:4200';
// Secret comes from the environment; a random per-process secret is used for local demos.
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(48).toString('hex');
const TOKEN_TTL = '1h';

// ---------- In-memory data (sample only) ----------
const books = [
  { id: 1, title: 'Clean Code', author: 'Robert C. Martin', category: 'Programming', price: 33.99, rating: 4.7, stock: 25, cover: 'https://covers.openlibrary.org/b/isbn/9780132350884-M.jpg', description: 'A handbook of agile software craftsmanship.' },
  { id: 2, title: 'The Pragmatic Programmer', author: 'Andrew Hunt, David Thomas', category: 'Programming', price: 39.5, rating: 4.8, stock: 18, cover: 'https://covers.openlibrary.org/b/isbn/9780135957059-M.jpg', description: 'Your journey to mastery, 20th anniversary edition.' },
  { id: 3, title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', category: 'Programming', price: 45.0, rating: 4.9, stock: 12, cover: 'https://covers.openlibrary.org/b/isbn/9781449373320-M.jpg', description: 'The big ideas behind reliable, scalable systems.' },
  { id: 4, title: 'Dune', author: 'Frank Herbert', category: 'Science Fiction', price: 14.99, rating: 4.6, stock: 40, cover: 'https://covers.openlibrary.org/b/isbn/9780441172719-M.jpg', description: 'Epic science fiction saga on the desert planet Arrakis.' },
  { id: 5, title: 'Neuromancer', author: 'William Gibson', category: 'Science Fiction', price: 12.5, rating: 4.3, stock: 30, cover: 'https://covers.openlibrary.org/b/isbn/9780441569595-M.jpg', description: 'The classic cyberpunk novel.' },
  { id: 6, title: 'Sapiens', author: 'Yuval Noah Harari', category: 'History', price: 18.0, rating: 4.6, stock: 22, cover: 'https://covers.openlibrary.org/b/isbn/9780062316110-M.jpg', description: 'A brief history of humankind.' },
  { id: 7, title: 'Atomic Habits', author: 'James Clear', category: 'Self-Help', price: 16.99, rating: 4.8, stock: 50, cover: 'https://covers.openlibrary.org/b/isbn/9780735211292-M.jpg', description: 'Tiny changes, remarkable results.' },
  { id: 8, title: 'The Hobbit', author: 'J.R.R. Tolkien', category: 'Fantasy', price: 11.99, rating: 4.8, stock: 35, cover: 'https://covers.openlibrary.org/b/isbn/9780547928227-M.jpg', description: 'There and back again.' },
  { id: 9, title: 'Pride and Prejudice', author: 'Jane Austen', category: 'Classics', price: 8.99, rating: 4.5, stock: 28, cover: 'https://covers.openlibrary.org/b/isbn/9780141439518-M.jpg', description: 'A timeless romance of manners and misunderstanding.' },
  { id: 10, title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Classics', price: 9.99, rating: 4.2, stock: 33, cover: 'https://covers.openlibrary.org/b/isbn/9780743273565-M.jpg', description: 'A portrait of the Jazz Age.' },
];

const users = []; // { id, name, email, salt, hash }
const carts = new Map(); // userId -> [{ bookId, quantity }]
const orders = []; // { id, userId, items, total, status, createdAt }

// ---------- Helpers ----------
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, user) {
  const candidate = Buffer.from(crypto.scryptSync(password, user.salt, 64));
  return crypto.timingSafeEqual(candidate, Buffer.from(user.hash, 'hex'));
}

// Seed demo account: demo@bookstore.com / Demo@1234
{
  const { salt, hash } = hashPassword('Demo@1234');
  users.push({ id: 1, name: 'Demo User', email: 'demo@bookstore.com', salt, hash });
}

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });
const isEmail = (v) => typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isStr = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.length <= max;

function signToken(user) {
  return jwt.sign({ sub: user.id }, JWT_SECRET, { algorithm: 'HS256', expiresIn: TOKEN_TTL });
}

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    const user = users.find((u) => u.id === payload.sub);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

function cartDetails(userId) {
  const items = (carts.get(userId) || []).map(({ bookId, quantity }) => {
    const book = books.find((b) => b.id === bookId);
    return { book, quantity, subtotal: +(book.price * quantity).toFixed(2) };
  });
  const total = +items.reduce((s, i) => s + i.subtotal, 0).toFixed(2);
  return { items, total, count: items.reduce((s, i) => s + i.quantity, 0) };
}

// ---------- App ----------
const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json({ limit: '10kb' }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 300, standardHeaders: true, legacyHeaders: false }));
const authLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: true, legacyHeaders: false });

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Auth
app.post('/api/auth/register', authLimiter, (req, res) => {
  const { name, email, password } = req.body || {};
  if (!isStr(name, 2, 100) || !isEmail(email) || !isStr(password, 8, 128)) {
    return res.status(400).json({ error: 'Invalid request' });
  }
  const normalized = email.trim().toLowerCase();
  if (users.some((u) => u.email === normalized)) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const { salt, hash } = hashPassword(password);
  const user = { id: users.length + 1, name: name.trim(), email: normalized, salt, hash };
  users.push(user);
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

app.post('/api/auth/login', authLimiter, (req, res) => {
  const { email, password } = req.body || {};
  if (!isEmail(email) || !isStr(password, 1, 128)) {
    return res.status(400).json({ error: 'Invalid request' });
  }
  const user = users.find((u) => u.email === email.trim().toLowerCase());
  if (!user || !verifyPassword(password, user)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

app.get('/api/auth/me', auth, (req, res) => res.json(publicUser(req.user)));

// Catalog
app.get('/api/categories', (_req, res) => {
  res.json([...new Set(books.map((b) => b.category))].sort());
});

app.get('/api/books', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.toLowerCase().slice(0, 100) : '';
  const category = typeof req.query.category === 'string' ? req.query.category : '';
  const result = books.filter(
    (b) =>
      (!category || b.category === category) &&
      (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
  );
  res.json(result);
});

app.get('/api/books/:id', (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.json(book);
});

// Cart
app.get('/api/cart', auth, (req, res) => res.json(cartDetails(req.user.id)));

app.post('/api/cart', auth, (req, res) => {
  const bookId = Number(req.body?.bookId);
  const quantity = Number(req.body?.quantity ?? 1);
  const book = books.find((b) => b.id === bookId);
  if (!book || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return res.status(400).json({ error: 'Invalid request' });
  }
  const cart = carts.get(req.user.id) || [];
  const line = cart.find((i) => i.bookId === bookId);
  const newQty = (line ? line.quantity : 0) + quantity;
  if (newQty > book.stock) return res.status(400).json({ error: 'Insufficient stock' });
  if (line) line.quantity = newQty;
  else cart.push({ bookId, quantity });
  carts.set(req.user.id, cart);
  res.status(201).json(cartDetails(req.user.id));
});

app.put('/api/cart/:bookId', auth, (req, res) => {
  const bookId = Number(req.params.bookId);
  const quantity = Number(req.body?.quantity);
  const book = books.find((b) => b.id === bookId);
  const cart = carts.get(req.user.id) || [];
  const line = cart.find((i) => i.bookId === bookId);
  if (!book || !line) return res.status(404).json({ error: 'Item not in cart' });
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > book.stock) {
    return res.status(400).json({ error: 'Invalid request' });
  }
  line.quantity = quantity;
  res.json(cartDetails(req.user.id));
});

app.delete('/api/cart/:bookId', auth, (req, res) => {
  const bookId = Number(req.params.bookId);
  carts.set(req.user.id, (carts.get(req.user.id) || []).filter((i) => i.bookId !== bookId));
  res.json(cartDetails(req.user.id));
});

// Orders
app.post('/api/orders', auth, (req, res) => {
  const { shippingAddress } = req.body || {};
  if (!isStr(shippingAddress, 5, 300)) return res.status(400).json({ error: 'Invalid request' });
  const cart = cartDetails(req.user.id);
  if (!cart.items.length) return res.status(400).json({ error: 'Cart is empty' });
  if (cart.items.some((i) => i.quantity > i.book.stock)) {
    return res.status(400).json({ error: 'Insufficient stock' });
  }
  cart.items.forEach((i) => { i.book.stock -= i.quantity; });
  const order = {
    id: orders.length + 1001,
    userId: req.user.id,
    items: cart.items.map((i) => ({ bookId: i.book.id, title: i.book.title, price: i.book.price, quantity: i.quantity })),
    total: cart.total,
    shippingAddress: shippingAddress.trim(),
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
  };
  orders.push(order);
  carts.set(req.user.id, []);
  res.status(201).json(order);
});

app.get('/api/orders', auth, (req, res) => {
  res.json(orders.filter((o) => o.userId === req.user.id).reverse());
});

// Fallbacks
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, _req, res, _next) => {
  console.error(JSON.stringify({ level: 'error', message: 'Unhandled error', error: err.message }));
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, HOST, () => {
  console.log(JSON.stringify({ level: 'info', message: `Bookstore API listening on http://${HOST}:${PORT}` }));
});
