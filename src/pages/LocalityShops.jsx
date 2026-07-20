// LocalityShops.jsx
import { useState, useCallback } from 'react';
import { GoogleMap, OverlayView } from '@react-google-maps/api';
import { useGoogleMaps } from '../hooks/useGoogleMaps';
import { LOCALITIES } from '../constants/localities';
import './LocalityShops.css';

const MAP_STYLES = [
  { featureType: 'poi',           stylers: [{ visibility: 'off' }] },
  { featureType: 'transit',       stylers: [{ visibility: 'off' }] },
  { featureType: 'road',          elementType: 'geometry',           stylers: [{ color: '#f5efe4' }] },
  { featureType: 'road.arterial', elementType: 'geometry',           stylers: [{ color: '#e8e0d4' }] },
  { featureType: 'road.highway',  elementType: 'geometry',           stylers: [{ color: '#ddd4c4' }] },
  { featureType: 'landscape',     stylers: [{ color: '#faf7f2' }] },
  { featureType: 'water',         stylers: [{ color: '#c9e2f0' }] },
  { featureType: 'road',          elementType: 'labels.text.fill',   stylers: [{ color: '#9a8a78' }] },
  { featureType: 'road',          elementType: 'labels.text.stroke', stylers: [{ color: '#faf7f2' }] },
];

const MAP_OPTIONS = {
  styles: MAP_STYLES,
  disableDefaultUI: true,
  zoomControl: false,
  gestureHandling: 'greedy',
  clickableIcons: false,
};

const SORT_OPTIONS = ['Nearest', 'Open Now', 'A–Z'];

function centroid(shops) {
  if (shops.length === 0) {
    return { lat: 12.9699, lng: 77.5757 };
  }
  const lat = shops.reduce((s, sh) => s + sh.position.lat, 0) / shops.length;
  const lng = shops.reduce((s, sh) => s + sh.position.lng, 0) / shops.length;
  return { lat, lng };
}

