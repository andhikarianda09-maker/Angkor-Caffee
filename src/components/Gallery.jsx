const PHOTOS = [
  {
    src: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=85',
    alt: 'Secangkir kopi dengan latte art dilihat dari atas',
    category: 'Secangkir kopi',
    title: 'Awali dengan yang sederhana'
  },
  {
    src: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=85',
    alt: 'Interior kafe dengan meja dan kursi untuk duduk bersantai',
    category: 'Suasana kafe',
    title: 'Sejenak tanpa terburu-buru'
  },
  {
    src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=85',
    alt: 'Proses menyeduh kopi secara manual dengan alat seduh dan cangkir',
    category: 'Ritual seduh',
    title: 'Nikmati setiap prosesnya'
  }
];

export default function Gallery() {
  return (
    <section className="section gallery-section" id="gallery">
      <header className="section-header">
        <p className="eyebrow">Ruang untuk rehat</p>
        <h2 className="title">A little pause, a better day.</h2>
      </header>
      <div className="gallery">
        {PHOTOS.map(({ src, alt, category, title }) => (
          <figure className="g" key={src}>
            <img src={src} alt={alt} loading="lazy" />
            <figcaption>
              <small>{category}</small>
              <h3>{title}</h3>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="gallery-note">Foto suasana merupakan ilustrasi.</p>
    </section>
  );
}
