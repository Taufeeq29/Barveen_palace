import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'orders.json');
const DIST_DIR = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT || 5000);

const VALID_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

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

  // API routes
  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/orders' && req.method === 'GET') {
    const status = url.searchParams.get('status');
    let orders = readOrders();
    if (status && status !== 'All') {
      orders = orders.filter(o => o.status === status);
    }
    return sendJson(res, 200, { orders });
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
      const orders = readOrders();
      const idx = orders.findIndex(o => o.id === id);
      if (idx === -1) return sendJson(res, 404, { error: 'Order not found' });
      orders[idx] = { ...orders[idx], status: data.status, updatedAt: new Date().toISOString() };
      writeOrders(orders);
      return sendJson(res, 200, { order: orders[idx] });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname.startsWith('/api/orders/') && req.method === 'DELETE') {
    const id = decodeURIComponent(pathname.slice('/api/orders/'.length));
    const orders = readOrders();
    const next = orders.filter(o => o.id !== id);
    if (next.length === orders.length) return sendJson(res, 404, { error: 'Order not found' });
    writeOrders(next);
    return sendJson(res, 200, { ok: true });
  }

  // Static + SPA fallback for production dist/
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
  console.log(`Barveen Palace backend listening on http://localhost:${PORT}`);
});
