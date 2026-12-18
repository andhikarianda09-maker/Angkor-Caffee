import { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { rp } from '../data.js';

export function CartDrawer({ open, onClose, cart, menu, table, onChangeQty, onCheckout }) {
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const findMenuItem = id => menu.find(item => item.id === id);
  const total = cart.reduce((sum, cartItem) => sum + (findMenuItem(cartItem.id)?.p || 0) * cartItem.q, 0);

  return (
    <>
      <div className={`overlay ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`drawer ${open ? 'open' : ''}`} aria-label="Keranjang">
        <div className="drawer-head">
          <h3>Pesanan Kamu</h3>
          <button onClick={onClose} aria-label="Tutup">✕</button>
        </div>
        <p className="table-tag">
          {table ? `🪑 Meja ${table}` : '⚠️ Meja belum dipilih (scan QR atau set di bagian QR Order)'}
        </p>
        <div className="cart-items">
          {cart.length === 0 && <p className="empty">Keranjang masih kosong ☕</p>}
          {cart.map(c => {
            const m = findMenuItem(c.id);
            if (!m) return null;
            return (
              <div className="ci" key={c.id}>
                <span className="e">{m.e}</span>
                <div className="n">{m.n}<small>{rp(m.p * c.q)}</small></div>
                <div className="qty">
                  <button onClick={() => onChangeQty(c.id, -1)}>−</button>
                  <b>{c.q}</b>
                  <button onClick={() => onChangeQty(c.id, 1)}>+</button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="drawer-foot">
          <div className="total"><span>Total</span><b>{rp(total)}</b></div>
          <input type="text" placeholder="Nama pemesan" value={name} onChange={e => setName(e.target.value)} />
          <input type="text" placeholder="Catatan (opsional)" value={note} onChange={e => setNote(e.target.value)} />
          <button className="btn full" disabled={!cart.length || sending} onClick={async () => {
            setSending(true);
            try {
              if (await onCheckout({ name: name.trim() || 'Tamu', note })) { setName(''); setNote(''); }
            } finally {
              setSending(false);
            }
          }}>{sending ? 'Mengirim…' : 'Kirim Pesanan'}</button>
        </div>
      </aside>
    </>
  );
}

export function OrderModal({ order, onClose }) {
  return (
    <div className={`modal ${order ? 'show' : ''}`}>
      {order && (
        <div className="modal-box">
          <h3>Pesanan Diterima ✅</h3>
          <p className="hint">Tunjukkan QR ini ke kasir untuk pembayaran.</p>
          <div className="qr-box">
            <QRCodeCanvas size={200} bgColor="#ffffff" fgColor="#111713" marginSize={2}
              value={`ORDER ${order.code} | Meja ${order.table} | ${order.name} | ${order.items.map(item => `${item.quantity}x ${item.name}`).join(', ')} | Total ${rp(order.total)}`} />
          </div>
          <p className="code">{order.code}</p>
          <p className="hint">Meja {order.table} · {order.items.length} item · {rp(order.total)}</p>
          <button className="btn full" onClick={onClose}>Selesai</button>
        </div>
      )}
    </div>
  );
}
