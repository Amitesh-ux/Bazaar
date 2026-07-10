import { useState } from 'react';
import './CartScreen.css';

export default function CartScreen({ navigate, goBack, cart, addToCart, removeFromCart, decrementFromCart, clearCart, shops = [] }) {

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const itemCount = cart.reduce((s, i) => s + i.qty, 0);
  const [showShopSelector, setShowShopSelector] = useState(false);

  const byShop = cart.reduce((acc, item) => {
    const key = item.shopName || 'Unknown Shop';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  // Prepare shop data for modal
  const shopData = Object.entries(byShop).map(([shopName, items]) => {
    const shop = shops.find(s => s.name === shopName);
    const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const itemCount = items.reduce((sum, item) => sum + item.qty, 0);
    return {
      shopName,
      items,
      total,
      itemCount,
      phone: shop?.phone || null,
      shopId: shop?.id || null
    };
  });

  function handleWhatsAppOrder() {
    // Group items by shop
    const shopsInCart = cart.reduce((acc, item) => {
      const shopName = item.shopName || 'Unknown Shop';
      if (!acc[shopName]) acc[shopName] = [];
      acc[shopName].push(item);
      return acc;
    }, {});
  
    const shopNames = Object.keys(shopsInCart);
    
    if (shopNames.length === 0) return;
    
    // If multiple shops, show the shop selector modal
    if (shopNames.length > 1) {
      setShowShopSelector(true);
      return;
    }
    
    // Single shop - proceed with WhatsApp directly
    sendWhatsAppForShop(shopNames[0], shopsInCart[shopNames[0]]);
  }

  function sendWhatsAppForShop(shopName, items) {
    const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shop = shops.find(s => s.name === shopName);
    const phone = shop?.phone || items[0]?.shopPhone || null;
    
    // Build message
    let message = `Hi! I'd like to place an order from ${shopName}:\n\n`;
    message += `🛒 Order Summary:\n`;
    items.forEach(item => {
      message += `- ${item.name} × ${item.qty} = ₹${(item.price * item.qty).toLocaleString('en-IN')}\n`;
    });
    message += `\nTotal: ₹${total.toLocaleString('en-IN')}`;
    message += `\n\nMy location: [Your Area/Locality]`;
    message += `\nPlease confirm availability and delivery options. Thanks!`;
    
    // Check if phone exists
    if (!phone) {
      alert(`⚠️ ${shopName} hasn't added a contact number yet.`);
      return;
    }
    
    const encodedMsg = encodeURIComponent(message);
    window.open(`https://wa.me/${phone.replace(/\D/g, '')}?text=${encodedMsg}`, '_blank');
    
    // Close modal if open
    setShowShopSelector(false);
  }

  function handleCloseModal() {
    setShowShopSelector(false);
  }

  return (
    <div className="cs-root">

      <div className="cs-header">
        <div className="cs-header-left">
          <span className="cs-back" onClick={goBack}>←</span>
          <span
            className="cs-home-icon"
            onClick={() => navigate('findme')}
            title="Go to Map"
          >
            🏠
          </span>
        </div>
        <span className="cs-wordmark">SigraFind</span>
        <span style={{ width: 50 }} />  {/* Increased spacer to balance */}
      </div>

      <div className="cs-toolbar">
        <span className="cs-title">Your Cart</span>
        {cart.length > 0 && (
          <button className="cs-clear" onClick={clearCart}>Clear</button>
        )}
      </div>

      {cart.length === 0 && (
        <div className="cs-empty">
          <div className="cs-empty-icon">🛒</div>
          <div className="cs-empty-text">Your cart is empty</div>
          <button className="cs-btn-primary" onClick={() => navigate('findme')}>Browse Shops</button>
        </div>
      )}

      {cart.length > 0 && (
        <div className="cs-content">
          {Object.entries(byShop).map(([shopName, items]) => (
            <div key={shopName} className="cs-shop-group">

              <div
                className="cs-shop-label"
                onClick={() => {
                  const shop = shops.find(s => s.name === shopName);
                  if (shop) {
                    // Go back to the previous screen first (LocalityShops or ShopInventory)
                    // Then navigate to the shop view
                    goBack();
                    setTimeout(() => {
                      navigate('vendorShopView', { shopId: shop.id });
                    }, 50);
                  }
                }}
                style={{ cursor: 'pointer' }}
              >
                🏪 {shopName}
              </div>

              {items.map(item => (
                <div key={item.id} className="cs-item">
                  <div className="cs-item-emoji">{item.emoji}</div>
                  <div className="cs-item-info">
                    <div className="cs-item-name">{item.name}</div>
                    <div className="cs-item-price">₹{item.price.toLocaleString('en-IN')} each</div>
                  </div>
                  <div className="cs-qty-ctrl">
                    <button className="cs-qty-btn" onClick={() => decrementFromCart(item.id)}>−</button>
                    <span className="cs-qty-val">{item.qty}</span>
                    <button className="cs-qty-btn" onClick={() => addToCart({ ...item })}>+</button>
                  </div>
                  <div className="cs-item-subtotal">₹{(item.price * item.qty).toLocaleString('en-IN')}</div>
                </div>
              ))}
            </div>
          ))}

          <div className="cs-summary">
            <div className="cs-summary-row">
              <span>Items ({itemCount})</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>
            <div className="cs-summary-row">
              <span>Delivery</span>
              <span className="cs-free">FREE</span>
            </div>
            <div className="cs-divider" />
            <div className="cs-summary-row cs-summary-total">
              <span>Total</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      )}

      {cart.length > 0 && (
        <div className="cs-cta">
          <button className="cs-btn-primary" onClick={handleWhatsAppOrder}>
            📱 Message Shop on WhatsApp
          </button>
        </div>
      )}

      {/* ── Shop Selector Modal ── */}
      {showShopSelector && (
        <div className="cs-modal-overlay" onClick={handleCloseModal}>
          <div className="cs-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cs-modal-header">
              <span className="cs-modal-title">Select a Shop</span>
              {/* Removed X button */}
            </div>
            <div className="cs-modal-body">
              {shopData.map((shop, index) => (
                <div
                  key={index}
                  className={`cs-shop-option ${!shop.phone ? 'cs-shop-option--no-phone' : ''}`}
                  onClick={() => {
                    if (shop.phone) {
                      sendWhatsAppForShop(shop.shopName, shop.items);
                    }
                  }}
                  style={{
                    cursor: shop.phone ? 'pointer' : 'default',
                    opacity: shop.phone ? 1 : 0.6
                  }}
                >
                  <div className="cs-shop-option-left">
                    <span className="cs-shop-option-emoji">🏪</span>
                    <div className="cs-shop-option-info">
                      <div className="cs-shop-option-name">{shop.shopName}</div>
                      <div className="cs-shop-option-details">
                        📦 {shop.itemCount} item{shop.itemCount > 1 ? 's' : ''} · ₹{shop.total.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                  <div className="cs-shop-option-right">
                    {shop.phone ? (
                      <span className="cs-shop-option-action">→</span>
                    ) : (
                      <span className="cs-shop-option-no-phone">📞 No number</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="cs-modal-footer">
              <button className="cs-modal-cancel" onClick={handleCloseModal}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}