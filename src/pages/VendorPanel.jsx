import React, { useState, useEffect } from 'react';
import './VendorPanel.css';

export default function VendorPanel({ shops, updateShopProducts, vpScreen, setVpScreen, vpParams, setVpParams, vendorShopId }) {
  const shop = shops.find(s => s.id === vendorShopId) || shops[0];
  const [isOpen, setIsOpen] = useState(shop.open);
  
  const [products, setProducts] = useState(shop.products);

  // Sync state when vendorShopId changes
  useEffect(() => {
    const currentShop = shops.find(s => s.id === vendorShopId) || shops[0];
    setIsOpen(currentShop.open);
    setProducts(currentShop.products);
  }, [vendorShopId, shops]);

  // wrap setter so it syncs up to App.js too
  function syncProducts(updater) {
    setProducts(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      updateShopProducts(shop.id, next);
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
    if (vpScreen === 'productDetail') setVpScreen('products');
    else setVpScreen('home');
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  function toggleOpen() {
    setIsOpen(p => !p);
    showToast(isOpen ? '🔴 Shop closed' : '🟢 Shop is now open!');
  }

  return (
    <div className="vp-root">
      {vpScreen === 'home' && (
        <VendorHome shop={shop} products={products} isOpen={isOpen} toggleOpen={toggleOpen} vpNavigate={vpNavigate} shopPhoto={shopPhoto} setShopPhoto={setShopPhoto} />
      )}
      {vpScreen === 'editProfile' && (
        <div className="vp-screen">
          <div className="vp-header">
            <span className="vp-back" onClick={vpBack}>←</span>
            <span className="vp-wordmark">BATTE</span>
            <span style={{ width: 24 }} />
          </div>
          <div className="vp-wip"><span>Edit Profile — coming next</span></div>
        </div>
      )}
      {vpScreen === 'products' && (
        <VendorProducts products={products} setProducts={syncProducts} vpNavigate={vpNavigate} vpBack={vpBack} />
      )}
      {vpScreen === 'productDetail' && (
        <VendorProductDetail product={vpParams.product} setProducts={syncProducts} vpBack={vpBack} />
      )}
      {toast && <div className="vp-toast">{toast}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────
   PRODUCT DETAIL SCREEN
───────────────────────────────────────── */
function VendorProductDetail({ product, setProducts, vpBack }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft]     = useState({ ...product });
  const [toast, setToast]     = useState('');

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
        <span className="vp-wordmark">BATTE</span>
        <span style={{ width: 24 }} />
      </div>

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

          {/* In stock toggle */}
          <div className="vp-pd-divider" />
          <div className="vp-pd-meta-row">
            <span className="vp-pd-meta-label">In stock</span>
            <div className="vp-stock-wrap" onClick={() => setDraft(d => ({ ...d, stock: !d.stock }))}>
              <button className={`vp-stock-toggle ${draft.stock ? 'vp-stock-toggle--on' : 'vp-stock-toggle--off'}`}>
                <span className="vp-toggle-knob" />
              </button>
            </div>
          </div>

          {/* Photo upload in edit mode */}
          {editing && (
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
              <button className="vp-btn-save"   onClick={handleSave}>Save</button>
            </>
          ) : (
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
        <span className="vp-wordmark">BATTE</span>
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
function VendorHome({ shop, products, isOpen, toggleOpen, vpNavigate, shopPhoto, setShopPhoto}) {
  return (
    <div className="vp-screen">

      {/* Header */}
      <div className="vp-header">
        <span className="vp-wordmark">BATTE</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            className={`vp-open-toggle ${isOpen ? 'vp-open-toggle--open' : 'vp-open-toggle--closed'}`}
            onClick={toggleOpen}
          >
            <span className="vp-open-dot" />
            {isOpen ? 'Open' : 'Closed'}
          </button>

          <button className="vp-products-icon-btn" onClick={() => vpNavigate('products')}>🛍️</button>
        </div>
      </div>

      {/* Shop identity block */}
      <div className="vp-identity">

        {/* Banner photo */}
        <div className="vp-identity-banner" onClick={() => document.getElementById('vp-banner-input').click()}>
          {shopPhoto
            ? <img src={shopPhoto} alt="shop" className="vp-banner-img" />
            : <div className="vp-banner-placeholder">📷 Add shop photo</div>
          }
          <div className="vp-banner-edit-btn">✏️</div>
        </div>
        <input id="vp-banner-input" type="file" accept="image/*" style={{ display: 'none' }}
          onChange={e => {
            const file = e.target.files[0];
            if (file) setShopPhoto(URL.createObjectURL(file));
          }}
        />

        {/* Info below banner */}
        <div className="vp-identity-info-block">
          <div className="vp-identity-name">{shop.name}</div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="vp-identity-area">📍 {shop.area}, {shop.locality}</div>

            <a className="vp-header-icon-btn"
              href={`https://www.google.com/maps/search/?api=1&query=${shop.position.lat},${shop.position.lng}`}
              target="_blank"
              rel="noreferrer"
            >
              🗺️
            </a>
          </div>

          <div className="vp-identity-rating">⭐ {shop.rating} ({shop.reviews} reviews)</div>
          <div className="vp-identity-slogan">{shop.slogan}</div>
        </div>

        <div className="vp-identity-pills">
          <span className="vp-pill vp-pill--hours">🕐 {shop.hours}</span>
          <span className="vp-pill vp-pill--phone">📞 {shop.phone}</span>
        </div>

      </div>

      {/* Featured Products */}
      <div className="vp-section-label">Featured Products</div>
      <div className="vp-featured-grid">
        {products.map(p => (
          <div
            key={p.id}
            className="vp-feat-card"
            onClick={() => vpNavigate('productDetail', { product: p })}
          >
            <div className="vp-feat-emoji">{p.emoji}</div>
            <div className="vp-feat-name">{p.name}</div>
            <div className="vp-feat-price">₹{p.price.toLocaleString('en-IN')}</div>
          </div>
        ))}
      </div>
    </div>
  );
}