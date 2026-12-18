import { useEffect, useRef, useState } from 'react';
import { rp } from '../data.js';
import { MENU_CATALOG } from '../menuCatalog.js';
import Icon from './Icon.jsx';

const QUICK = ['Manis & dingin', 'Kopi kuat', 'Tanpa kopi', 'Segar', 'Hangat & lembut', 'Menu andalan'];

const KEYWORDS = {
  manis: ['manis', 'sweet', 'gula', 'dessert'],
  pahit: ['pahit', 'bitter', 'strong', 'hitam'],
  kuat: ['kuat', 'strong', 'pekat', 'melek', 'ngantuk', 'begadang'],
  dingin: ['dingin', 'es', 'ice', 'iced', 'cold', 'gerah'],
  panas: ['panas', 'hangat', 'hot', 'warm', 'anget'],
  susu: ['susu', 'milk', 'creamy'],
  'tanpa susu': ['tanpa susu', 'no milk', 'laktosa'],
  'tanpa kopi': ['tanpa kopi', 'non kopi', 'nonkopi', 'bukan kopi', 'gak kopi', 'lambung', 'maag'],
  kopi: ['kopi', 'coffee', 'espresso'],
  segar: ['segar', 'fresh', 'seger', 'asam', 'jeruk'],
  ringan: ['ringan', 'light', 'tidak berat', 'ga berat'],
  lembut: ['lembut', 'smooth', 'soft'],
  coklat: ['coklat', 'cokelat', 'chocolate'],
  matcha: ['matcha', 'green tea'],
  teh: ['teh', 'tea'],
  buah: ['buah', 'fruit'],
  karamel: ['karamel', 'caramel'],
  signature: ['andalan', 'signature', 'best', 'favorit', 'rekomendasi', 'populer', 'terlaris'],
  snack: ['snack', 'camilan', 'lapar', 'kentang', 'nugget'],
  food: ['makan', 'makanan', 'rice bowl', 'indomie', 'nasi']
};

function recommend(text, menu) {
  const q = text.toLowerCase();
  const wanted = Object.keys(KEYWORDS).filter(k => KEYWORDS[k].some(w => q.includes(w)));
  if (!wanted.length) return null;
  const wantsSnack = wanted.includes('snack');
  const wantsFood = wanted.includes('food');
  const list = menu
    .filter(m => m.available !== false)
    .filter(m => wantsFood ? m.sub === 'Food Series' : wantsSnack ? m.sub === 'Snack Series' : ['Coffee Series', 'Tea & Fresh Mocktail'].includes(m.c))
    .map(m => ({ m, s: wanted.reduce((s, w) => s + (m.t.includes(w) ? 1 : 0), 0) }))
    .filter(x => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map(x => x.m);
  return { wanted, list };
}

function reply(text, menu) {
  const q = text.toLowerCase();
  if (/(halo|hai|hi|hello|pagi|siang|malam)\b/.test(q) && q.length < 15)
    return { text: 'Halo! Mau minum apa hari ini? Sebutkan selera kamu 😊' };
  if (/(jam|buka|tutup)/.test(q)) return { text: 'Kami buka setiap hari 08.00 – 23.00 🕗' };
  if (/(lokasi|alamat|dimana|di mana)/.test(q)) return { text: 'Lokasi kami ada di bagian "Location" di halaman ini 📍' };
  if (/(qr|pesan|order|bayar)/.test(q) && !/rekomendasi/.test(q))
    return { text: 'Scan QR di meja, pilih menu, kirim pesanan, lalu tunjukkan kode order ke kasir 📱' };
  const r = recommend(text, menu);
  if (!r || !r.list.length)
    return { text: 'Hmm, saya belum paham seleranya 😅 Coba sebut: manis, pahit, dingin, panas, susu, tanpa kopi, segar, atau coklat.' };
  return { text: `Berdasarkan seleramu (${r.wanted.join(', ')}), saya sarankan:`, recs: r.list };
}

export default function ChatBot({ onAdd, menu = MENU_CATALOG }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const [added, setAdded] = useState({});
  const bodyRef = useRef(null);
  const nextId = useRef(0);

  const push = m => setMsgs(prev => [...prev, { id: nextId.current++, ...m }]);

  useEffect(() => {
    if (open && msgs.length === 0)
      push({ from: 'bot', text: 'Halo! Saya Barista Bot ☕\nCeritakan selera kamu, misalnya "manis dan dingin", "kopi pahit yang kuat", atau "tanpa kopi". Saya carikan minuman yang cocok!' });
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [msgs, typing]);

  const ask = t => {
    push({ from: 'user', text: t });
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      push({ from: 'bot', ...reply(t, menu) });
    }, 700);
  };

  const submit = e => {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    setText('');
    ask(v);
  };

  return (
    <>
      <button className="chat-fab" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="barista-chat" aria-label={open ? 'Tutup rekomendasi barista' : 'Buka rekomendasi barista'}>
        <Icon name={open ? 'close' : 'chat'} size={23} />
      </button>
      <section id="barista-chat" className={`chat ${open ? 'open' : ''}`} aria-label="Chatbot rekomendasi">
        <div className="chat-head">
          <div><b>Barista Bot</b><small>Rekomendasi minuman</small></div>
          <button onClick={() => setOpen(false)} aria-label="Tutup">✕</button>
        </div>
        <div className="chat-body" ref={bodyRef}>
          {msgs.map(m => (
            <div key={m.id} className={`msg ${m.from}`}>
              {m.text}
              {m.recs?.map(r => (
                <div className="rec" key={r.id}>
                  <span className="e">{r.e}</span>
                  <div><b>{r.n}</b>{rp(r.p)}</div>
                  <button onClick={() => { onAdd(r.id); setAdded(a => ({ ...a, [`${m.id}-${r.id}`]: true })); }}>
                    {added[`${m.id}-${r.id}`] ? '✓' : '+ Pesan'}
                  </button>
                </div>
              ))}
            </div>
          ))}
          {typing && <div className="msg bot"><div className="typing"><i /><i /><i /></div></div>}
        </div>
        <div className="chips">
          {QUICK.map(q => <button key={q} onClick={() => ask(q)}>{q}</button>)}
        </div>
        <form className="chat-input" onSubmit={submit}>
          <input aria-label="Pesan untuk Barista Bot" value={text} onChange={e => setText(e.target.value)} placeholder="Mau yang manis & dingin…" autoComplete="off" />
          <button type="submit" aria-label="Kirim">➤</button>
        </form>
      </section>
    </>
  );
}
