import { createServer } from 'node:http';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { MENU_CATALOG, MENU_CATEGORIES } from '../src/menuCatalog.js';
import { handleAdminApi } from './admin.js';
import { appendRecord, readRecords } from './storage.js';

const port = Number(process.env.PORT) || 3001;
const directory = path.dirname(fileURLToPath(import.meta.url));
const publicDirectory = path.resolve(directory, '../dist');
const maxBodyBytes = 64 * 1024;

function sendJson(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  response.end(JSON.stringify(body));
}

function readJson(request) {
  if (request.body !== undefined) {
    try {
      const serialized = typeof request.body === 'string' ? request.body : JSON.stringify(request.body);
      if (Buffer.byteLength(serialized || '', 'utf8') > maxBodyBytes) {
        return Promise.reject(Object.assign(new Error('Request terlalu besar.'), { status: 413 }));
      }
      const parsed = typeof request.body === 'string' ? JSON.parse(request.body || '{}') : request.body;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return Promise.reject(Object.assign(new Error('Body harus berupa objek JSON.'), { status: 400 }));
      }
      return Promise.resolve(parsed);
    } catch {
      return Promise.reject(Object.assign(new Error('Format JSON tidak valid.'), { status: 400 }));
    }
  }

  return new Promise((resolve, reject) => {
    let body = '';
    let tooLarge = false;

    request.setEncoding('utf8');
    request.on('data', chunk => {
      if (tooLarge) return;
      body += chunk;
      if (Buffer.byteLength(body, 'utf8') > maxBodyBytes) {
        tooLarge = true;
        body = '';
      }
    });
    request.on('end', () => {
      if (tooLarge) {
        reject(Object.assign(new Error('Request terlalu besar.'), { status: 413 }));
        return;
      }
      try {
        const parsed = JSON.parse(body || '{}');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(Object.assign(new Error('Body harus berupa objek JSON.'), { status: 400 }));
          return;
        }
        resolve(parsed);
      } catch {
        reject(Object.assign(new Error('Format JSON tidak valid.'), { status: 400 }));
      }
    });
    request.on('error', reject);
  });
}

function requiredText(value, label, maximum) {
  if (typeof value !== 'string' || !value.trim()) {
    throw Object.assign(new Error(`${label} wajib diisi.`), { status: 400 });
  }
  if (value.trim().length > maximum) {
    throw Object.assign(new Error(`${label} maksimal ${maximum} karakter.`), { status: 400 });
  }
  return value.trim();
}

async function getPublicCatalog() {
  const overrides = new Map((await readRecords('menu-overrides.json')).map(item => [item.id, item]));
  return {
    categories: MENU_CATEGORIES,
    items: MENU_CATALOG.map(item => ({
      ...item,
      ...overrides.get(item.id),
      image: item.image,
      available: overrides.get(item.id)?.available ?? true
    }))
  };
}

async function createOrder(request, response) {
  const body = await readJson(request);
  const name = requiredText(body.name, 'Nama pemesan', 80);
  const table = Number(body.table);
  const note = typeof body.note === 'string' ? body.note.trim().slice(0, 250) : '';

  if (!Number.isInteger(table) || table < 1 || table > 99) {
    throw Object.assign(new Error('Nomor meja harus antara 1 dan 99.'), { status: 400 });
  }
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30) {
    throw Object.assign(new Error('Pesanan harus berisi 1–30 menu.'), { status: 400 });
  }

  const catalog = await getPublicCatalog();
  const menuById = new Map(catalog.items.map(item => [item.id, item]));
  const quantities = new Map();
  for (const entry of body.items) {
    const item = menuById.get(entry?.id);
    const quantity = Number(entry?.quantity);
    if (!item || item.available === false || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      throw Object.assign(new Error('Menu atau jumlah pesanan tidak valid.'), { status: 400 });
    }
    const totalQuantity = (quantities.get(item.id) || 0) + quantity;
    if (totalQuantity > 20) {
      throw Object.assign(new Error('Jumlah tiap menu maksimal 20.'), { status: 400 });
    }
    quantities.set(item.id, totalQuantity);
  }

  const items = [...quantities].map(([id, quantity]) => {
    const menuItem = menuById.get(id);
    return { id, name: menuItem.n, quantity, price: menuItem.p };
  });
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = {
    code: `AC-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString('hex').toUpperCase()}`,
    table,
    name,
    note,
    items,
    total,
    status: 'received',
    createdAt: new Date().toISOString()
  };

  await appendRecord('orders.json', order);
  sendJson(response, 201, { order });
}

