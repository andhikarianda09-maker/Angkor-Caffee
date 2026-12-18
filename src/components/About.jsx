  const VALUES = [
  ['01', 'Nikmati rasanya', 'Beri waktu untuk mengenal aroma dan rasa di setiap tegukan.'],
  ['02', 'Ambil jeda', 'Tak semua hal perlu terburu-buru. Kopi pun begitu.'],
  ['03', 'Berbagi cerita', 'Obrolan sederhana bisa jadi bagian terbaik dari hari ini.']
];

export default function About() {
  return (
    <section className="section about-section" id="about">
      <header className="section-header">
        <p className="eyebrow">Di balik setiap seduhan</p>
        <h2 className="title">Dari secangkir kopi, <em>cerita berlanjut.</em></h2>
      </header>
      <div className="about-grid">
        <figure className="about-visual">
          <img
            src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=85"
            alt="Secangkir kopi di atas meja dengan biji kopi di sekitarnya"
            loading="lazy"
          />
          <figcaption>Foto suasana merupakan ilustrasi.</figcaption>
        </figure>
        <div className="about-copy">
          <p>Kopi sering menjadi alasan sederhana untuk berhenti sejenak. Di antara kesibukan, ada waktu untuk menikmati aroma, merapikan pikiran, atau mendengarkan cerita seseorang.</p>
          <p>Itulah semangat yang ingin kami bawa lewat Angkor Coffee: menikmati hal-hal kecil, satu tegukan dan satu percakapan pada satu waktu.</p>
          <div className="values">
            {VALUES.map(([number, title, description]) => (
              <div className="card" key={number}>
                <span className="value-number">{number}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
