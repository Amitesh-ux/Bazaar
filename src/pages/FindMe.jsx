import { useState, useCallback } from 'react';
import { GoogleMap, OverlayView } from '@react-google-maps/api';
import { useGoogleMaps } from '../hooks/useGoogleMaps';
import './FindMe.css';

const CHICKPET_CENTER = { lat: 12.9699, lng: 77.5757 };

function buildLocalityPins(shops) {
  const map = {};
  shops.forEach(s => {
    if (!map[s.locality]) map[s.locality] = { locality: s.locality, shops: [] };
    map[s.locality].shops.push(s);
  });
  return Object.values(map).map(({ locality, shops }) => {
    const lat = shops.reduce((sum, s) => sum + s.position.lat, 0) / shops.length;
    const lng = shops.reduce((sum, s) => sum + s.position.lng, 0) / shops.length;
    const openCount = shops.filter(s => s.open).length;
    return { locality, position: { lat, lng }, total: shops.length, openCount };
  });
}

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

export default function FindMe({ navigate, goBack, resetTo, cart, shops = [], userLocation: userLoc }) {
  const [searchQuery, setSearchQuery] = useState('');
  const userLocation = userLoc || CHICKPET_CENTER;
  const localityPins = buildLocalityPins(shops);

  const { isLoaded, loadError } = useGoogleMaps();

  const onLoad    = useCallback(() => {}, []);
  const onUnmount = useCallback(() => {}, []);

  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate('productShops', { query: searchQuery.trim() });
    }
  }

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="fm-root">

      {/* ── Header ── */}
      <div className="fm-header">
        <span className="fm-wordmark">BATTE</span>
        <div className="fm-header-right">
          {cartCount > 0 && (
            <button className="fm-cart-btn" onClick={() => navigate('cart')}>
              🛒 <span className="fm-cart-badge">{cartCount}</span>
            </button>
          )}
          <button className="fm-categories-btn" onClick={() => navigate('categories')}>⊞</button>
        </div>
      </div>

      {/* ── Search bar ── */}
      <form className="fm-search-bar" onSubmit={handleSearch}>
        <span className="fm-search-icon">📍</span>
        <input
          className="fm-search-input"
          type="text"
          placeholder="Search Product"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button type="submit" className="fm-search-go">→</button>
        )}
      </form>

      {/* ── Map (full remaining height) ── */}
      <div className="fm-map-container">
        {loadError && (
          <div className="fm-map-error">⚠️ Map failed to load</div>
        )}
        {!isLoaded && !loadError && (
          <div className="fm-map-loading"><div className="fm-spinner" /></div>
        )}
        {isLoaded && (
          <GoogleMap
            mapContainerClassName="fm-google-map"
            center={userLocation}
            zoom={15}
            options={MAP_OPTIONS}
            onLoad={onLoad}
            onUnmount={onUnmount}
          >
            {/* You dot */}
            <OverlayView position={userLocation} mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}>
              <div className="fm-you-pin">🧍</div>
            </OverlayView>

            {/* Locality pins — tap goes straight to LocalityShops */}
            {localityPins.map(pin => {
              const hasOpen = pin.openCount > 0;
              return (
                <OverlayView key={pin.locality} position={pin.position} mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}>
                  <div
                    className="fm-pin-wrap"
                    onClick={e => { e.stopPropagation(); navigate('localityShops', { locality: pin.locality }); }}
                  >
                    <div className={`fm-pin-bubble fm-pin-locality ${!hasOpen ? 'fm-pin-closed' : ''}`}>
                      <span className="fm-pin-label">{pin.locality}</span>
                      <span className="fm-pin-count">{pin.total}</span>
                    </div>
                    <div className={`fm-pin-tail ${!hasOpen ? 'fm-pin-tail-closed' : ''}`} />
                  </div>
                </OverlayView>
              );
            })}
          </GoogleMap>
        )}
      </div>

    </div>
  );
}