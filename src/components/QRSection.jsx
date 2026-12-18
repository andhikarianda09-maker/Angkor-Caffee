import { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import Icon from './Icon.jsx';

const STEPS = [
  ['Scan & duduk santai', 'Buka QR di meja atau isi nomor meja di bawah.'],
  ['Pilih favoritmu', 'Tambahkan minuman dan camilan ke keranjang.'],
  ['Selesaikan di bar', 'Tunjukkan ringkasan order untuk pembayaran.']
];

export default function QRSection({ table, onSetTable }) {
  const [input, setInput] = useState(null);
  const [error, setError] = useState('');
  const [qrTable, setQrTable] = useState(1);
  const url = `${location.origin}${location.pathname}?meja=${qrTable}`;

  const submit = e => {
    e.preventDefault();
    const n = Number(input ?? table);
    if (!Number.isInteger(n) || n < 1 || n > 99) {
      setError('Masukkan nomor meja 1–99.');
      return;
    }
    onSetTable(n);
    setInput(null);
    setError('');
  };

  return (
    <section className="section order-section" id="qr" aria-labelledby="order-title">
      <div className="order-panel">
        <div className="order-copy">
          <p className="eyebrow">Less waiting, more sipping</p>
          <h2 className="title" id="order-title">Duduk nyaman.<br /><em>Pesan dari mejamu.</em></h2>
          <p className="section-description">Tak perlu beranjak untuk memilih. Kopi berikutnya cukup beberapa sentuhan saja.</p>
          <ol className="order-steps">{STEPS.map(([title, text], i) => <li key={title}>
            <span className="step-number">0{i + 1}</span><div><h3>{title}</h3><p>{text}</p></div>
          </li>)}</ol>
        </div>
        <div className="table-box">
          <span className="table-icon"><Icon name="coffee" size={30} /></span>
          <h3>Kamu di meja berapa?</h3>
          <p className="hint">Lihat nomor yang tertera di mejamu.</p>
          <form onSubmit={submit}>
            <label htmlFor="tableInput">Nomor meja</label>
            <input type="number" id="tableInput" min="1" max="99" step="1" placeholder="Contoh: 05" required value={input ?? table ?? ''} onChange={e => { setInput(e.target.value); setError(''); }} />
            <button className="btn full" type="submit">Gunakan meja ini <Icon name="arrow" size={18} /></button>
          </form>
          <p className={`table-status ${error ? 'error' : ''}`} role="status">{error || (table ? `Meja ${table} siap. Silakan pilih menu favoritmu.` : 'Belum ada meja dipilih.')}</p>
          {table && <a className="text-link" href="#menu">Lanjut pilih menu <Icon name="arrow" size={16} /></a>}
          <p className="demo-note">Pesanan dicatat di backend. Pembayaran diselesaikan di kasir; pembayaran online belum tersedia.</p>
        </div>
      </div>
      <details className="qr-tools">
        <summary>Demo: buat &amp; cetak QR meja <span aria-hidden="true">+</span></summary>
        <div className="qr-tool-content">
          <div><h3>QR untuk setiap meja</h3><p className="hint">Gunakan URL publik setelah website di-hosting agar QR dapat diakses dari ponsel pelanggan.</p>
            <div className="row"><select aria-label="Pilih meja untuk QR" value={qrTable} onChange={e => setQrTable(+e.target.value)}>
              {Array.from({ length: 20 }, (_, i) => <option key={i} value={i + 1}>Meja {i + 1}</option>)}
            </select><button className="btn ghost" onClick={() => window.print()}>Cetak QR</button></div>
            <small className="qr-url">{url}</small>
          </div>
          <div id="qrBox" className="qr-box"><QRCodeCanvas value={url} size={164} bgColor="#ffffff" fgColor="#191a16" level="M" marginSize={2} /></div>
        </div>
      </details>
    </section>
  );
}
