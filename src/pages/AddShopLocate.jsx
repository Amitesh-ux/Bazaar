import { useState, useCallback, useRef } from 'react';
import { GoogleMap, OverlayView, Autocomplete } from '@react-google-maps/api';
import { useGoogleMaps } from '../hooks/useGoogleMaps';
import { LOCALITIES } from '../constants/localities';
import './AddShopLocate.css';

const CHICKPET_CENTER = { lat: 12.9699, lng: 77.5757 };

// ADD THESE HELPER FUNCTIONS:
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in km
}

function findNearestLocality(lat, lng, thresholdKm = 0.5) {
  let nearest = null;
  let minDistance = Infinity;
  
  LOCALITIES.forEach(locality => {
    const distance = calculateDistance(
      lat, lng,
      locality.position.lat, 
      locality.position.lng
    );
    if (distance < minDistance) {
      minDistance = distance;
      nearest = { ...locality, distance };
    }
  });
  
  // Only return if within threshold (500m default)
  if (nearest && nearest.distance <= thresholdKm) {
    return nearest;
  }
  return null;
}

const LIBRARIES = ['places'];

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

// Loosely bound to the Chickpet area so search/pin-drop stays local
const CHICKPET_BOUNDS = {
  north: CHICKPET_CENTER.lat + 0.02,
  south: CHICKPET_CENTER.lat - 0.02,
  east:  CHICKPET_CENTER.lng + 0.02,
  west:  CHICKPET_CENTER.lng - 0.02,
};

/**
 * AddShopLocate — Step 1 of AddShop flow.
 * Lets a shopkeeper search for their existing shop (Places Autocomplete)
 * or, if not found, manually drop a pin on the map.
 *
 * Calls onLocated({ name, address, position }) once a location is confirmed.
 */
