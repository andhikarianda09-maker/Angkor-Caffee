import { useEffect, useState } from 'react';
import { MENU_CATEGORIES } from './data.js';
import { createOrder, getMenu } from './api.js';
import { MENU_CATALOG } from './menuCatalog.js';
import { useLocalStorage } from './hooks.js';
import { QRCodeSVG } from 'qrcode.react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import About from './components/About.jsx';
import Menu from './components/Menu.jsx';
import QRSection from './components/QRSection.jsx';
import Gallery from './components/Gallery.jsx';
import { Location, Contact } from './components/LocationContact.jsx';
import { CartDrawer, OrderModal } from './components/CartDrawer.jsx';
import ChatBot from './components/ChatBot.jsx';

export default function App() {
  const [cart, setCart] = useLocalStorage('ac_cart', []);
  const [table, setTable] = useLocalStorage('ac_table', null);
  const [menu, setMenu] = useState(MENU_CATALOG);
  const [categories, setCategories] = useState(MENU_CATEGORIES);
  const [cartOpen, setCartOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    let active = true;
    getMenu().then(catalog => {
      if (!active) return;
      setMenu(catalog.items);
      setCategories(catalog.categories);
    }).catch(() => {
      // Keep the bundled catalog available if the API is temporarily offline.
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setCart(previous => {
      const current = previous.filter(item => menu.some(menuItem => menuItem.id === item.id));
      return current.length === previous.length ? previous : current;
    });
  }, [menu, setCart]);

  // Nomor meja dari QR: ?meja=5
  useEffect(() => {
    const m = +new URLSearchParams(location.search).get('meja');
    if (m > 0) {
      setTable(m);
      setTimeout(() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' }), 400);
    }
  }, [setTable]);

  const count = cart.reduce((s, c) => s + c.q, 0);

  const addToCart = id => {
    if (!menu.some(item => item.id === id && item.available !== false)) return;
    setCart(prev => prev.some(c => c.id === id)
      ? prev.map(c => (c.id === id ? { ...c, q: c.q + 1 } : c))
      : [...prev, { id, q: 1 }]);
    setBump(b => b + 1);
  };

  const changeQty = (id, d) =>
    setCart(prev => prev.map(c => (c.id === id ? { ...c, q: c.q + d } : c)).filter(c => c.q > 0));

  const checkout = async ({ name, note }) => {
    if (!cart.length) { alert('Keranjang masih kosong.'); return false; }
    if (!table) {
      setCartOpen(false);
      document.getElementById('qr')?.scrollIntoView({ behavior: 'smooth' });
      alert('Pilih nomor meja dulu.');
      return false;
    }

    try {
      const result = await createOrder({
        table,
        name,
        note,
        items: cart.map(item => ({ id: item.id, quantity: item.q }))
      });
      setLastOrder(result.order);
      setCart([]);
      setCartOpen(false);
      return true;
    } catch (error) {
      alert(`Pesanan belum terkirim: ${error.message}`);
      return false;
    }
  };

  return (
    <>

      <Navbar count={count} bump={bump} onCart={() => setCartOpen(true)} />
      <main>
        <Hero />
        <Menu onAdd={addToCart} menu={menu} categories={categories} />
        <About />
        <QRSection table={table} onSetTable={setTable} />
        <Gallery />
        <Location />
        <Contact />
      </main>
      <footer className="footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="#home" className="logo"><img src="/logo.svg" alt="Angkor Coffee" /></a>
            <p>Good coffee. Better moments.</p>
          </div>
          <div className="footer-follow">
            <h3>Let’s keep in touch.</h3>
            <p>@angkorcoffee</p>
            <a href="#contact">Hubungi kami ↗</a>
          </div>
          <a className="footer-qr" href="#menu">
            <span>Scan menu</span>
            <QRCodeSVG value={`${location.origin}${location.pathname}#menu`} size={88} marginSize={2} bgColor="#f1eddf" fgColor="#191a16" />
          </a>
          <a className="footer-qr" href="#qr">
            <span>Scan order</span>
            <QRCodeSVG value={`${location.origin}${location.pathname}#qr`} size={88} marginSize={2} bgColor="#f1eddf" fgColor="#191a16" />
          </a>
        </div>
        <p className="copyright">© {new Date().getFullYear()} Angkor Coffee. All rights reserved.</p>
      </footer>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} cart={cart} menu={menu} table={table}
        onChangeQty={changeQty} onCheckout={checkout} />
      <OrderModal order={lastOrder} onClose={() => setLastOrder(null)} />
      <ChatBot onAdd={addToCart} menu={menu} />
    </>
  );
}
