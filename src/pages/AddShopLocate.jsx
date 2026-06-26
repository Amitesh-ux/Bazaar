import { useState, useCallback, useRef } from 'react';
import { GoogleMap, OverlayView, Autocomplete } from '@react-google-maps/api';
import { useGoogleMaps } from '../hooks/useGoogleMaps'; // <--- Add this line
import './AddShopLocate.css';

const CHICKPET_CENTER = { lat: 12.9699, lng: 77.5757 };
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
export default function AddShopLocate({ onLocated, onBack }) {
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

  function handleConfirm() {
    if (!pin) return;
    onLocated({
      name: placeName,
      address: placeAddress,
      position: pin,
    });
  }

  const mapCenter = pin || CHICKPET_CENTER;

  // console.log('Debug: pin =', pin, 'placeName =', placeName, 'placeAddress =', placeAddress);
  // {console.log('🛠️ onBack prop received:', onBack)}

  return (
    <div className="asl-root">
      {/* Header */}
      <div className="asl-header">
        {//<span
          //className="asl-back"
          //onClick={(e) => {
          //e.preventDefault();
          //console.log('👆 Arrow clicked (in AddShopLocate)');
          //onBack();
          //}}
          //>←</span>
        }
        <span className="asl-wordmark">BATTE</span>
        <span style={{ width: 24 }} />
      </div>

      <div className="asl-title">Find your shop</div>
      <div className="asl-subtitle">
        {mode === 'search'
          ? 'Search for your shop to pin its location'
          : 'Tap on the map to place your shop\'s pin'}
      </div>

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

        {/* 🆕 NEW: Skip Location Button (Always visible) */}
        <button
          className="asl-skip-btn"
          onClick={() => onLocated({
            name: '',
            address: 'Chickpet, Bengaluru', // Default fallback address
            position: CHICKPET_CENTER        // Default fallback pin
          })}
        >
          Skip locating — I'll add details manually
        </button>

      </div>
    </div>
  );
}