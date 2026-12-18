import { useEffect, useState } from 'react';
import { NAV } from '../data.js';
import Icon from './Icon.jsx';

export default function Navbar({ count, onCart }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(scrollY > 24);
      let cur = NAV[0][0];
      for (const [id] of NAV) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.4) cur = id;
      }
      setActive(cur);
    };
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('keydown', onKey);
    return () => { removeEventListener('scroll', onScroll); removeEventListener('keydown', onKey); };
  }, []);

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <a href="#home" className="logo" onClick={() => setOpen(false)}><img src="/logo.svg" alt="Angkor Coffee — beranda" width="163" height="40" /></a>
      <nav id="primary-nav" aria-label="Navigasi utama" className={open ? 'open' : ''}>
        <ul className="nav-links">
          {NAV.map(([id, label]) => <li key={id}>
            <a href={`#${id}`} className={active === id ? 'active' : ''} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</a>
          </li>)}
        </ul>
        <a href="#qr" className="mobile-order" onClick={() => setOpen(false)}>Pesan dari meja ↗</a>
      </nav>
      <div className="nav-actions">
        <button className="cart-btn" onClick={onCart} aria-label={`Buka keranjang, ${count} item`}><Icon name="bag" /><span aria-live="polite">{count}</span></button>
        <a href="#qr" className="btn nav-order">Pesan sekarang <Icon name="arrow" size={17} /></a>
        <button className={`burger ${open ? 'open' : ''}`} onClick={() => setOpen(o => !o)} aria-label={open ? 'Tutup menu' : 'Buka menu'} aria-expanded={open} aria-controls="primary-nav"><span /><span /><span /></button>
      </div>
    </header>
  );
}
