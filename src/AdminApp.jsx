import { useEffect, useState } from 'react';
import {
  getAdminDashboard,
  getAdminSession,
  loginAdmin,
  logoutAdmin,
  updateMenuItem,
  updateOrderStatus
} from './api.js';
import { rp } from './data.js';
import './admin.css';

const tabs = [
  ['orders', 'Pesanan'],
  ['menu', 'Menu'],
  ['messages', 'Pesan kontak']
];

const orderStatuses = [
  ['received', 'Baru masuk'],
  ['accepted', 'Diterima'],
  ['preparing', 'Disiapkan'],
  ['ready', 'Siap diantar'],
  ['completed', 'Selesai'],
  ['cancelled', 'Dibatalkan']
];

function formatDate(value) {
  return new Date(value).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

function AdminLogin({ onLogin, error, busy }) {
  const [password, setPassword] = useState('');
  return (
    <main className="admin-login-wrap">
      <form className="admin-login" onSubmit={event => { event.preventDefault(); onLogin(password); }}>
        <a className="admin-back" href="/">← Kembali ke website</a>
        <p className="admin-eyebrow">ANGKOR COFFEE · ADMIN</p>
        <h1>Masuk ke dashboard</h1>
        <p className="admin-muted">Gunakan password admin yang diatur pada environment backend.</p>
        <label htmlFor="admin-password">Password admin</label>
        <input id="admin-password" type="password" autoComplete="current-password" value={password}
          onChange={event => setPassword(event.target.value)} required />
        {error && <p className="admin-alert" role="alert">{error}</p>}
        <button className="admin-primary" type="submit" disabled={busy}>{busy ? 'Memeriksa…' : 'Masuk'}</button>
      </form>
    </main>
  );
}

function MenuRow({ item, onSave }) {
  const [price, setPrice] = useState(String(item.p));
  const [available, setAvailable] = useState(item.available !== false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const validPrice = price.trim() !== '' && Number.isInteger(Number(price)) && Number(price) >= 0;
  const dirty = Number(price) !== item.p || available !== (item.available !== false);

  useEffect(() => {
    setPrice(String(item.p));
    setAvailable(item.available !== false);
  }, [item.p, item.available]);

  const save = async () => {
    if (!validPrice) {
      setError('Masukkan harga berupa angka bulat minimal Rp0.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSave(item.id, { price: Number(price), available });
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <tr>
      <td><strong>{item.n}</strong><small>{item.c} · {item.sub}</small></td>
      <td><label className="admin-price"><span>Rp</span><input type="number" min="0" step="1000" value={price}
        onChange={event => setPrice(event.target.value)} aria-label={`Harga ${item.n}`} /></label>
        {!validPrice && <small className="admin-inline-error">Harga harus angka bulat minimal Rp0.</small>}
      </td>
      <td><label className="admin-toggle"><input type="checkbox" checked={available}
        onChange={event => setAvailable(event.target.checked)} /><span>{available ? 'Tersedia' : 'Habis'}</span></label></td>
      <td><button type="button" className="admin-secondary" disabled={!dirty || busy || !validPrice} onClick={save}>
        {busy ? 'Menyimpan…' : 'Simpan'}
      </button>{error && <small className="admin-inline-error">{error}</small>}</td>
    </tr>
  );
}

export default function AdminApp() {
  const [authenticated, setAuthenticated] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [tab, setTab] = useState('orders');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    setBusy(true);
    try {
      setDashboard(await getAdminDashboard());
      setError('');
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.message.includes('Sesi admin')) setAuthenticated(false);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    let active = true;
    getAdminSession().then(session => {
      if (!active) return;
      setAuthenticated(session.authenticated);
      if (session.authenticated) refresh();
    }).catch(requestError => {
      if (active) {
        setAuthenticated(false);
        setError(requestError.message);
      }
    });
    return () => { active = false; };
  }, []);

  const signIn = async password => {
    setBusy(true);
    setError('');
    try {
      await loginAdmin(password);
      setAuthenticated(true);
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    try { await logoutAdmin(); } finally {
      setDashboard(null);
      setAuthenticated(false);
    }
  };

  const saveMenuItem = async (id, changes) => {
    try {
      const { item } = await updateMenuItem(id, changes);
      setDashboard(current => ({ ...current, items: current.items.map(entry => entry.id === id ? item : entry) }));
      setError('');
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    }
  };

  const changeOrderStatus = async (code, status) => {
    try {
      const { order } = await updateOrderStatus(code, status);
      setDashboard(current => ({ ...current, orders: current.orders.map(entry => entry.code === code ? order : entry) }));
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  if (authenticated === null) {
    return <main className="admin-login-wrap"><p className="admin-muted">Memeriksa sesi admin…</p></main>;
  }
  if (!authenticated) return <AdminLogin onLogin={signIn} error={error} busy={busy} />;
  if (!dashboard) {
    return <main className="admin-login-wrap"><p className="admin-muted">{error || 'Memuat dashboard…'}</p><button className="admin-secondary" onClick={refresh}>Coba lagi</button></main>;
  }

  const openOrders = dashboard.orders.filter(order => !['completed', 'cancelled'].includes(order.status)).length;
  const filteredMenu = dashboard.items.filter(item => `${item.n} ${item.c} ${item.sub}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div><p className="admin-eyebrow">ANGKOR COFFEE</p><h1>Dashboard admin</h1></div>
        <div className="admin-header-actions"><a className="admin-secondary" href="/">Lihat website</a>
          <button className="admin-secondary" onClick={signOut}>Keluar</button></div>
      </header>

      <section className="admin-stats" aria-label="Ringkasan">
        <article><span>Total pesanan</span><strong>{dashboard.orders.length}</strong></article>
        <article><span>Perlu diproses</span><strong>{openOrders}</strong></article>
        <article><span>Menu tersedia</span><strong>{dashboard.items.filter(item => item.available !== false).length}</strong></article>
        <article><span>Pesan masuk</span><strong>{dashboard.messages.length}</strong></article>
      </section>

      <nav className="admin-tabs" aria-label="Bagian dashboard">
        {tabs.map(([id, label]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}</button>)}
        <button className="admin-refresh" disabled={busy} onClick={refresh}>{busy ? 'Memuat…' : 'Muat ulang'}</button>
      </nav>
      {error && <p className="admin-alert" role="alert">{error}</p>}

      {tab === 'orders' && (
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Pesanan</h2><p>Perbarui status pesanan yang masuk dari website.</p></div></div>
          {dashboard.orders.length === 0 ? <p className="admin-empty">Belum ada pesanan.</p> : (
            <div className="admin-order-list">
              {dashboard.orders.map(order => (
                <article className="admin-order" key={order.code}>
                  <div className="admin-order-top"><div><strong>{order.code}</strong><span>{formatDate(order.createdAt)}</span></div>
                    <label className="admin-status">Status
                      <select value={order.status} onChange={event => changeOrderStatus(order.code, event.target.value)}>
                        {orderStatuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                      </select>
                    </label>
                  </div>
                  <div className="admin-order-meta"><span>{order.name}</span><span>Meja {order.table}</span><strong>{rp(order.total)}</strong></div>
                  <ul>{order.items.map(item => <li key={item.id}>{item.quantity} × {item.name} <span>{rp(item.price * item.quantity)}</span></li>)}</ul>
                  {order.note && <p className="admin-order-note">Catatan: {order.note}</p>}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'menu' && (
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Kelola menu</h2><p>Ubah harga atau tandai menu habis. Simpanan backend langsung berlaku; halaman publik menampilkan perubahan setelah dimuat ulang.</p></div>
            <input className="admin-search" type="search" placeholder="Cari menu…" value={search} onChange={event => setSearch(event.target.value)} />
          </div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Menu</th><th>Harga</th><th>Ketersediaan</th><th>Aksi</th></tr></thead>
            <tbody>{filteredMenu.map(item => <MenuRow key={item.id} item={item} onSave={saveMenuItem} />)}</tbody></table></div>
        </section>
      )}

      {tab === 'messages' && (
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Pesan kontak</h2><p>Pesan yang dikirim melalui formulir website.</p></div></div>
          {dashboard.messages.length === 0 ? <p className="admin-empty">Belum ada pesan kontak.</p> : (
            <div className="admin-message-list">
              {dashboard.messages.map(message => <article className="admin-message" key={message.id}>
                <div><strong>{message.name}</strong><a href={`mailto:${message.email}`}>{message.email}</a><time>{formatDate(message.createdAt)}</time></div>
                <p>{message.message}</p>
              </article>)}
            </div>
          )}
        </section>
      )}
      <footer className="admin-footer">Data tersimpan di backend Angkor Coffee · sesi berakhir setelah 8 jam</footer>
    </main>
  );
}
