import Icon from './Icon.jsx';

export default function Hero() {
  return (
    <>
      <section className="hero" id="home" aria-labelledby="hero-title">
        <div className="hero-text">
          <p className="eyebrow"><span className="status-dot" /> A good day starts here</p>
          <h1 id="hero-title">Good coffee.<br /><em>Better moments.</em></h1>
          <p className="lead">Ada cerita di setiap cangkir. Temukan kopi favoritmu dan nikmati jeda kecil dari hari yang sibuk, bersama Angkor Coffee.</p>
          <div className="hero-cta">
            <a href="#menu" className="btn">Temukan kopimu <Icon name="arrow" /></a>
            <a href="#about" className="text-link">Cerita kami <span aria-hidden="true">↗</span></a>
          </div>
          <div className="hero-details">
            <span><Icon name="clock" size={17} /> Setiap hari, 08.00 – 23.00</span>
            <span className="hero-detail-divider" aria-hidden="true" />
            <span>Order &amp; pay in bar</span>
          </div>
        </div>
        <div className="hero-visual">
          <img className="hero-photo" src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1000&q=85" alt="Secangkir kopi hangat untuk menemani waktu rehat" fetchPriority="high" width="700" height="850" />
          <div className="hero-photo-label"><span>Take a sip. Slow down.</span><span>ANGKOR / COFFEE</span></div>
          <a className="hero-feature" href="#menu">
            <span className="hero-feature-icon"><Icon name="coffee" size={25} /></span>
            <span><small>Kenalan dengan signature kami</small><strong>Kopi Susu Angkor</strong></span>
            <Icon name="arrow" />
          </a>
        </div>
      </section>
      <div className="brand-strip" aria-label="Pengalaman Angkor Coffee">
        <span>Coffee, made with care</span><span aria-hidden="true">✳</span>
        <span>A space to slow down</span><span aria-hidden="true">✳</span>
        <span>Your everyday coffee ritual</span>
      </div>
    </>
  );
}
