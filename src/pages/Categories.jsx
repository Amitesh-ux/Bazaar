import { useState } from 'react';
import './Categories.css';

const CATEGORIES = [
  { label: 'Sarees',      emoji: '🥻' },
  { label: 'Bangles',     emoji: '💍' },
  { label: 'Jewellery',   emoji: '💎' },
  { label: 'Books',       emoji: '📚' },
  { label: 'Food',        emoji: '🍱' },
  { label: 'Stationery',  emoji: '📝' },
  { label: 'Footwear',    emoji: '👡' },
  { label: 'Home Living', emoji: '🏠' },
];

function Categories({ navigate, goBack }) {
  const [search, setSearch] = useState('');

  const filtered = CATEGORIES.filter(c =>
    c.label.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="cat-root">
      <div className="cat-header">
        <span className="cat-back" onClick={goBack}>←</span>
        <span className="cat-wordmark">SigraFind</span>
        <span className="cat-cart-btn" onClick={() => navigate('cart')}>🛒</span>
      </div>

      <div className="cat-search">
        <input
          className="cat-search-input"
          placeholder="Search category..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="cat-grid">
        {filtered.map(c => (
          <div
            key={c.label}
            className="cat-tile"
            onClick={() => navigate('productShops', { category: c.label })}
          >
            <span className="cat-tile-emoji">{c.emoji}</span>
            <span className="cat-tile-label">{c.label}</span>
          </div>
        ))}
      </div>

      <div className="cat-footer">
        <button className="cat-explore-btn" onClick={() => navigate('findme')}>
          Explore shops in your area →
        </button>
      </div>
    </div>
  );
}

export default Categories;