export default function AddShopLocate({ onLocated, onBack, onCancel, isModal = false }) {
  const [mode, setMode] = useState('search'); // 'search' | 'manual'
  const [pin, setPin] = useState(null);       // { lat, lng }
  const [placeName, setPlaceName] = useState('');
  const [placeAddress, setPlaceAddress] = useState('');
  const autocompleteRef = useRef(null);

  const { isLoaded, loadError } = useGoogleMaps();

  const onMapLoad = useCallback(() => {}, []);
  const onMapUnmount = useCallback(() => {}, []);

  function onAutocompleteLoad(autocomplete) {
    autocompleteRef.current = autocomplete;
  }

  function onPlaceChanged() {
    const place = autocompleteRef.current?.getPlace();
    if (!place || !place.geometry) return;

    const lat = place.geometry.location.lat();
    const lng = place.geometry.location.lng();
    setPin({ lat, lng });
    setPlaceName(place.name || '');
    setPlaceAddress(place.formatted_address || '');
  }

  function handleMapClick(e) {
    if (mode !== 'manual') return;
    setPin({ lat: e.latLng.lat(), lng: e.latLng.lng() });
  }

  // Helper to extract area and locality from full address
  function extractLocationParts(address) {
    if (!address) return { area: '', locality: '' };
    const parts = address.split(',').map(s => s.trim());
    
    // Find the part that's NOT a city/state/country
    const skipWords = ['Bengaluru', 'Bangalore', 'Karnataka', 'India'];
    
    // Start from the end and find the first part that isn't a skip word
    let area = '';
    for (let i = parts.length - 1; i >= 0; i--) {
      const part = parts[i];
      const isSkip = skipWords.some(word => part.toLowerCase().includes(word.toLowerCase()));
      if (!isSkip && part.length > 2) {
        area = part;
        break;
      }
    }
    
    // Locality is the first part (street/house number)
    const locality = parts[0] || address;
    
    return { area: area || parts[parts.length - 2] || '', locality: locality };
  }

  function handleConfirm() {
    if (!pin) return;
  
    // Use the place object from autocomplete if available
    const place = autocompleteRef.current?.getPlace();
    const shopName = place?.name || placeName;
  
    // Extract area and locality from address
    const { area, locality } = extractLocationParts(placeAddress);
  
    // 🆕 AUTO-DETECT NEAREST LOCALITY
    const nearestLocality = findNearestLocality(pin.lat, pin.lng);
    
    // Use detected locality if found, otherwise fallback to extracted area
    const detectedArea = nearestLocality ? nearestLocality.area : area;
    const detectedDistance = nearestLocality ? nearestLocality.distance : null;
  
    onLocated({
      shopName: shopName || '',
      area: detectedArea || area || '',
      locality: locality || '',
      address: placeAddress || '',
      position: pin,
      autoDetected: nearestLocality ? nearestLocality.area : null,
      autoDetectedDistance: detectedDistance,
    });
  }

  const mapCenter = pin || CHICKPET_CENTER;

  // console.log('Debug: pin =', pin, 'placeName =', placeName, 'placeAddress =', placeAddress);
  // {console.log('🛠️ onBack prop received:', onBack)}

  return (
    <div className="asl-root">
      {/* Header */}
      <div className="asl-header">
        <span className="asl-back" onClick={onBack}>←</span>
        <span className="asl-wordmark">BATTE</span>
        <span className="asl-cancel" onClick={onCancel}>✕</span>
      </div>

      {!isModal && (
        <>
          <div className="asl-title">Find your shop</div>
          <div className="asl-subtitle">
            {mode === 'search'
              ? 'Search for your shop to pin its location'
              : 'Tap on the map to place your shop\'s pin'}
          </div>
        </>
      )}

      {/* Search bar (only in search mode) */}
      {mode === 'search' && isLoaded && (
        <div className="asl-search-wrap">
          <Autocomplete
            onLoad={onAutocompleteLoad}
            onPlaceChanged={onPlaceChanged}
            bounds={CHICKPET_BOUNDS}
            options={{ strictBounds: false }}
          >
            <input
              className="asl-search-input"
              type="text"
              placeholder="Search shop name or address..."
            />
          </Autocomplete>
        </div>
      )}

      {/* Map */}
      <div className="asl-map-container">
        {loadError && <div className="asl-map-error">⚠️ Map failed to load</div>}
        {!isLoaded && !loadError && (
          <div className="asl-map-loading"><div className="asl-spinner" /></div>
        )}
        {isLoaded && (
          <GoogleMap
            mapContainerClassName="asl-google-map"
            center={mapCenter}
            zoom={pin ? 17 : 15}
            options={MAP_OPTIONS}
            onLoad={onMapLoad}
            onUnmount={onMapUnmount}
            onClick={handleMapClick}
          >
            {pin && (
              <OverlayView position={pin} mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}>
                <div className="asl-pin">📍</div>
              </OverlayView>
            )}
          </GoogleMap>
        )}
      </div>

      {/* Mode switch / confirm */}
      <div className="asl-footer">
        {mode === 'search' && (
          <button className="asl-link-btn" onClick={() => { setMode('manual'); setPin(null); setPlaceName(''); setPlaceAddress(''); }}>
            Can't find your shop? Drop a pin manually
          </button>
        )}
        {mode === 'manual' && (
          <button className="asl-link-btn" onClick={() => { setMode('search'); setPin(null); }}>
            ← Back to search
          </button>
        )}

        {pin && (
          <div className="asl-confirm-block">
            {placeName && <div className="asl-confirm-name">{placeName}</div>}
            {placeAddress && <div className="asl-confirm-address">{placeAddress}</div>}
            <button className="asl-confirm-btn" onClick={handleConfirm}>
              Confirm Location
            </button>
          </div>
        )}

        {/* 🆕 NEW: Skip Location Button (hidden in modal) */}
        {!isModal && (
          <button
          className="asl-skip-btn"
          onClick={() => {
            // Auto-detect nearest locality for Chickpet center
            const nearestLocality = findNearestLocality(CHICKPET_CENTER.lat, CHICKPET_CENTER.lng);
            onLocated({
              shopName: '',
              area: nearestLocality ? nearestLocality.area : 'Chickpet',
              locality: 'Bengaluru',
              address: 'Chickpet, Bengaluru',
              position: CHICKPET_CENTER,
              autoDetected: nearestLocality ? nearestLocality.area : null,
              autoDetectedDistance: nearestLocality ? nearestLocality.distance : null
            });
          }}
        >
          Skip locating — I'll add details manually
        </button>
        )}

      </div>
    </div>
  );
}