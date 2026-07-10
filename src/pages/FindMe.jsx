// FindMe.jsx
import { useState, useCallback, useRef } from 'react';
import { GoogleMap, OverlayView } from '@react-google-maps/api';
import { useGoogleMaps } from '../hooks/useGoogleMaps';
import { LOCALITIES } from '../constants/localities'; // NEW: Import localities
import './FindMe.css';

const CHICKPET_CENTER = { lat: 12.9699, lng: 77.5757 };

function buildLocalityPins(shops) {
  // Step 1: Start with ALL 7 localities from constants
  const map = {};
  
  LOCALITIES.forEach(locality => {
    map[locality.area] = {
      locality: locality.area,
      shops: [],
      position: locality.position, // Use predefined position
      total: 0,
      openCount: 0
    };
  });
  
  // Step 2: Add shops to their respective localities
  shops.forEach(shop => {
    if (map[shop.area]) {
      map[shop.area].shops.push(shop);
      map[shop.area].total = map[shop.area].shops.length;
      if (shop.open) {
        map[shop.area].openCount = (map[shop.area].openCount || 0) + 1;
      }
    }
  });
  
  // Step 3: Convert to array
  return Object.values(map);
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
  const mapRef = useRef(null);
  const localityPins = buildLocalityPins(shops);

  const { isLoaded, loadError } = useGoogleMaps();

  const onLoad = useCallback((map) => {
    mapRef.current = map;
  }, []);
  const onUnmount = useCallback(() => {}, []);

  function handleSearch(e) {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
  
    // First, check if any shop exists in this area
    const matchingShops = shops.filter(shop => 
      shop.area.toLowerCase().includes(query.toLowerCase())
    );
  
    // Then check if search matches a locality
    const matchedLocality = LOCALITIES.find(loc => 
      loc.area.toLowerCase().includes(query.toLowerCase()) ||
      loc.name.toLowerCase().includes(query.toLowerCase())
    );
  
    // If there are shops in this area OR it's a known locality
    if (matchingShops.length > 0 || matchedLocality) {
      // Use the locality from the first matching shop, or the matched locality
      const locality = matchingShops.length > 0 
        ? matchingShops[0].area 
        : matchedLocality.area;
      navigate('localityShops', { locality: locality });
    } else {
      // Otherwise, search products/shops normally
      navigate('productShops', { query: query });
    }
  }

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="fm-root">

      {/* ── Header ── */}
      <div className="fm-header">
        <span className="fm-wordmark">SigraFind</span>
        <div className="fm-header-right">
          <button className="fm-cart-btn" onClick={() => navigate('cart')}>
            🛒 <span className="fm-cart-badge">{cartCount}</span>
          </button>
          <button className="fm-categories-btn" onClick={() => navigate('categories')}>⊞</button>
        </div>
      </div>

      {/* ── Search bar ── */}
      <form className="fm-search-bar" onSubmit={handleSearch}>
        <span className="fm-search-icon">📍</span>
        <input
          className="fm-search-input"
          type="text"
          placeholder="Search product or locality..."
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

        {/* Recenter button - floating on map */}
        {isLoaded && userLocation && (
          <button
            className="fm-recenter-btn"
            onClick={() => {
              if (mapRef.current) {
                mapRef.current.panTo(userLocation);
                mapRef.current.setZoom(15);
              }
            }}
            style={{
              position: 'absolute',
              bottom: '20px',
              right: '20px',
              zIndex: 10,
              background: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '48px',
              height: '48px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              cursor: 'pointer',
              fontSize: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'scale(1.05)';
              e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'scale(1)';
              e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';
            }}
          >
            📍
          </button>
        )}

      </div>
    </div>
  );
}