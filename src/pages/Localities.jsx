// Localities.jsx
import { useState } from 'react';
import './Localities.css';
import shops from './shops';  // Import the real data

export default function Localities({ navigate, params }) {
  const { locality = 'Chickpet' } = params || {};
  const [query, setQuery] = useState('');

  // Filter shops by area (locality) and search query
  const filteredShops = shops.filter(s =>
    s.area === locality &&
    s.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="loc-root">
      <div className="loc-header">
        <span className="loc-wordmark">SigraFind</span>
        <span className="loc-home-icon" onClick={() => navigate('loading')}>🏠</span>
      </div>

      <div className="loc-toolbar">
        <span className="loc-locality-pill">{locality.toUpperCase()}</span>
      </div>

      <div className="loc-search">
        <input
          className="loc-search-input"
          placeholder="🔍  Search shops…"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      <div className="loc-list">
        {filteredShops.length === 0 && (
          <p className="loc-empty">No shops found in {locality}.</p>
        )}
        {filteredShops.map(shop => (
          <div
            key={shop.id}
            className="loc-card"
            onClick={() => navigate('products', { shop })}
          >
            <div className="loc-card-left">
              <span className="loc-shop-name">{shop.name}</span>
              <span className="loc-shop-sub">{shop.category} · {shop.area}</span>
            </div>
            <span className={`loc-badge ${shop.open ? 'loc-badge-open' : 'loc-badge-closed'}`}>
              {shop.open ? 'Open' : 'Closed'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}