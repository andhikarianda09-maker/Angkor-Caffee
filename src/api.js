async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.error || `Request gagal (${response.status}).`);
  }

  return result;
}

export const getMenu = () => request('/api/menu');
export const createOrder = order => request('/api/orders', {
  method: 'POST',
  body: JSON.stringify(order)
});
export const sendContactMessage = message => request('/api/contact', {
  method: 'POST',
  body: JSON.stringify(message)
});

export const getAdminSession = () => request('/api/admin/session');
export const loginAdmin = password => request('/api/admin/login', {
  method: 'POST',
  body: JSON.stringify({ password })
});
export const logoutAdmin = () => request('/api/admin/logout', { method: 'POST' });
export const getAdminDashboard = () => request('/api/admin/dashboard');
export const updateOrderStatus = (code, status) => request(`/api/admin/orders/${encodeURIComponent(code)}`, {
  method: 'PATCH',
  body: JSON.stringify({ status })
});
export const updateMenuItem = (id, changes) => request(`/api/admin/menu/${encodeURIComponent(id)}`, {
  method: 'PATCH',
  body: JSON.stringify(changes)
});
