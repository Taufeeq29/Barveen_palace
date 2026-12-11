import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'orders.json');
const ENV_FILE = path.join(__dirname, '.env');
const DIST_DIR = path.join(ROOT, 'dist');

// Load backend/.env for local runs without overwriting platform env vars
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
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || '';
const useMongo = Boolean(MONGODB_URI);
const useSupabase = !useMongo && Boolean(SUPABASE_URL && SUPABASE_KEY);

let mongoOrdersCol = null;
async function getOrdersCollection() {
  if (mongoOrdersCol) return mongoOrdersCol;
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  mongoOrdersCol = client.db('barveen_palace').collection('orders');
  return mongoOrdersCol;
}

const VALID_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const toClientOrder = row => ({
  id: row.id,
  email: row.email,
  items: row.items,
  total: Number(row.total) || 0,
  shipping: row.shipping,
  status: row.status,
  createdAt: row.created_at ?? row.createdAt,
  updatedAt: row.updated_at ?? row.updatedAt
});

async function sbFetch(endpoint, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${endpoint}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Supabase error (${res.status}): ${msg}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

function readOrders() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeOrders(orders) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(orders, null, 2), 'utf8');
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1e6) reject(new Error('Payload too large'));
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
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, storage: useMongo ? 'mongodb' : useSupabase ? 'supabase' : 'json' });
  }

  if (pathname === '/api/orders' && req.method === 'GET') {
    const status = url.searchParams.get('status');
    try {
      if (useMongo) {
        const col = await getOrdersCollection();
        const filter = status && status !== 'All' ? { status } : {};
        const docs = await col.find(filter, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
        return sendJson(res, 200, { orders: docs });
      }
      if (useMongo) {
        const col = await getOrdersCollection();
        await col.insertOne({ ...order });
        return sendJson(res, 201, { order });
      }
      if (useSupabase) {
        let query = 'orders?select=*&order=created_at.desc';
        if (status && status !== 'All') query += `&status=eq.${encodeURIComponent(status)}`;
        const rows = await sbFetch(query);
        return sendJson(res, 200, { orders: (rows || []).map(toClientOrder) });
      }
      let orders = readOrders();
      if (status && status !== 'All') orders = orders.filter(o => o.status === status);
      return sendJson(res, 200, { orders });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (pathname === '/api/orders' && req.method === 'POST') {
    try {
      const data = await readBody(req);
      if (!data.email || !Array.isArray(data.items) || !data.items.length || !data.shipping) {
        return sendJson(res, 400, { error: 'Missing required order fields' });
      }
      const order = {
        id: data.id || `BP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        email: String(data.email),
        items: data.items.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        total: Number(data.total) || 0,
        shipping: data.shipping,
        status: 'Pending',
        createdAt: new Date().toISOString()
      };
      if (useMongo) {
        const col = await getOrdersCollection();
        await col.insertOne({ ...order });
        return sendJson(res, 201, { order });
      }
      if (useSupabase) {
        const rows = await sbFetch('orders', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            id: order.id,
            email: order.email,
            items: order.items,
            total: order.total,
            shipping: order.shipping,
            status: order.status,
            created_at: order.createdAt
          })
        });
        return sendJson(res, 201, { order: toClientOrder(rows[0]) });
      }
      const orders = readOrders();
      orders.unshift(order);
      writeOrders(orders);
      return sendJson(res, 201, { order });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname.startsWith('/api/orders/') && req.method === 'PATCH') {
    const id = decodeURIComponent(pathname.slice('/api/orders/'.length));
    try {
      const data = await readBody(req);
      if (!VALID_STATUSES.includes(data.status)) {
        return sendJson(res, 400, { error: 'Invalid status' });
      }
      const updatedAt = new Date().toISOString();
      if (useMongo) {
        const col = await getOrdersCollection();
        const result = await col.findOneAndUpdate(
          { id },
          { $set: { status: data.status, updatedAt } },
          { returnDocument: 'after', projection: { _id: 0 } }
        );
        if (!result) return sendJson(res, 404, { error: 'Order not found' });
        return sendJson(res, 200, { order: result });
      }
      if (useSupabase) {
        const rows = await sbFetch(`orders?id=eq.${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ status: data.status, updated_at: updatedAt })
        });
        if (!rows?.length) return sendJson(res, 404, { error: 'Order not found' });
        return sendJson(res, 200, { order: toClientOrder(rows[0]) });
      }
      const orders = readOrders();
      const idx = orders.findIndex(o => o.id === id);
      if (idx === -1) return sendJson(res, 404, { error: 'Order not found' });
      orders[idx] = { ...orders[idx], status: data.status, updatedAt };
      writeOrders(orders);
      return sendJson(res, 200, { order: orders[idx] });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname.startsWith('/api/orders/') && req.method === 'DELETE') {
    const id = decodeURIComponent(pathname.slice('/api/orders/'.length));
    try {
      if (useMongo) {
        const col = await getOrdersCollection();
        const r = await col.deleteOne({ id });
        if (!r.deletedCount) return sendJson(res, 404, { error: 'Order not found' });
        return sendJson(res, 200, { ok: true });
      }
      if (useSupabase) {
        await sbFetch(`orders?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
        return sendJson(res, 200, { ok: true });
      }
      const orders = readOrders();
      const next = orders.filter(o => o.id !== id);
      if (next.length === orders.length) return sendJson(res, 404, { error: 'Order not found' });
      writeOrders(next);
      return sendJson(res, 200, { ok: true });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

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

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Barveen Palace backend listening on http://localhost:${PORT} (storage: ${useMongo ? 'mongodb' : useSupabase ? 'supabase' : 'json'})`);
});
