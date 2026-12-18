import { useState } from 'react';
import { sendContactMessage } from '../api.js';
import { site } from '../config/site.js';
import Icon from './Icon.jsx';

function Info({ icon, title, children }) {
  return <div className="info"><span><Icon name={icon} size={20} /></span><div><h3>{title}</h3><p>{children}</p></div></div>;
}

export function Location() {
  return (
    <section className="section location-section" id="location">
      <div className="loc-grid">
        <div className="location-copy">
          <p className="eyebrow">See you over coffee</p>
          <h2 className="title">Your next<br /><em>coffee stop.</em></h2>
          <p className="section-description">Untuk obrolan panjang, waktu sendiri, atau sekadar kopi sebelum melanjutkan hari.</p>
          <Info icon="pin" title="Lokasi toko">{site.address}</Info>
          <Info icon="clock" title="Waktu untuk mampir">{site.openingHours}</Info>
          <a className="btn ghost" href={site.googleMapsUrl} target="_blank" rel="noreferrer">
            Petunjuk arah di Google Maps <Icon name="arrow" size={17} />
          </a>
        </div>
        <div className="map">
          <iframe title={`Peta lokasi ${site.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={site.mapEmbedUrl} />
          <div className="map-caption"><Icon name="pin" size={18} /><span>{site.name}<small>Jl. Nanggarjati, Medan</small></span></div>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);

  const submit = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setSending(true);
    setStatus('');
    try {
      await sendContactMessage({
        name: fields.get('nama'),
        email: fields.get('email'),
        message: fields.get('pesan')
      });
      form.reset();
      setStatus('Pesan berhasil dikirim. Terima kasih sudah menghubungi kami.');
    } catch (error) {
      setStatus(`Pesan belum terkirim: ${error.message}`);
    } finally {
      setSending(false);
    }
  };
  return (
    <section className="section contact-section" id="contact">
      <div className="contact-grid">
        <div>
          <p className="eyebrow">Say hello</p>
          <h2 className="title">A good conversation<br /><em>starts with hello.</em></h2>
          <p className="section-description">Punya pertanyaan, ide kolaborasi, atau sekadar ingin menyapa? Kami senang mendengarnya.</p>
          <Info icon="phone" title="Telepon / WhatsApp">+62 812-0000-0000</Info>
          <Info icon="mail" title="Email">hello@angkorcoffee.id</Info>
          <Info icon="camera" title="Instagram">@angkorcoffee</Info>
          <p className="image-note">Informasi kontak masih berupa contoh.</p>
        </div>
        <form className="form" onSubmit={submit}>
          <h3>Tinggalkan pesan</h3><p className="hint">Sedikit cerita darimu, berarti untuk kami.</p>
          <div className="form-row"><label htmlFor="contact-name">Nama<input id="contact-name" type="text" name="nama" placeholder="Nama kamu" autoComplete="name" required /></label>
            <label htmlFor="contact-email">Email<input id="contact-email" type="email" name="email" placeholder="kamu@email.com" autoComplete="email" required /></label></div>
          <label htmlFor="contact-message">Pesan<textarea id="contact-message" name="pesan" rows="4" placeholder="Apa yang ingin kamu ceritakan?" required /></label>
          <button className="btn" type="submit" disabled={sending}>{sending ? 'Mengirim…' : 'Kirim pesan'} <Icon name="arrow" size={17} /></button>
          <p className="demo-note" role="status">{status || 'Pesan akan tersimpan pada backend cafe.'}</p>
        </form>
      </div>
    </section>
  );
}
