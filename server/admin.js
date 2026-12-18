import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { appendRecord, readRecords, updateRecord, upsertRecord } from './storage.js';

const sessionDurationMs = 8 * 60 * 60 * 1000;
const lockoutDurationMs = 15 * 60 * 1000;
const loginAttempts = new Map();
const allowedOrderStatuses = new Set(['received', 'accepted', 'preparing', 'ready', 'completed', 'cancelled']);

function signingSecret() {
  return process.env.ADMIN_SESSION_SECRET || (process.env.NODE_ENV === 'production' ? '' : process.env.ADMIN_PASSWORD || '');
}

function signature(payload) {
  const secret = signingSecret();
  if (!secret) return '';
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

function setSessionCookie(request, response, value, maxAge) {
  const secure = process.env.NODE_ENV === 'production' || request.headers['x-forwarded-proto'] === 'https';
  const attributes = [`angkor_admin_session=${value}`, 'HttpOnly', 'SameSite=Strict', 'Path=/', `Max-Age=${maxAge}`];
  if (secure) attributes.push('Secure');
  response.setHeader('Set-Cookie', attributes.join('; '));
}

function getSession(request) {
  const token = (request.headers.cookie || '')
    .split(';')
    .map(part => part.trim())
    .find(part => part.startsWith('angkor_admin_session='))
    ?.slice('angkor_admin_session='.length);
  if (!token) return false;

  const [payload, suppliedSignature] = token.split('.');
  const expectedSignature = signature(payload || '');
  if (!payload || !suppliedSignature || !expectedSignature) return false;

  const supplied = Buffer.from(suppliedSignature);
  const expected = Buffer.from(expectedSignature);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return false;

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Number.isFinite(session.expiresAt) && session.expiresAt > Date.now();
  } catch {
    return false;
  }
}

function isPasswordValid(submitted) {
  const configuredPassword = process.env.ADMIN_PASSWORD || '';
  if (!configuredPassword || typeof submitted !== 'string') return false;
  const actual = Buffer.from(submitted);
  const expected = Buffer.from(configuredPassword);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function attemptFor(request) {
  const address = request.headers['x-forwarded-for']?.split(',')[0]?.trim()
    || request.socket?.remoteAddress
    || 'unknown';
  const attempt = loginAttempts.get(address);
  if (!attempt || attempt.expiresAt <= Date.now()) {
    loginAttempts.delete(address);
    return { address, count: 0, expiresAt: Date.now() + lockoutDurationMs };
  }
  return { address, ...attempt };
}

async function login(request, response, { readJson, sendJson }) {
  if (!process.env.ADMIN_PASSWORD || !signingSecret()) {
    sendJson(response, 503, { error: 'Login admin belum dikonfigurasi. Atur ADMIN_PASSWORD dan ADMIN_SESSION_SECRET.' });
    return;
  }

  const attempt = attemptFor(request);
  if (attempt.count >= 5) {
    sendJson(response, 429, { error: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' });
    return;
  }

  const body = await readJson(request);
  if (!isPasswordValid(body.password)) {
    loginAttempts.set(attempt.address, { count: attempt.count + 1, expiresAt: attempt.expiresAt });
    sendJson(response, 401, { error: 'Password admin salah.' });
    return;
  }

  loginAttempts.delete(attempt.address);
  const payload = Buffer.from(JSON.stringify({ expiresAt: Date.now() + sessionDurationMs })).toString('base64url');
  const token = `${payload}.${signature(payload)}`;
  setSessionCookie(request, response, token, sessionDurationMs / 1000);
  sendJson(response, 200, { authenticated: true });
}

async function requireSession(request, response, sendJson) {
  if (getSession(request)) return true;
  sendJson(response, 401, { error: 'Sesi admin tidak aktif. Silakan login kembali.' });
  return false;
}

export async function handleAdminApi(request, response, pathname, dependencies) {
  const { readJson, sendJson, getPublicCatalog } = dependencies;

  if (request.method === 'GET' && pathname === '/api/admin/session') {
    sendJson(response, 200, { authenticated: getSession(request) });
    return true;
  }
  if (request.method === 'POST' && pathname === '/api/admin/login') {
    await login(request, response, dependencies);
    return true;
  }
  if (request.method === 'POST' && pathname === '/api/admin/logout') {
    setSessionCookie(request, response, '', 0);
    sendJson(response, 200, { authenticated: false });
    return true;
  }

  if (!pathname.startsWith('/api/admin/')) return false;
  if (!await requireSession(request, response, sendJson)) return true;

  if (request.method === 'GET' && pathname === '/api/admin/dashboard') {
    const [orders, messages, catalog] = await Promise.all([
      readRecords('orders.json'),
      readRecords('messages.json'),
      getPublicCatalog()
    ]);
    orders.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    messages.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    sendJson(response, 200, { orders, messages, items: catalog.items });
    return true;
  }

  const orderMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)$/);
  if (request.method === 'PATCH' && orderMatch) {
    const code = decodeURIComponent(orderMatch[1]);
    const body = await readJson(request);
    if (!allowedOrderStatuses.has(body.status)) {
      sendJson(response, 400, { error: 'Status pesanan tidak valid.' });
      return true;
    }
    const order = await updateRecord('orders.json', 'code', code, {
      status: body.status,
      updatedAt: new Date().toISOString()
    });
    if (!order) {
      sendJson(response, 404, { error: 'Pesanan tidak ditemukan.' });
      return true;
    }
    sendJson(response, 200, { order });
    return true;
  }

  const menuMatch = pathname.match(/^\/api\/admin\/menu\/([^/]+)$/);
  if (request.method === 'PATCH' && menuMatch) {
    const id = decodeURIComponent(menuMatch[1]);
    const catalog = await getPublicCatalog();
    if (!catalog.items.some(item => item.id === id)) {
      sendJson(response, 404, { error: 'Menu tidak ditemukan.' });
      return true;
    }

    const body = await readJson(request);
    const override = { id };
    if (Object.hasOwn(body, 'price')) {
      if (!Number.isInteger(body.price) || body.price < 0 || body.price > 1000000) {
        sendJson(response, 400, { error: 'Harga harus berupa angka bulat antara 0 dan 1.000.000.' });
        return true;
      }
      override.p = body.price;
    }
    if (Object.hasOwn(body, 'available')) {
      if (typeof body.available !== 'boolean') {
        sendJson(response, 400, { error: 'Ketersediaan menu tidak valid.' });
        return true;
      }
      override.available = body.available;
    }
    if (Object.keys(override).length === 1) {
      sendJson(response, 400, { error: 'Tidak ada perubahan menu untuk disimpan.' });
      return true;
    }

    await upsertRecord('menu-overrides.json', override, 'id');
    const updated = (await getPublicCatalog()).items.find(item => item.id === id);
    sendJson(response, 200, { item: updated });
    return true;
  }

  sendJson(response, 404, { error: 'Endpoint admin tidak ditemukan.' });
  return true;
}
