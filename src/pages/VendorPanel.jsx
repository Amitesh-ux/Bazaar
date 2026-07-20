import React, { useState, useEffect } from 'react';
import './VendorPanel.css';
import AddShopLocate from './AddShopLocate';
import { LOCALITIES } from '../constants/localities'

export default function VendorPanel({ 
  shops, 
  updateShopProducts, 
  updateShop, // NEW: For updating existing shop
  vpScreen, 
  setVpScreen, 
  vpParams, 
  setVpParams, 
  vendorShopId, 
  isNewShop = false, 
  onComplete = null, 
  readOnly=false,
  navigate,
  goBack,
  deleteShop,
  cart = []
}) {
  const shop = isNewShop ? null : shops.find(s => s.id === vendorShopId) || shops[0];
  const [isOpen, setIsOpen] = useState(shop?.open ?? true);
  
  // Edit mode state for new shops
  const [editShopName, setEditShopName] = useState('');
  const [editShopArea, setEditShopArea] = useState('');
  const [editShopLocality, setEditShopLocality] = useState('');
  const [editShopPhone, setEditShopPhone] = useState('');
  const [editShopHours, setEditShopHours] = useState('');
  const [editShopSlogan, setEditShopSlogan] = useState('');
  const [editShopEmoji, setEditShopEmoji] = useState('🏪');
  const [editShopPhoto, setEditShopPhoto] = useState(null);
  const [editShopPosition, setEditShopPosition] = useState(null);
  const [editIsOpen, setEditIsOpen] = useState(true);
  const [showLocationModal, setShowLocationModal] = useState(false);
  
  // NEW: Time picker states
  const [editOpenTime, setEditOpenTime] = useState('10:00');
  const [editCloseTime, setEditCloseTime] = useState('20:00');
  
  // NEW: Edit mode state for existing shops
  const [isEditing, setIsEditing] = useState(false);
  
  const [products, setProducts] = useState(shop?.products || []);

  /*
  function checkDuplicateShop(name, area, excludeId = null) {
    return shops.find(s => 
      s.name.toLowerCase() === name.trim().toLowerCase() && 
      s.area === area &&
      s.id !== excludeId // Exclude current shop when editing
    );
  }
  */

  // const [tempLocation, setTempLocation] = useState(null);

  // Helper function to format time for display
  function formatTimeForDisplay(timeStr) {
    if (!timeStr) return '';
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${minutes} ${ampm}`;
  }

  // Helper function to format time for storage (display format)
  function formatTimeForStorage(openTime, closeTime) {
    if (!openTime || !closeTime) return '10am - 8pm';
    return `${formatTimeForDisplay(openTime)} - ${formatTimeForDisplay(closeTime)}`;
  }

  // Sync state when vendorShopId changes
  useEffect(() => {
    if (!isNewShop) {
      const currentShop = shops.find(s => s.id === vendorShopId) || shops[0];
      setIsOpen(currentShop.open);
      setProducts(currentShop.products);
    }
  }, [vendorShopId, shops, isNewShop]);

  // Populate edit states when entering edit mode for existing shop
  useEffect(() => {
    if (isEditing && shop) {
      setEditShopName(shop.name || '');
      setEditShopArea(shop.area || '');
      setEditShopLocality(shop.locality || '');
      setEditShopPhone(shop.phone || '');
      setEditShopHours(shop.hours || '');
      setEditShopSlogan(shop.slogan || '');
      setEditShopEmoji(shop.emoji || '🏪');
      setEditShopPhoto(shop.photo || null);
      setEditShopPosition(shop.position || null);
      setEditIsOpen(shop.open ?? true);
      
      // Parse hours into open/close times if possible
      if (shop.hours) {
        // Try to parse "10:00 AM - 8:00 PM" or "10am - 8pm" format
        const timeMatch = shop.hours.match(/(\d{1,2}):?(\d{2})?\s*(AM|PM)?\s*-\s*(\d{1,2}):?(\d{2})?\s*(AM|PM)?/i);
        if (timeMatch) {
          // Parse opening time
          let openHour = parseInt(timeMatch[1]);
          const openMin = timeMatch[2] || '00';
          const openAmpm = timeMatch[3]?.toUpperCase() || 'AM';
          if (openAmpm === 'PM' && openHour < 12) openHour += 12;
          if (openAmpm === 'AM' && openHour === 12) openHour = 0;
          setEditOpenTime(`${String(openHour).padStart(2, '0')}:${openMin}`);
          
          // Parse closing time
          let closeHour = parseInt(timeMatch[4]);
          const closeMin = timeMatch[5] || '00';
          const closeAmpm = timeMatch[6]?.toUpperCase() || 'PM';
          if (closeAmpm === 'PM' && closeHour < 12) closeHour += 12;
          if (closeAmpm === 'AM' && closeHour === 12) closeHour = 0;
          setEditCloseTime(`${String(closeHour).padStart(2, '0')}:${closeMin}`);
        }
      }
    }
  }, [isEditing, shop]);

  // wrap setter so it syncs up to App.js too
  function syncProducts(updater) {
    setProducts(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (shop && shop.id) updateShopProducts(shop.id, next);
      return next;
    });
  }
  
  const [toast, setToast]       = useState('');
  const [shopPhoto, setShopPhoto] = useState(null);

  function vpNavigate(screen, params = {}) {
    setVpScreen(screen);
    setVpParams(params);
  }

  function vpBack() {
    if (readOnly) {
      // In read-only mode, go back to home directly
      setVpScreen('home');
    } else if (vpScreen === 'productDetail') {
      setVpScreen('products');
    } else {
      setVpScreen('home');
    }
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  function toggleOpen() {
    const newOpenState = !isOpen;
    setIsOpen(newOpenState);
    showToast(newOpenState ? '🟢 Shop is now open!' : '🔴 Shop closed');
    
    // Update the shop in the parent state
    if (shop && shop.id && updateShop) {
      const updatedShop = {
        ...shop,
        open: newOpenState
      };
      updateShop(shop.id, updatedShop);
    }
  }

  // NEW: Save edited shop
  function handleSaveEdit() {
    if (!editShopName.trim()) {
      alert('Please enter a shop name');
      return;
    }
    if (!editShopArea.trim()) {
      alert('Please enter your shop area');
      return;
    }
    if (editShopPhone.length !== 10) {
      alert('Please enter a valid 10-digit phone number');
      return;
    }
  
    // Check if area is in our list (for duplicate checking)
    const isValidArea = LOCALITIES.some(l => 
      l.area.toLowerCase() === editShopArea.trim().toLowerCase()
    );
  
    // DUPLICATE CHECK - only for valid areas (excludes current shop)
    if (isValidArea) {
      const existingShop = shops.find(s => 
        s.name.toLowerCase() === editShopName.trim().toLowerCase() && 
        s.area.toLowerCase() === editShopArea.trim().toLowerCase() &&
        s.id !== shop.id
      );
      
      if (existingShop) {
        alert(`⚠️ "${existingShop.name}" already exists in ${existingShop.area}!`);
        return;
      }
    } else {
      // Optional: Show warning for "Other" areas
      if (!window.confirm(`⚠️ "${editShopArea}" isn't in our locality list yet. It will appear as "Other" on the map. Continue?`)) {
        return;
      }
    }
  
    // Validate time
    if (editOpenTime && editCloseTime) {
      const openMinutes = parseInt(editOpenTime.split(':')[0]) * 60 + parseInt(editOpenTime.split(':')[1]);
      const closeMinutes = parseInt(editCloseTime.split(':')[0]) * 60 + parseInt(editCloseTime.split(':')[1]);
      if (closeMinutes <= openMinutes) {
        alert('Closing time must be after opening time');
        return;
      }
    }
  
    const updatedShop = {
      ...shop,
      name: editShopName,
      area: editShopArea,
      locality: editShopLocality || 'N/A',
      slogan: editShopSlogan || 'Welcome to our shop!',
      hours: formatTimeForStorage(editOpenTime, editCloseTime),
      phone: editShopPhone,
      emoji: editShopEmoji || '🏪',
      position: editShopPosition || shop?.position || { lat: 12.9716, lng: 77.5946 },
      open: editIsOpen,
      photo: editShopPhoto || shop?.photo || null,
    };
  
    if (updateShop) {
      updateShop(shop.id, updatedShop);
      setIsEditing(false);
      showToast('✅ Shop details updated!');
    }
  }

  // NEW: Cancel editing
  function handleCancelEdit() {
    setIsEditing(false);
  }

  const safeProducts = products || [];

  return (
    <div className="vp-root">
      {vpScreen === 'home' && (
        <VendorHome
          shop={shop}
          shops={shops}
          updateShop={updateShop}
          readOnly={readOnly}
          navigate={navigate}
          goBack={goBack}
          deleteShop={deleteShop}
          cart={cart}
          isNewShop={isNewShop}
          isEditing={isEditing}
          setIsEditing={setIsEditing}
          products={safeProducts}
          isOpen={isOpen}
          toggleOpen={toggleOpen}
          vpNavigate={vpNavigate}
          shopPhoto={shopPhoto}
          setShopPhoto={setShopPhoto}
          editShopName={editShopName}
          setEditShopName={setEditShopName}
          editShopArea={editShopArea}
          setEditShopArea={setEditShopArea}
          editShopLocality={editShopLocality}
          setEditShopLocality={setEditShopLocality}
          editShopPhone={editShopPhone}
          setEditShopPhone={setEditShopPhone}
          editShopHours={editShopHours}
          setEditShopHours={setEditShopHours}
          editShopSlogan={editShopSlogan}
          setEditShopSlogan={setEditShopSlogan}
          editShopEmoji={editShopEmoji}
          setEditShopEmoji={setEditShopEmoji}
          editShopPhoto={editShopPhoto}
          setEditShopPhoto={setEditShopPhoto}
          editShopPosition={editShopPosition}
          setEditShopPosition={setEditShopPosition}
          editIsOpen={editIsOpen}
          setEditIsOpen={setEditIsOpen}
          editOpenTime={editOpenTime}
          setEditOpenTime={setEditOpenTime}
          editCloseTime={editCloseTime}
          setEditCloseTime={setEditCloseTime}
          showLocationModal={showLocationModal}
          setShowLocationModal={setShowLocationModal}
          onComplete={onComplete}
          handleSaveEdit={handleSaveEdit}
          handleCancelEdit={handleCancelEdit}
          formatTimeForDisplay={formatTimeForDisplay}
          formatTimeForStorage={formatTimeForStorage}
        />
      )}
      {vpScreen === 'editProfile' && (
        <div className="vp-screen">
          <div className="vp-header">
            <span className="vp-back" onClick={vpBack}>←</span>
            <span className="vp-wordmark">SigraFind</span>
            <span style={{ width: 24 }} />
          </div>
          <div className="vp-wip"><span>Edit Profile — coming next</span></div>
        </div>
      )}
      {vpScreen === 'products' && (
        <VendorProducts products={products} setProducts={syncProducts} vpNavigate={vpNavigate} vpBack={vpBack} />
      )}
      {vpScreen === 'productDetail' && (
        <VendorProductDetail
          product={vpParams.product}
          setProducts={syncProducts}
          vpBack={vpBack}
          readOnly={readOnly}  // ← ADD THIS
          shopPhone={shop?.phone || '9999999999'}
        />
      )}
      {toast && <div className="vp-toast">{toast}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────
   PRODUCT DETAIL SCREEN
───────────────────────────────────────── */
function VendorProductDetail({ product, setProducts, vpBack, readOnly = false, shopPhone }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ ...product });
  const [toast, setToast] = useState('');

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2500); }

  function handleSave() {
    setProducts(prev => prev.map(p => p.id === draft.id ? { ...draft, price: parseInt(draft.price) || p.price } : p));
    setEditing(false);
    showToast('✅ Product updated!');
  }

  function handleCancel() {
    setDraft({ ...product });
    setEditing(false);
  }

  const META = ['size', 'material', 'colors', 'description'];

  return (
    <div className="vp-screen">

      {/* Header */}
      <div className="vp-header">
        <span className="vp-back" onClick={vpBack}>←</span>
        {/*<span className="vp-wordmark">SigraFind</span>*/}
        <span style={{ width: 24 }} />
      </div>

      {/* 👀 Read-only banner - moved to top */}
      {readOnly && (
        <div style={{
          padding: '8px 16px',
          background: '#f5f0eb',
          color: '#5D4037',
          textAlign: 'center',
          fontSize: '13px',
          borderBottom: '1px solid #e8e0d4'
        }}>
          👀 Viewing product details
        </div>
      )}

      {/* Hero */}
      <div className="vp-pd-hero">
        {draft.photo
          ? <img src={draft.photo} alt={draft.name} className="vp-pd-hero-img" />
          : <span className="vp-pd-emoji">{draft.emoji}</span>
        }
      </div>

      {/* Sheet */}
      <div className="vp-pd-sheet">

        {/* Name + price */}
        <div className="vp-pd-name-row">
          {editing ? (
            <>
              <input className="vp-input vp-pd-name-input" value={draft.name}
                onChange={e => setDraft(d => ({ ...d, name: e.target.value }))} />
              <input className="vp-input vp-pd-price-input" type="number" value={draft.price}
                onChange={e => setDraft(d => ({ ...d, price: e.target.value }))} />
            </>
          ) : (
            <>
              <span className="vp-pd-name">{draft.name}</span>
              <span className="vp-pd-price">₹{parseInt(draft.price).toLocaleString('en-IN')}</span>
            </>
          )}
        </div>

        <div className="vp-pd-divider" />

        {/* Meta fields */}
        <div className="vp-pd-meta">
          {META.map(key => (
            <div className="vp-pd-meta-row" key={key}>
              <span className="vp-pd-meta-label">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
              {editing ? (
                <input className="vp-input vp-pd-meta-input" value={draft[key] || ''}
                  onChange={e => setDraft(d => ({ ...d, [key]: e.target.value }))} />
              ) : (
                <span className="vp-pd-meta-value">{draft[key] || '—'}</span>
              )}
            </div>
          ))}

          {/* In stock toggle - HIDE in read-only mode */}
          {!readOnly && (
            <>
              <div className="vp-pd-divider" />
              <div className="vp-pd-meta-row">
                <span className="vp-pd-meta-label">In stock</span>
                <div
                  className="vp-stock-wrap"
                  onClick={() => setDraft(d => ({ ...d, stock: !d.stock }))}
                >
                  <button
                    className={`vp-stock-toggle ${draft.stock ? 'vp-stock-toggle--on' : 'vp-stock-toggle--off'}`}
                  >
                    <span className="vp-toggle-knob" />
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Photo upload in edit mode */}
          {editing && !readOnly && (
            <div className="vp-pd-meta-row">
              <span className="vp-pd-meta-label">Photo</span>
              <div className="vp-photo-upload-sm" onClick={() => document.getElementById('vp-pd-photo-input').click()}>
                {draft.photo
                  ? <img src={draft.photo} alt="preview" className="vp-photo-preview-sm" />
                  : <span className="vp-photo-placeholder">📷 Upload</span>
                }
              </div>
              <input id="vp-pd-photo-input" type="file" accept="image/*" style={{ display: 'none' }}
                onChange={e => {
                  const file = e.target.files[0];
                  if (file) setDraft(d => ({ ...d, photo: URL.createObjectURL(file) }));
                }}
              />
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="vp-pd-cta">
          {editing ? (
            <>
              <button className="vp-btn-cancel" onClick={handleCancel}>Cancel</button>
              <button className="vp-btn-save" onClick={handleSave}>Save</button>
            </>
          ) : readOnly ? (
            // In read-only mode
            shopPhone ? (
              // Has phone number - show WhatsApp button
              <button
                className="vp-whatsapp-btn"
                onClick={() => {
                  const msg = encodeURIComponent(
                    `Hi! I'm interested in ${draft.name} (₹${draft.price}) from ${product.shopName || 'this shop'}.`
                  );
                  window.open(`https://wa.me/${shopPhone.replace(/\D/g, '')}?text=${msg}`, '_blank');
                }}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: '#25D366',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                💬 Message Shop on WhatsApp
              </button>
            ) : (
              // No phone number - show message
              <div style={{
                padding: '12px',
                background: '#f5f0eb',
                borderRadius: '8px',
                color: '#8D6E63',
                textAlign: 'center',
                fontSize: '14px',
                width: '100%'
              }}>
                📞 Shop hasn't added a contact number yet
              </div>
            )
          ) : (
            // Vendor mode - edit/delete
            <>
              <button className="vp-edit-profile-btn" onClick={() => setEditing(true)}>Edit Details</button>
              <button className="vp-btn-delete" onClick={() => {
                setProducts(prev => prev.filter(p => p.id !== draft.id));
                vpBack();
              }}>Delete</button>
            </>
          )}
        </div>

      </div>

      {toast && <div className="vp-toast">{toast}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────
   PRODUCTS SCREEN
───────────────────────────────────────── */
function VendorProducts({ products, setProducts, vpNavigate, vpBack }) {
  const [search, setSearch]             = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct]     = useState({ name: '', price: '', emoji: '📦', size: '', material: '', colors: '', description: '', photo: null });
  const [toast, setToast]               = useState('');

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2500); }

  function toggleStock(id) {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, stock: !p.stock } : p));
  }

  function handleAddProduct() {
    if (!newProduct.name.trim() || !newProduct.price) return;
    const isDuplicate = products.some(p => p.name.trim().toLowerCase() === newProduct.name.trim().toLowerCase());
    if (isDuplicate) { showToast('⚠️ Product already exists!'); return; }
    setProducts(prev => [...prev, {
      id: Date.now(),
      name: newProduct.name.trim(),
      price: parseInt(newProduct.price),
      emoji: newProduct.emoji || '📦',
      stock: true,
      size: newProduct.size || '',
      material: newProduct.material || '',
      colors: newProduct.colors || '',
      description: newProduct.description || '',
      photo: newProduct.photo || null,
    }]);
    setNewProduct({ name: '', price: '', emoji: '📦', size: '', material: '', colors: '', description: '', photo: null });
    setShowAddModal(false);
    showToast('🛍️ Product added!');
  }

  const filtered = products
    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    .filter(p => activeFilter === 'all' ? true : activeFilter === 'active' ? p.stock : !p.stock);

  const FILTERS = ['all', 'active', 'inactive'];

  return (
    <div className="vp-screen">

      {/* Header */}
      <div className="vp-header">
        <span className="vp-back" onClick={vpBack}>←</span>
        {/*<span className="vp-wordmark">SigraFind</span>*/}
        <span style={{ width: 24 }} />
      </div>

      {/* Screen title */}
      <div className="vp-products-title">My Products</div>

      {/* Search */}
      <div className="vp-search-wrap">
        <span className="vp-search-icon">🔍</span>
        <input
          className="vp-search-input"
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Filter pills */}
      <div className="vp-filter-pills">
        {FILTERS.map(f => (
          <button
            key={f}
            className={`vp-filter-pill ${activeFilter === f ? 'vp-filter-pill--active' : ''}`}
            onClick={() => setActiveFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Product list */}
      <div className="vp-products-body">
        <button className="vp-add-btn" onClick={() => setShowAddModal(true)}>＋ Add Product</button>

        {filtered.length === 0 && <div className="vp-empty">No products found 📭</div>}

        {filtered.map(p => (
          <div key={p.id} className="vp-product-row" onClick={() => vpNavigate('productDetail', { product: p })}>
            <div className="vp-product-thumb">
              {p.photo
                ? <img src={p.photo} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10 }} />
                : p.emoji
              }
            </div>
            <div className="vp-product-info">
              <div className="vp-product-name">{p.name}</div>
              <div className="vp-product-price">₹{p.price.toLocaleString('en-IN')}</div>
            </div>
            <div className="vp-stock-wrap" onClick={e => { e.stopPropagation(); toggleStock(p.id); }}>
              <div className={`vp-stock-label ${p.stock ? 'vp-stock--in' : 'vp-stock--out'}`}>
                {p.stock ? 'In stock' : 'Out'}
              </div>
              <button className={`vp-stock-toggle ${p.stock ? 'vp-stock-toggle--on' : 'vp-stock-toggle--off'}`}>
                <span className="vp-toggle-knob" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="vp-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="vp-modal" onClick={e => e.stopPropagation()}>
            <div className="vp-modal-title">Add New Product</div>

            {/* Photo upload */}
            <div className="vp-photo-upload" onClick={() => document.getElementById('vp-photo-input').click()}>
              {newProduct.photo
                ? <img src={newProduct.photo} alt="preview" className="vp-photo-preview" />
                : <span className="vp-photo-placeholder">📷 Tap to add photo</span>
              }
            </div>
            <input id="vp-photo-input" type="file" accept="image/*" style={{ display: 'none' }}
              onChange={e => {
                const file = e.target.files[0];
                if (file) setNewProduct(p => ({ ...p, photo: URL.createObjectURL(file) }));
              }}
            />

            <input className="vp-input" placeholder="Product name" value={newProduct.name}
              onChange={e => setNewProduct(p => ({ ...p, name: e.target.value }))} />
            <input className="vp-input" placeholder="Price (₹)" type="number" value={newProduct.price}
              onChange={e => setNewProduct(p => ({ ...p, price: e.target.value }))} />
            <input className="vp-input" placeholder="Emoji (e.g. 🧣)" value={newProduct.emoji}
              onChange={e => setNewProduct(p => ({ ...p, emoji: e.target.value }))} />
            <input className="vp-input" placeholder="Size" value={newProduct.size}
              onChange={e => setNewProduct(p => ({ ...p, size: e.target.value }))} />
            <input className="vp-input" placeholder="Material" value={newProduct.material}
              onChange={e => setNewProduct(p => ({ ...p, material: e.target.value }))} />
            <input className="vp-input" placeholder="Colors" value={newProduct.colors}
              onChange={e => setNewProduct(p => ({ ...p, colors: e.target.value }))} />
            <input className="vp-input" placeholder="Description" value={newProduct.description}
              onChange={e => setNewProduct(p => ({ ...p, description: e.target.value }))} />

            <div className="vp-modal-actions">
              <button className="vp-btn-cancel" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="vp-btn-save" onClick={handleAddProduct}>Save</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="vp-toast">{toast}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────
   HOME SCREEN
───────────────────────────────────────── */
function VendorHome({ 
  shop, 
  shops, 
  updateShop,  
  isNewShop,
  isEditing,
  setIsEditing,
  readOnly,
  navigate,
  goBack,
  deleteShop,
  cart = [],
  products, 
  isOpen, 
  toggleOpen, 
  vpNavigate, 
  shopPhoto, 
  setShopPhoto,
  editShopName,
  setEditShopName,
  editShopArea,
  setEditShopArea,
  editShopLocality,
  setEditShopLocality,
  editShopPhone,
  setEditShopPhone,
  editShopHours,
  setEditShopHours,
  editShopSlogan,
  setEditShopSlogan,
  editShopEmoji,
  setEditShopEmoji,
  editShopPhoto,
  setEditShopPhoto,
  editShopPosition,
  setEditShopPosition,
  editIsOpen,
  setEditIsOpen,
  editOpenTime,
  setEditOpenTime,
  editCloseTime,
  setEditCloseTime,
  showLocationModal,
  setShowLocationModal,
  onComplete,
  handleSaveEdit,
  handleCancelEdit,
  formatTimeForDisplay,
  formatTimeForStorage,
}) {

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const [searchQuery, setSearchQuery] = useState('');
  // const [readOnlySearchQuery, setReadOnlySearchQuery] = useState('');

  // Helper to determine if we're in edit mode
  const inEditMode = isNewShop || isEditing;

  console.log('deleteShop in VendorHome:', deleteShop);
  console.log('VendorHome props:', { isNewShop, readOnly, vendorShopId: shop?.id });

  return (
    <div className="vp-screen">

      {/* Header */}
      <div className="vp-header">
        <div className="vp-header-left">
          <span className="vp-back" onClick={goBack}>←</span>
          <span
            className="vp-home-icon"
            onClick={() => navigate('findme')}
            title="Go to Map"
          >
            🏠
          </span>
        </div>

        {!readOnly && !isNewShop && (
          <span className="vp-wordmark">SigraFind</span>
        )}

        {isNewShop && (
          <span className="vp-wordmark">Shop Creation</span>
        )}

        <div className="vp-header-right">
          {readOnly && (
            <>
              <button className="ls-profile-btn" onClick={() => navigate('profile')}>
                👤
              </button>
              {/*<button className="vp-categories-btn" onClick={() => navigate('categories')}>⊞</button>*/}
              <button className="vp-cart-btn" onClick={() => navigate('cart')}>
                🛒 <span className="vp-cart-badge">{cartCount}</span>
              </button>
            </>
          )}

          {!readOnly && !isNewShop && !isEditing && (
            <button
              className="vp-edit-btn"
              onClick={() => setIsEditing(true)}
              aria-label="Edit shop details"
            >
              ✏️
            </button>
          )}

          {!readOnly && (
            <button className="vp-products-icon-btn" onClick={() => vpNavigate('products')}>🛍️</button>
          )}
        </div>
      </div>

      {!readOnly && isEditing && (
        <div className="vp-edit-banner">
          🔧 Editing Mode — Make your changes and click Save below
        </div>
      )}

      {/* ── Search Bar (read-only mode) ── */}
      {readOnly && (
        <form
          className="vp-search-wrap"
          style={{ margin: '12px 16px 0' }}
          onSubmit={(e) => {
            e.preventDefault();
            // Search functionality already handled by the input's onChange
          }}
        >
          <span className="vp-search-icon">🔍</span>
          <input
            className="vp-search-input"
            placeholder={`Search product or locality...`}
            value={searchQuery || ''}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="submit"
              className="vp-search-go"
              style={{
                background: '#B5294A',
                color: '#fff',
                border: 'none',
                borderRadius: '50%',
                width: '28px',
                height: '28px',
                fontSize: '14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              →
            </button>
          )}
        </form>
      )}

      {/* Shop identity block */}
      <div className="vp-identity">

        {/* Banner photo */}
        <div
          className="vp-identity-banner"
          onClick={() => {
            if (!readOnly) {
              document.getElementById('vp-banner-input').click();
            }
          }}
          style={{ cursor: readOnly ? 'default' : 'pointer' }}
        >
          {inEditMode ? (
            editShopPhoto ? (
              <img src={editShopPhoto} alt="shop" className="vp-banner-img" />
            ) : (
              <div className="vp-banner-placeholder">📷 Add shop photo</div>
            )
          ) : (
            shopPhoto ? (
              <img src={shopPhoto} alt="shop" className="vp-banner-img" />
            ) : (
              <div className="vp-banner-placeholder">📷 Add shop photo</div>
            )
          )}
          {!readOnly && <div className="vp-banner-edit-btn">✏️</div>}
        </div>
        <input id="vp-banner-input" type="file" accept="image/*" style={{ display: 'none' }}
          onChange={e => {
            const file = e.target.files[0];
            if (file) {
              const photoUrl = URL.createObjectURL(file);
              if (inEditMode) {
                setEditShopPhoto(photoUrl);
              } else {
                setShopPhoto(photoUrl);
              }
            }
          }}
        />

        {/* Info below banner */}
        <div className="vp-identity-info-block">
          <div className="vp-identity-name-row">
            <div className="vp-identity-name">
              {inEditMode ? (
                <input
                  className="vp-input"
                  placeholder="Shop Name"
                  value={editShopName}
                  onChange={(e) => setEditShopName(e.target.value)}
                  style={{ width: '100%', fontSize: '20px', fontWeight: 'bold' }}
                />
              ) : (
                shop?.name
              )}
            </div>

            {/* Open/Closed toggle - next to shop name */}
            <button
              className={`vp-open-toggle ${inEditMode ? editIsOpen ? 'vp-open-toggle--open' : 'vp-open-toggle--closed' : isOpen ? 'vp-open-toggle--open' : 'vp-open-toggle--closed'}`}
              onClick={inEditMode ? () => setEditIsOpen(!editIsOpen) : toggleOpen}
              disabled={readOnly}
              style={{
                opacity: readOnly ? 0.7 : 1,
                cursor: readOnly ? 'default' : 'pointer',
                flexShrink: 0,
                padding: '4px 12px',
                fontSize: '12px',
                border: 'none',
                borderRadius: '20px',
                fontWeight: '700',
                fontFamily: 'DM Sans, sans-serif',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                whiteSpace: 'nowrap',
                background: inEditMode ? (editIsOpen ? '#D4EDDD' : '#FCE8E8') : (isOpen ? '#D4EDDD' : '#FCE8E8'),
                color: inEditMode ? (editIsOpen ? '#1A7A5E' : '#A32D2D') : (isOpen ? '#1A7A5E' : '#A32D2D')
              }}
            >
              <span className="vp-open-dot" />
              {inEditMode ? (editIsOpen ? 'Open' : 'Closed') : (isOpen ? 'Open' : 'Closed')}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="vp-identity-area">
              {inEditMode ? (
                <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
                  {/* Area - Text input with auto-detection */}
                  <input
                    className="vp-input"
                    placeholder="Area (e.g. Chickpet)"
                    value={editShopArea}
                    onChange={(e) => {
                      const value = e.target.value;
                      setEditShopArea(value);

                      // Check if entered value matches a locality
                      const matched = LOCALITIES.some(l =>
                        l.area.toLowerCase() === value.toLowerCase()
                      );

                      // Show warning if not in list
                      if (value && !matched) {
                        // Silent warning - just show hint
                      }
                    }}
                    style={{ width: '100%' }}
                    list="locality-suggestions" // ← Add datalist for autocomplete
                  />

                  {/* Datalist for autocomplete suggestions */}
                  <datalist id="locality-suggestions">
                    {LOCALITIES.map(loc => (
                      <option key={loc.id} value={loc.area} />
                    ))}
                    <option value="Other (not listed)" />
                  </datalist>

                  {/* Locality (street address) - keep as text input */}
                  <input
                    className="vp-input"
                    placeholder="Locality (e.g. Main Road)"
                    value={editShopLocality}
                    onChange={(e) => setEditShopLocality(e.target.value)}
                  />

                  {/* Show hint if auto-detected */}
                  {editShopArea && (
                    <span style={{
                      fontSize: '12px',
                      color: LOCALITIES.some(l => l.area === editShopArea) ? '#4CAF50' : '#FF9800'
                    }}>
                      {LOCALITIES.some(l => l.area === editShopArea)
                        ? `✅ Valid area: ${editShopArea}`
                        : `⚠️ "${editShopArea}" isn't in our list yet. It will appear as "Other" on the map.`
                      }
                    </span>
                  )}
                </div>
              ) : (
                <>📍 {shop?.area}, {shop?.locality}</>
              )}
            </div>

            {inEditMode ? (
              <button
                className="vp-map-btn"
                onClick={() => setShowLocationModal(true)}
              >
                <span className="vp-map-icon">🗺️</span>
                <span className="vp-map-label">Map</span>
              </button>
            ) : (
              <a className="vp-header-icon-btn"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop?.name + ', ' + shop?.area + ', Bengaluru')}`}
                target="_blank"
                rel="noreferrer"
              >
                🗺️
              </a>
            )}
          </div>

          <div className="vp-identity-rating">⭐ {shop?.rating} ({shop?.reviews} reviews)</div>
          <div className="vp-identity-slogan">
            {inEditMode ? (
              <input
                className="vp-input"
                placeholder="Shop slogan (e.g. Best silk in town)"
                value={editShopSlogan}
                onChange={(e) => setEditShopSlogan(e.target.value)}
              />
            ) : (
              shop?.slogan
            )}
          </div>
        </div>

        {/* Time and Phone fields */}
        <div className="vp-identity-pills">
          {inEditMode ? (
            <>
              <div className="vp-time-row">
                <div className="vp-time-field">
                  <label className="vp-time-label">Opens</label>
                  <input
                    type="time"
                    className="vp-input vp-time-input"
                    value={editOpenTime}
                    onChange={(e) => setEditOpenTime(e.target.value)}
                  />
                </div>
                <div className="vp-time-field">
                  <label className="vp-time-label">Closes</label>
                  <input
                    type="time"
                    className="vp-input vp-time-input"
                    value={editCloseTime}
                    onChange={(e) => setEditCloseTime(e.target.value)}
                  />
                </div>
              </div>
              <input
                className="vp-input"
                type="tel"
                maxLength="10"
                placeholder="Phone"
                value={editShopPhone}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setEditShopPhone(value);
                }}
                style={{ flex: 1, minWidth: '120px' }}
              />
            </>
          ) : (
            <>
              <span className="vp-pill vp-pill--hours">🕐 {shop?.hours}</span>
              <span className="vp-pill vp-pill--phone">📞 {shop?.phone}</span>
            </>
          )}
        </div>

      </div>

      {/* Location Modal */}
      {showLocationModal && (
        <div className="location-modal-overlay" onClick={() => setShowLocationModal(false)}>
          <div className="location-modal-content" onClick={(e) => e.stopPropagation()}>
            <AddShopLocate
              onLocated={(data) => {
                setEditShopName(data.shopName || '');
                setEditShopArea(data.area || '');
                setEditShopLocality(data.locality || '');
                setEditShopPosition(data.position || null);
                setShowLocationModal(false);
              }}
              onBack={() => setShowLocationModal(false)}
              isModal={true}
            />
          </div>
        </div>
      )}

      {/* Featured Products - only show if there are products or not in edit mode */}
      {!isNewShop && products.length > 0 && (
        <>
          <div className="vp-section-label">Featured Products</div>
          <div className="vp-featured-grid">
            {products.map(p => (
              <div
                key={p.id}
                className="vp-feat-card"
                onClick={() => {
                  if (readOnly) {
                    // In readOnly mode, go to standalone ProductDetail with Add to Cart
                    navigate('productDetail', { productId: p.id, shopId: shop.id });
                  } else {
                    // Vendor mode - use internal product detail
                    vpNavigate('productDetail', { product: p });
                  }
                }}
              >
                <div className="vp-feat-emoji">{p.emoji}</div>
                <div className="vp-feat-name">{p.name}</div>
                <div className="vp-feat-price">₹{p.price.toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Show empty state message in edit mode */}
      {isNewShop && (
        <div className="vp-empty-featured">
          <span style={{ fontSize: '13px', color: '#7A5C2E' }}>
            Add products after creating your shop
          </span>
        </div>
      )}

      {/* Action Buttons */}
      {isNewShop && (
        <button
          className="vp-create-shop-btn"
          onClick={() => {
            // Basic validation
            if (!editShopName.trim()) {
              alert('Please enter a shop name');
              return;
            }
            if (!editShopArea.trim() || editShopArea === 'other') {
              alert('Please select a valid area from the dropdown');
              return;
            }
            if (editShopPhone.length !== 10) {
              alert('Please enter a valid 10-digit phone number');
              return;
            }

            // Add after phone validation, before time validation:
            // DUPLICATE CHECK
            const existingShop = shops.find(s =>
              s.name.toLowerCase() === editShopName.trim().toLowerCase() &&
              s.area === editShopArea
            );

            if (existingShop) {
              alert(`⚠️ "${existingShop.name}" already exists in ${existingShop.area}!`);
              return;
            }

            // Validate time: closing time must be after opening time
            if (editOpenTime && editCloseTime) {
              const openMinutes = parseInt(editOpenTime.split(':')[0]) * 60 + parseInt(editOpenTime.split(':')[1]);
              const closeMinutes = parseInt(editCloseTime.split(':')[0]) * 60 + parseInt(editCloseTime.split(':')[1]);
              if (closeMinutes <= openMinutes) {
                alert('Closing time must be after opening time');
                return;
              }
            }

            const newShop = {
              id: Date.now(),
              name: editShopName,
              area: editShopArea,
              locality: editShopLocality || 'N/A',
              slogan: editShopSlogan || 'Welcome to our shop!',
              hours: formatTimeForStorage(editOpenTime, editCloseTime),
              phone: editShopPhone,
              emoji: editShopEmoji || '🏪',
              position: editShopPosition || { lat: 12.9716, lng: 77.5946 },
              rating: 0,
              reviews: 0,
              open: true,
              products: [],
              photo: editShopPhoto || null,
            };

            if (onComplete) {
              onComplete(newShop);
            }
          }}
        >
          📝 Create Shop
        </button>
      )}

      {!readOnly && isEditing && (
        <div className="vp-edit-actions">
          <button className="vp-btn-cancel" onClick={handleCancelEdit}>
            Cancel
          </button>
          <button className="vp-btn-save" onClick={handleSaveEdit}>
            💾 Save Changes
          </button>
        </div>
      )}

      {/* Delete Shop Button - only for vendors, not in read-only mode, and not for new shops */}
      {!readOnly && !isNewShop && (
        <button
          className="vp-delete-shop-btn"
          onClick={() => {
            console.log('deleteShop function:', deleteShop);
            if (window.confirm(`Are you sure you want to delete "${shop?.name}"? This cannot be undone.`)) {
              deleteShop(shop.id);
              navigate('findme');
            }
          }}
          style={{
            width: '100%',
            padding: '14px',
            background: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: 'pointer',
            marginTop: '12px',
            transition: 'background 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.background = '#c82333'}
          onMouseLeave={(e) => e.target.style.background = '#dc3545'}
        >
          🗑️ Delete Shop
        </button>
      )}

    </div>
  );
}