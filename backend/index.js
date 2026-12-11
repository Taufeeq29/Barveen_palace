import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ENV_FILE = path.join(__dirname, '.env');
const DIST_DIR = path.join(ROOT, 'dist');

if (fs.existsSync(ENV_FILE)) {
  for (const line of fs.readFileSync(ENV_FILE, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim();
    if (k && !(k in process.env)) process.env[k] = v;
  }
}

const PORT = Number(process.env.PORT || 5000);
const MONGODB_URI = process.env.MONGODB_URI || '';
const FRONTEND_URL = (process.env.FRONTEND_URL || '').replace(/\/$/, '');
const VALID_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

let dbInstance = null;
async function getDb() {
  if (dbInstance) return dbInstance;
  if (!MONGODB_URI) throw new Error('MONGODB_URI is not configured');
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  dbInstance = client.db('barveen_palace');
  return dbInstance;
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(candidate, 'hex'));
}

function corsHeaders(req) {
  const origin = req.headers.origin;
  const allowed = FRONTEND_URL ? FRONTEND_URL.split(',').map(s => s.trim().replace(/\/$/, '')) : [];
  const allowOrigin = !allowed.length ? '*' : (origin && allowed.includes(origin) ? origin : allowed[0]);
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization'
  };
}

function sendJson(req, res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...corsHeaders(req) });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 5e6) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json'
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders(req));
    return res.end();
  }

  if (pathname === '/api/health' && req.method === 'GET') {
    try {
      await getDb();
      return sendJson(req, res, 200, { ok: true, storage: 'mongodb' });
    } catch {
      return sendJson(req, res, 503, { ok: false, storage: 'unavailable' });
    }
  }

  // Auth: Register
  if (pathname === '/api/auth/register' && req.method === 'POST') {
    try {
      const data = await readBody(req);
      const name = String(data.name || '').trim();
      const email = String(data.email || '').trim().toLowerCase();
      const password = String(data.password || '');
      if (!name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 6) {
        return sendJson(req, res, 400, { error: 'Valid name, email, and 6+ character password are required.' });
      }
      const db = await getDb();
      const clients = db.collection('clients');
      const existing = await clients.findOne({ email });
      if (existing) {
        return sendJson(req, res, 409, { error: 'An account with this email already exists. Please sign in.' });
      }
      const user = { name, email, passwordHash: hashPassword(password), createdAt: new Date().toISOString() };
      await clients.insertOne(user);
      return sendJson(req, res, 201, { user: { name, email } });
    } catch {
      return sendJson(req, res, 500, { error: 'Unable to register account right now.' });
    }
  }

  // Auth: Login
  if (pathname === '/api/auth/login' && req.method === 'POST') {
    try {
      const data = await readBody(req);
      const email = String(data.email || '').trim().toLowerCase();
      const password = String(data.password || '');
      if (!email || !password) {
        return sendJson(req, res, 400, { error: 'Email and password are required.' });
      }
      const db = await getDb();
      const client = await db.collection('clients').findOne({ email });
      if (!client) {
        return sendJson(req, res, 401, { error: 'No account found for this email. Please create an account first.' });
      }
      if (!verifyPassword(password, client.passwordHash)) {
        return sendJson(req, res, 401, { error: 'Incorrect password. Please try again.' });
      }
      return sendJson(req, res, 200, { user: { name: client.name, email: client.email } });
    } catch {
      return sendJson(req, res, 500, { error: 'Unable to sign in right now.' });
    }
  }

  // Products: List
  if (pathname === '/api/products' && req.method === 'GET') {
    try {
      const db = await getDb();
      const products = await db.collection('products').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
      return sendJson(req, res, 200, { products });
    } catch {
      return sendJson(req, res, 500, { error: 'Unable to load products.' });
    }
  }

  // Products: Create
  if (pathname === '/api/products' && req.method === 'POST') {
    try {
      const data = await readBody(req);
      const name = String(data.name || '').trim();
      const desc = String(data.desc || '').trim();
      const price = Number(data.price);
      const images = Array.isArray(data.images) ? data.images.map(s => String(s || '').trim()).filter(Boolean).slice(0, 3) : [];
      if (!name || !desc || !Number.isFinite(price) || price <= 0 || !images.length) {
        return sendJson(req, res, 400, { error: 'Name, description, valid price, and at least one image are required.' });
      }
      const product = {
        id: data.id || `custom-${Date.now()}`,
        cat: String(data.cat || 'boys'),
        category: String(data.category || 'Boys Clothing'),
        name,
        desc,
        price,
        isNew: true,
        popular: false,
        images,
        img: images[0],
        createdAt: new Date().toISOString()
      };
      const db = await getDb();
      await db.collection('products').insertOne({ ...product });
      return sendJson(req, res, 201, { product });
    } catch {
      return sendJson(req, res, 500, { error: 'Unable to save product.' });
    }
  }

  // Products: Delete
  if (pathname.startsWith('/api/products/') && req.method === 'DELETE') {
    const id = decodeURIComponent(pathname.slice('/api/products/'.length));
    try {
      const db = await getDb();
      const r = await db.collection('products').deleteOne({ id });
      if (!r.deletedCount) return sendJson(req, res, 404, { error: 'Product not found.' });
      return sendJson(req, res, 200, { ok: true });
    } catch {
      return sendJson(req, res, 500, { error: 'Unable to delete product.' });
    }
  }

  // Orders: List
  if (pathname === '/api/orders' && req.method === 'GET') {
    const status = url.searchParams.get('status');
    try {
      const db = await getDb();
      const filter = status && status !== 'All' ? { status } : {};
      const orders = await db.collection('orders').find(filter, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
      return sendJson(req, res, 200, { orders });
    } catch {
      return sendJson(req, res, 500, { error: 'Unable to load orders.' });
    }
  }

  // Orders: Create
  if (pathname === '/api/orders' && req.method === 'POST') {
    try {
      const data = await readBody(req);
      if (!data.email || !Array.isArray(data.items) || !data.items.length || !data.shipping) {
        return sendJson(req, res, 400, { error: 'Missing required order fields.' });
      }
      const order = {
        id: data.id || `BP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        email: String(data.email).trim().toLowerCase(),
        items: data.items.map(i => ({ id: i.id, name: i.name, price: Number(i.price) || 0, qty: Number(i.qty) || 1 })),
        total: Number(data.total) || 0,
        shipping: data.shipping,
        status: 'Pending',
        createdAt: new Date().toISOString()
      };
      const db = await getDb();
      await db.collection('orders').insertOne({ ...order });
      return sendJson(req, res, 201, { order });
    } catch {
      return sendJson(req, res, 500, { error: 'Unable to place order.' });
    }
  }

  // Orders: Update status
  if (pathname.startsWith('/api/orders/') && req.method === 'PATCH') {
    const id = decodeURIComponent(pathname.slice('/api/orders/'.length));
    try {
      const data = await readBody(req);
      if (!VALID_STATUSES.includes(data.status)) {
        return sendJson(req, res, 400, { error: 'Invalid status.' });
      }
      const db = await getDb();
      const updatedAt = new Date().toISOString();
      const result = await db.collection('orders').findOneAndUpdate(
        { id },
        { $set: { status: data.status, updatedAt } },
        { returnDocument: 'after', projection: { _id: 0 } }
      );
      if (!result) return sendJson(req, res, 404, { error: 'Order not found.' });
      return sendJson(req, res, 200, { order: result });
    } catch {
      return sendJson(req, res, 500, { error: 'Unable to update order.' });
    }
  }

  // Orders: Delete
  if (pathname.startsWith('/api/orders/') && req.method === 'DELETE') {
    const id = decodeURIComponent(pathname.slice('/api/orders/'.length));
    try {
      const db = await getDb();
      const r = await db.collection('orders').deleteOne({ id });
      if (!r.deletedCount) return sendJson(req, res, 404, { error: 'Order not found.' });
      return sendJson(req, res, 200, { ok: true });
    } catch {
      return sendJson(req, res, 500, { error: 'Unable to delete order.' });
    }
  }

  // Static + SPA fallback
  if (fs.existsSync(DIST_DIR)) {
    const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const filePath = path.join(DIST_DIR, rel);
    if (filePath.startsWith(DIST_DIR) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      return fs.createReadStream(filePath).pipe(res);
    }
    const indexHtml = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(indexHtml)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(indexHtml).pipe(res);
    }
  }

  sendJson(req, res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Barveen Palace backend listening on http://localhost:${PORT} (MongoDB: ${Boolean(MONGODB_URI)})`);
});
