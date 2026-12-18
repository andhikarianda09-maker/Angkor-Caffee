import { useMemo, useState } from 'react';
import { MENU_CATEGORIES, rp } from '../data.js';
import { MENU_CATALOG } from '../menuCatalog.js';
import Icon from './Icon.jsx';

function ProductVisual({ item }) {
  const visualClass = item.c === 'Coffee Series' ? 'coffee'
    : item.c === 'Food & Snack' ? 'food'
      : item.c === 'Tea & Fresh Mocktail' ? 'fresh' : 'extra';
  return (
    <div className={`pic menu-photo category-${visualClass}`}>
      <img src={item.image} alt={`${item.n} — foto ilustrasi menu`} loading="lazy" decoding="async"
        onError={event => { event.currentTarget.style.display = 'none'; }} />
      <span className="visual-mark" aria-hidden="true">{item.e}</span>
      <span className="visual-category">{item.available === false ? `${item.sub} · Habis` : item.sub}</span>
      <span className="visual-name">{item.n}</span>
      <span className="visual-price">{rp(item.p)}</span>
    </div>
  );
}

export default function Menu({ onAdd, menu = MENU_CATALOG, categories = MENU_CATEGORIES }) {
  const [filter, setFilter] = useState('Coffee Series');
  const [query, setQuery] = useState('');
  const [added, setAdded] = useState({});
  const list = useMemo(() => menu.filter(item => {
    const categoryMatch = query.trim() !== '' || filter === 'Semua Menu' || item.c === filter;
    const queryMatch = `${item.n} ${item.sub} ${item.c}`.toLowerCase().includes(query.trim().toLowerCase());
    return categoryMatch && queryMatch;
  }), [menu, filter, query]);
  const groups = categories
    .filter(category => query.trim() !== '' || filter === 'Semua Menu' || category.id === filter)
    .map(category => ({
      ...category,
      items: list.filter(item => item.c === category.id)
    }))
    .filter(category => category.items.length > 0);

  return (
    <section className="section menu-section" id="menu" aria-labelledby="menu-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Menu Angkor Coffee</p>
          <h2 className="title" id="menu-title">Find your <em>favorite.</em></h2>
        </div>
        <p className="section-description">Pilih kopi, teh, makanan, atau tambahan. Semua menu dan harga ada di sini.</p>
      </div>
      <div className="menu-toolbar">
        <div className="filters" aria-label="Kategori menu">
          {categories.map(category => (
            <button key={category.id} type="button" aria-pressed={filter === category.id}
              className={filter === category.id ? 'active' : ''} onClick={() => setFilter(category.id)}>
              {category.label}
            </button>
          ))}
          <button type="button" aria-pressed={filter === 'Semua Menu'}
            className={filter === 'Semua Menu' ? 'active' : ''} onClick={() => setFilter('Semua Menu')}>
            Semua Menu
          </button>
        </div>
        <label className="menu-search">
          <Icon name="search" size={17} />
          <input type="search" aria-label="Cari nama menu" placeholder="Cari menu…" value={query} onChange={e => setQuery(e.target.value)} />
          {query && <button type="button" aria-label="Hapus pencarian" onClick={() => setQuery('')}>×</button>}
        </label>
      </div>
      <div className="menu-groups">
        {groups.map(group => (
          <section className="menu-group" key={group.id} aria-labelledby={`group-${group.id}`}>
            <div className="menu-group-heading">
              <h3 id={`group-${group.id}`}>{group.label}</h3>
              <span>{group.items.length} menu</span>
            </div>
            {Object.entries(group.items.reduce((acc, item) => {
              (acc[item.sub] ||= []).push(item);
              return acc;
            }, {})).map(([subgroup, items]) => (
              <div className="menu-subgroup" key={subgroup}>
                <h4>{subgroup}</h4>
                <div className="menu-grid">
                  {items.map(item => (
                    <article className="item" key={item.id}>
                      <ProductVisual item={item} />
                      <div className="body">
                        <h5>{item.n}</h5>
                        <div className="foot">
                          <span className="price">{rp(item.p)}</span>
                          <button className={`add ${added[item.id] ? 'added' : ''}`} type="button"
                            disabled={item.available === false}
                            onClick={() => { onAdd(item.id); setAdded(current => ({ ...current, [item.id]: (current[item.id] || 0) + 1 })); }}
                            aria-label={item.available === false ? `${item.n} sedang habis` : `Tambah ${item.n} ke keranjang`}>
                            <Icon name="plus" size={16} /><span>{item.available === false ? 'Habis' : added[item.id] ? `Tambah (${added[item.id]})` : 'Tambah'}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}
        {groups.length === 0 && <p className="menu-empty">Menu “{query}” belum ditemukan. Coba kata pencarian lain.</p>}
      </div>
      <p className="image-note">Harga dalam rupiah. Untuk tambahan, silakan tanyakan ketersediaannya kepada barista.</p>
    </section>
  );
}
