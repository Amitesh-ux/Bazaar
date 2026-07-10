// CustomerShopView.jsx
import React from 'react';
import './CustomerShopView.css';

export default function CustomerShopView({ shop, onBack, navigate }) {
  if (!shop) return <div>Shop not found</div>;

  const isOpen = shop.open;
  const products = shop.products || [];
  
  function goToShopHome() {
    if (navigate) {
      navigate('vendorShopView', { shopId: shop.id });
    }
  }

  return (
    <div className="csv-root">
      {/* Header */}
      <div className="csv-header">
        <button
          className="csv-back"
          onClick={onBack}
          aria-label="Go back"
        >
          ←
        </button>
        <span className="csv-wordmark">SigraFind</span>
        <span style={{ width: 24 }} />
      </div>

      {/* Shop Photo/Banner */}
      <div className="csv-banner">
        {shop.photo ? (
          <img src={shop.photo} alt={shop.name} className="csv-banner-img" />
        ) : (
          <div className="csv-banner-placeholder">
            <span className="csv-banner-emoji">{shop.emoji || '🏪'}</span>
          </div>
        )}
      </div>

      {/* Shop Info */}
      <div className="csv-info">
              <div className="csv-name-row">
                  <h1
                      className="csv-shop-name"
                      onClick={goToShopHome}
                      style={{ cursor: 'pointer' }}
                      title="Click to view shop details"
                  >
                      {shop.name}
                  </h1>
                  <span className={`csv-open-status ${isOpen ? 'csv-open' : 'csv-closed'}`}>
                      {isOpen ? '🟢 Open' : '🔴 Closed'}
                  </span>
              </div>

        <div className="csv-location">
          📍 {shop.area}, {shop.locality}
        </div>

        <div className="csv-rating">
          ⭐ {shop.rating || 0} ({shop.reviews || 0} reviews)
        </div>

        <div className="csv-slogan">
          "{shop.slogan || 'Welcome to our shop!'}"
        </div>

        <div className="csv-details">
          <div className="csv-detail-item">
            <span className="csv-detail-icon">🕐</span>
            <span>{shop.hours || '10am - 8pm'}</span>
          </div>
          <div className="csv-detail-item">
            <span className="csv-detail-icon">📞</span>
            <span>{shop.phone || 'Not provided'}</span>
          </div>
        </div>
      </div>

      {/* Products Section */}
      {products.length > 0 && (
        <div className="csv-products">
          <h2 className="csv-products-title">🛍️ Products</h2>
          <div className="csv-products-grid">
            {products.map(product => (
              <div key={product.id} className="csv-product-card">
                <div className="csv-product-emoji">
                  {product.photo ? (
                    <img src={product.photo} alt={product.name} className="csv-product-img" />
                  ) : (
                    product.emoji || '📦'
                  )}
                </div>
                <div className="csv-product-info">
                  <div className="csv-product-name">{product.name}</div>
                  <div className="csv-product-price">₹{product.price?.toLocaleString('en-IN') || 0}</div>
                  {product.size && <div className="csv-product-meta">Size: {product.size}</div>}
                  {product.material && <div className="csv-product-meta">Material: {product.material}</div>}
                  {product.colors && <div className="csv-product-meta">Colors: {product.colors}</div>}
                  {product.description && <div className="csv-product-desc">{product.description}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {products.length === 0 && (
        <div className="csv-empty-products">
          <span>No products available yet</span>
        </div>
      )}
    </div>
  );
}