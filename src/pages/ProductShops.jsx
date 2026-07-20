import { useState } from 'react';
import { LOCALITIES } from '../constants/localities';
import './ProductShops.css';

function getMatches(query, sort, shops) {
  const q = query.toLowerCase().trim();
  const results = [];
  shops.forEach(shop => {
    if (sort === 'Open Now' && !shop.open) return;
    const matched = shop.products.filter(p => p.name.toLowerCase().includes(q));
    if (matched.length > 0) results.push({ shop, matchedProducts: matched });
  });
  return results;
}

export default function ProductShops({ navigate, goBack, resetTo, params = {}, cart, shops = [] }) {
  const sort = params.sort || 'Nearest';
  const query = params.query || '';
  const [search, setSearch] = useState(query);
  const [activeQuery, setActiveQuery] = useState(query);

  const results = getMatches(activeQuery, sort, shops);
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  function handleSearch(e) {
    e.preventDefault();
    const query = search.trim();
    if (!query) return;
  
    // 🆕 Check if the search query matches a locality
    const matchedLocality = LOCALITIES.find(loc => 
      loc.area.toLowerCase() === query.toLowerCase() ||
      loc.area.toLowerCase().includes(query.toLowerCase())
    );
  
    if (matchedLocality) {
      // If it's a locality, go to LocalityShops
      navigate('localityShops', { locality: matchedLocality.area });
    } else {
      // Otherwise, search products
      setActiveQuery(query);
    }
  }

  return (
    <div className="ps-root">

      {/* Header */}
      <div className="ps-header">
        <div className="ps-header-left">
          <span className="ps-back" onClick={goBack}>←</span>
          <span
            className="ps-home-icon"
            onClick={() => navigate('findme')}
            title="Go to Map"
          >
            🏠
          </span>
        </div>
        <div className="ps-header-right">
          <button className="ps-profile-btn" onClick={() => navigate('profile')}>
            👤
          </button>
          {/*<button className="ps-categories-btn" onClick={() => navigate('categories')}>⊞</button>*/}
          <button className="ps-cart-btn" onClick={() => navigate('cart')}>
            🛒 <span className="ps-cart-badge">{cartCount}</span>
          </button>
        </div>
      </div>

      {/* ── Title + search ── */}
      <div className="ps-top">
        <h2 className="ps-title">Shop your product</h2>
        <form className="ps-search-bar" onSubmit={handleSearch}>
          <input
            className="ps-search-input"
            type="text"
            placeholder="Search again…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button type="submit" className="ps-search-go">→</button>
        </form>
      </div>

      {/* ── Results ── */}
      <div className="ps-list">
        {activeQuery === '' && (
          <div className="ps-empty">Type a product to search.</div>
        )}
        {activeQuery !== '' && results.length === 0 && (
          <div className="ps-empty">No shops found for "<strong>{activeQuery}</strong>"</div>
        )}
        {results.map(({ shop, matchedProducts }) => (
          <div
            key={shop.id}
            className="ps-card"
            onClick={() => navigate('vendorShopView', { shopId: shop.id })}
          >
            <div className="ps-card-left">
              <span className="ps-card-emoji">{shop.emoji}</span>
            </div>
            <div className="ps-card-body">
              <div className="ps-card-top">
                <span className="ps-card-name">{shop.name}</span>
                <span className={`ps-badge ${shop.open ? 'ps-badge-open' : 'ps-badge-closed'}`}>
                  {shop.open ? 'Open' : 'Closed'}
                </span>
              </div>
              <div className="ps-card-area">📍 {shop.area}, {shop.locality}</div>
              <div className="ps-card-products">
                {matchedProducts.map(p => (
                  <span key={p.id} className="ps-product-pill">
                    {p.emoji} {p.name} — <strong>Rs {p.price}</strong>
                  </span>
                ))}
              </div>
            </div>
            <div className="ps-card-arrow">→</div>
          </div>
        ))}
      </div>

    </div>
  );
}