export default function LocalityShops({ navigate, goBack, params = {}, cart, shops = [] }) {
  const locality = params.locality || '';
  const [searchQuery, setSearchQuery] = useState(''); // ADD THIS
  
  const localityInfo = LOCALITIES.find(l => l.area === locality);
  const localityShops = shops.filter(s => s.area.toLowerCase() === locality.toLowerCase());
  const hasShops = localityShops.length > 0;
  const center = hasShops ? centroid(localityShops) : localityInfo?.position || { lat: 12.9699, lng: 77.5757 };
  
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  const [selectedShop, setSelectedShop] = useState(null);
  const [sortOpen, setSortOpen]         = useState(false);
  const [activeSort, setActiveSort]     = useState('Nearest');

  const sorted = [...localityShops].sort((a, b) => {
    if (activeSort === 'Open Now') return (b.open ? 1 : 0) - (a.open ? 1 : 0);
    if (activeSort === 'A–Z')     return a.name.localeCompare(b.name);
    return (b.open ? 1 : 0) - (a.open ? 1 : 0);
  });

  const { isLoaded, loadError } = useGoogleMaps();

  const onLoad    = useCallback(() => {}, []);
  const onUnmount = useCallback(() => {}, []);

  return (
    <div className="ls-root">

      {/* ── Header ── */}
      <div className="ls-header">
        <div className="ls-header-left">
          <span className="ls-back" onClick={goBack}>←</span>
          <span
            className="ls-home-icon"
            onClick={() => navigate('findme')}
            title="Go to Map"
          >
            🏠
          </span>
        </div>
        <div className="ls-header-right">
          <button className="ls-profile-btn" onClick={() => navigate('profile')}>
            👤
          </button>
          {/*<button className="ls-categories-btn" onClick={() => navigate('categories')}>⊞</button>*/}
          <button className="ls-cart-btn" onClick={() => navigate('cart')}>
            🛒 <span className="ls-cart-badge">{cartCount}</span>
          </button>
        </div>
      </div>

      {/* ── Search Bar (NOT absolute, just a normal bar) ── */}
      <form className="ls-search-bar" onSubmit={(e) => {
        e.preventDefault();
        const query = searchQuery.trim();
        if (!query) return;
        navigate('productShops', { query: query });
      }}>
        <span className="ls-search-icon">🔍</span>
        <input
          className="ls-search-input"
          type="text"
          placeholder={`Search product or locality...`}
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button type="submit" className="ls-search-go">→</button>
        )}
      </form>

      {/* ── Locality title bar ── */}
      <div className="ls-top">
        <h2 className="ls-title">{locality}</h2>
        <span className="ls-subtitle">{localityShops.length} shops nearby</span>
      </div>

      {/* ── Map ── */}
      <div className="ls-map-container">
        {loadError && <div className="ls-map-error">⚠️ Map failed to load</div>}
        {!isLoaded && !loadError && <div className="ls-map-loading"><div className="ls-spinner" /></div>}
        {isLoaded && (
          <GoogleMap
            mapContainerClassName="ls-google-map"
            center={center}
            zoom={16}
            options={MAP_OPTIONS}
            onLoad={onLoad}
            onUnmount={onUnmount}
            onClick={() => setSelectedShop(null)}
          >
            {localityShops.map(shop => (
              <OverlayView key={shop.id} position={shop.position} mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}>
                <div
                  className={`ls-pin-wrap ${selectedShop?.id === shop.id ? 'ls-pin-selected' : ''}`}
                  onClick={e => { e.stopPropagation(); setSelectedShop(shop); }}
                >
                  <div className={`ls-pin-bubble ${!shop.open ? 'ls-pin-closed' : ''}`}>
                    {shop.emoji}
                  </div>
                  <div className={`ls-pin-tail ${!shop.open ? 'ls-pin-tail-closed' : ''}`} />
                </div>
              </OverlayView>
            ))}
          </GoogleMap>
        )}

        {selectedShop && (
          <div className="ls-pin-popup-top" onClick={() => setSelectedShop(null)}>
            <div className="ls-popup-inner" onClick={e => e.stopPropagation()}>
              <span className="ls-popup-emoji">{selectedShop.emoji}</span>
              <div className="ls-popup-info">
                <span className="ls-popup-name">{selectedShop.name}</span>
                <span className="ls-popup-area">{selectedShop.area}</span>
              </div>
              <span className={`ls-popup-badge ${selectedShop.open ? 'ls-badge-open' : 'ls-badge-closed'}`}>
                {selectedShop.open ? 'Open' : 'Closed'}
              </span>
              <button
                className="ls-popup-go"
                onClick={() => navigate('vendorShopView', { shopId: selectedShop.id })}
              >→</button>
            </div>
          </div>
        )}
      </div>

      {/* ── Sheet header with sort (only if shops exist) ── */}
      {hasShops && (
        <div className="ls-sheet-top">
          <span className="ls-sheet-title">Shops in {locality}</span>
          <div className="ls-sort-wrap">
            <button className="ls-sort-btn" onClick={() => setSortOpen(o => !o)}>⇅ Sort</button>
            {sortOpen && (
              <div className="ls-sort-dropdown">
                {SORT_OPTIONS.map(opt => (
                  <button
                    key={opt}
                    className={`ls-sort-opt ${activeSort === opt ? 'ls-sort-opt-active' : ''}`}
                    onClick={() => { setActiveSort(opt); setSortOpen(false); }}
                  >{opt}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Shop list OR Empty state ── */}
      <div className="ls-list">
        {hasShops ? (
          sorted.map(shop => (
            <div key={shop.id} className="ls-card" onClick={() => navigate('vendorShopView', { shopId: shop.id })}>
              <div className="ls-card-left">{shop.emoji}</div>
              <div className="ls-card-body">
                <div className="ls-card-top">
                  <span className="ls-card-name">{shop.name}</span>
                  <span className={`ls-badge ${shop.open ? 'ls-badge-open' : 'ls-badge-closed'}`}>
                    {shop.open ? 'Open' : 'Closed'}
                  </span>
                </div>
                <span className="ls-card-area">📍 {shop.area}</span>
                <span className="ls-card-category">{shop.category}</span>
              </div>
              <div className="ls-card-arrow">→</div>
            </div>
          ))
        ) : (
          <div className="ls-empty-state">
            <div className="ls-empty-icon">📍</div>
            <h3 className="ls-empty-title">No Shops Yet in {locality}</h3>
            <p className="ls-empty-text">
              This locality doesn't have any shops registered yet.
              <br />
              Check back later or explore other areas!
            </p>
              {/*<button 
              className="ls-empty-back-btn"
              onClick={goBack}
            >
              ← Back to Map
        </button>*/}
            </div>
        )}
      </div>

    </div>
  );
}