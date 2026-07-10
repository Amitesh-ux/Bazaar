import { useState } from 'react';
import './ProductDetail.css';

export default function ProductDetail({ navigate, goBack, cart, addToCart, params, shops = [], readOnly = false }) {
  const shop = shops.find(s => s.id === params.shopId) || null;
  const product = shop?.products.find(p => p.id === params.productId) || null;
  const [qty, setQty] = useState(1);

  if (!shop || !product) return null;

  const cartCount = cart?.reduce((s, i) => s + i.qty, 0) ?? 0;

  function handleAddToCart() {
    for (let i = 0; i < qty; i++) addToCart({ 
      ...product, 
      shopName: shop.name,
      shopPhone: shop.phone  // ← Store phone number with cart item
    });
    navigate('cart');
  }

  function handleGoogleMaps() {
    const q = encodeURIComponent(`${shop.name}, ${shop.area}, ${shop.locality}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, '_blank');
  }

  function handleWhatsApp() {
    const msg = encodeURIComponent(`Hi! I'm interested in ${product.name} (Rs ${product.price}) from ${shop.name}.`);
    window.open(`https://wa.me/${shop.phone.replace(/\D/g,'')}?text=${msg}`, '_blank');
  }

  return (
    <div className="pd-root">

      {/* ── Hero (top half) ── */}
      <div className="pd-hero">
        <span className="pd-hero-emoji">{product.emoji}</span>

        {/* Floating back */}
        <button className="pd-float-back" onClick={goBack}>←</button>

        {/* Floating Maps */}
        <button className="pd-float-maps" onClick={handleGoogleMaps}>
          ➤
        </button>
      </div>

      {/* ── Bottom sheet ── */}
      <div className="pd-sheet">

        {/* Name + price row */}
        <div className="pd-name-row">
          <span className="pd-product-name">{product.name}</span>
          <span className="pd-price">Rs {product.price.toLocaleString('en-IN')}</span>
        </div>

        {/* Shop + badge */}
        <div className="pd-shop-row">
          <span
            className="pd-shop-link"
            onClick={() => readOnly ? navigate('vendorShopView', { shopId: shop.id }) : goBack()}
          >
            🏪 {shop.name}
          </span>
          <span className={`pd-badge ${shop.open ? 'pd-badge-open' : 'pd-badge-closed'}`}>
            {shop.open ? 'Open' : 'Closed'}
          </span>
        </div>

        <div className="pd-divider" />

        {/* Meta fields */}
        <div className="pd-meta-scroll">
          {[['Size', product.size], ['Material', product.material], ['Colors', product.colors], ['Description', product.description]]
            .filter(([, val]) => val && val.toString().trim() !== '')
            .map(([label, val]) => (
              <div className="pd-meta-row" key={label}>
                <span className="pd-meta-label">{label}</span>
                <span className="pd-meta-value">{val}</span>
              </div>
            ))}

          {/* Qty */}
          {!readOnly && shop.open && product.stock !== false && (
            <>
              <div className="pd-divider" />
              <div className="pd-qty-row">
                <span className="pd-qty-label">Quantity</span>
                <div className="pd-qty-ctrl">
                  <button className="pd-qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                  <span className="pd-qty-val">{qty}</span>
                  <button className="pd-qty-btn" onClick={() => setQty(q => q + 1)}>+</button>
                </div>
              </div>
              <div className="pd-subtotal">
                Subtotal: <strong>Rs {(product.price * qty).toLocaleString('en-IN')}</strong>
              </div>
            </>
          )}
        </div>

        {/* CTAs */}
        <div className="pd-cta">
          {readOnly ? (
            // In read-only mode, just show product info with no actions
            <div className="pd-readonly-msg" style={{
              padding: '12px',
              background: '#f5f0eb',
              borderRadius: '8px',
              color: '#5D4037',
              textAlign: 'center',
              fontSize: '14px'
            }}>
              👀 Viewing product details
            </div>
          ) : shop.open ? (
            <>
              <button className="pd-btn-primary" onClick={handleWhatsApp}>
                WhatsApp to Buy
              </button>
              <button className="pd-btn-secondary" onClick={handleAddToCart}>
                Add to Cart
              </button>
            </>
          ) : (
            <div className="pd-closed-msg">This shop is currently closed</div>
          )}
        </div>

      </div>
    </div>
  );
}