async function createContactMessage(request, response) {
  const body = await readJson(request);
  const name = requiredText(body.name, 'Nama', 80);
  const email = requiredText(body.email, 'Email', 160).toLowerCase();
  const message = requiredText(body.message, 'Pesan', 2000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw Object.assign(new Error('Format email tidak valid.'), { status: 400 });
  }

  const record = {
    id: randomBytes(8).toString('hex'),
    name,
    email,
    message,
    createdAt: new Date().toISOString()
  };
  await appendRecord('messages.json', record);
  sendJson(response, 201, { message: 'Pesan berhasil disimpan.' });
}

async function handleApi(request, response, pathname) {
  const adminHandled = await handleAdminApi(request, response, pathname, {
    readJson,
    sendJson,
    getPublicCatalog
  });
  if (adminHandled) return;

  if (request.method === 'GET' && pathname === '/api/health') {
    sendJson(response, 200, { status: 'ok', service: 'angkor-coffee-api' });
    return;
  }
  if (request.method === 'GET' && pathname === '/api/menu') {
    sendJson(response, 200, await getPublicCatalog());
    return;
  }
  if (request.method === 'POST' && pathname === '/api/orders') {
    await createOrder(request, response);
    return;
  }
  if (request.method === 'POST' && pathname === '/api/contact') {
    await createContactMessage(request, response);
    return;
  }
  sendJson(response, 404, { error: 'Endpoint API tidak ditemukan.' });
}

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp'
};

async function serveFrontend(request, response, pathname) {
  try {
    await access(path.join(publicDirectory, 'index.html'));
  } catch {
    sendJson(response, 404, { error: 'Frontend belum dibuild. Jalankan npm run build.' });
    return;
  }

  let requestedPath;
  try {
    requestedPath = decodeURIComponent(pathname);
  } catch {
    sendJson(response, 400, { error: 'Alamat halaman tidak valid.' });
    return;
  }

  const candidate = path.resolve(publicDirectory, `.${requestedPath}`);
  if (candidate.startsWith(`${publicDirectory}${path.sep}`) || candidate === path.join(publicDirectory, 'index.html')) {
    try {
      const content = await readFile(candidate);
      response.writeHead(200, {
        'Content-Type': mimeTypes[path.extname(candidate)] || 'application/octet-stream'
      });
      response.end(content);
      return;
    } catch (error) {
      if (error.code !== 'ENOENT' && error.code !== 'EISDIR') throw error;
    }
  }

  const index = await readFile(path.join(publicDirectory, 'index.html'));
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  response.end(index);
}

export async function handleApiRequest(request, response) {
  try {
    const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    if (!url.pathname.startsWith('/api/')) {
      sendJson(response, 404, { error: 'Endpoint API tidak ditemukan.' });
      return;
    }
    await handleApi(request, response, url.pathname);
  } catch (error) {
    if (!response.headersSent) {
      sendJson(response, error.status || 500, {
        error: error.status ? error.message : 'Terjadi kesalahan pada server.'
      });
    }
    if (!error.status) console.error(error);
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
      if (url.pathname.startsWith('/api/')) {
        await handleApiRequest(request, response);
      } else if (request.method === 'GET' || request.method === 'HEAD') {
        await serveFrontend(request, response, url.pathname);
      } else {
        sendJson(response, 405, { error: 'Metode tidak didukung.' });
      }
    } catch (error) {
      if (!response.headersSent) {
        sendJson(response, error.status || 500, {
          error: error.status ? error.message : 'Terjadi kesalahan pada server.'
        });
      }
      if (!error.status) console.error(error);
    }
  });

  server.listen(port, () => {
    console.log(`Angkor Coffee API siap di http://localhost:${port}`);
  });
}
