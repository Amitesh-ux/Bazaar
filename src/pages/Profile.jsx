import React, { useState } from 'react';
import './Profile.css';

function Profile({ navigate, goBack, user, updateUser, shops, cart, logoutUser }) {
  // ── Edit states ──
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user.name || '');
  const [editEmail, setEditEmail] = useState(user.email || '');
  const [editPhone, setEditPhone] = useState(user.phone || '');
  const [editAddress, setEditAddress] = useState(user.address || '');
  const [countryCode, setCountryCode] = useState('+91');

  const handleToggleOwner = () => {
    updateUser({ isShopOwner: !user.isShopOwner });
  };

  const handleAddShop = () => {
    navigate('vendorShopView', { shopId: null, isNew: true });
  };

  const handleManageShop = () => {
    navigate('vendorShopView', { shopId: user.shopId });
  };

  const handleSaveProfile = () => {
    updateUser({
      name: editName,
      email: editEmail,
      phone: editPhone,
      address: editAddress
    });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditName(user.name || '');
    setEditEmail(user.email || '');
    setEditPhone(user.phone || '');
    setEditAddress(user.address || '');
    setIsEditing(false);
  };

  const handleLogout = () => {
    if (logoutUser) {
      logoutUser();
    }
  };

  const userShop = user.shopId ? shops.find(s => s.id === user.shopId) : null;
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="pr-root">
      {/* ── Header ── */}
      <div className="pr-header">
        <div className="pr-header-left">
          <span className="pr-back" onClick={goBack}>←</span>
          <button className="pr-home-btn" onClick={() => navigate('findme')}>🏠</button>
          <span className="pr-wordmark">Profile</span>
        </div>
        <div className="pr-header-right">
          <button className="pr-cart-btn" onClick={() => navigate('cart')}>
            🛒 <span className="pr-cart-badge">{cartCount}</span>
          </button>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="pr-content">
        {/* User Card */}
        <div className="pr-user-card">
          <div className="pr-avatar">👤</div>
          <div className="pr-user-info">
            {isEditing ? (
              <>
                <div className="pr-edit-fields">
                  <input
                    type="text"
                    placeholder="Name"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength="50"
                    className="pr-input"
                  />
                  
                  <input
                    type="email"
                    placeholder="Email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    maxLength="100"
                    className="pr-input"
                  />
                  
                  <div className="pr-phone-group">
                    <select 
                      className="pr-country-code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                    >
                      <option value="+91">🇮🇳 +91</option>
                      <option value="+1">🇺🇸 +1</option>
                      <option value="+44">🇬🇧 +44</option>
                      <option value="+61">🇦🇺 +61</option>
                      <option value="+81">🇯🇵 +81</option>
                      <option value="+86">🇨🇳 +86</option>
                      <option value="+971">🇦🇪 +971</option>
                    </select>
                    <input
                      type="tel"
                      placeholder="98765 43210"
                      value={editPhone}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/\D/g, '');
                        if (digitsOnly.length <= 10) {
                          setEditPhone(digitsOnly);
                        }
                      }}
                      maxLength="10"
                      className="pr-input"
                    />
                  </div>
                  
                  <input
                    type="text"
                    placeholder="Address"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    maxLength="200"
                    className="pr-input"
                  />
                </div>
                <div className="pr-edit-actions">
                  <button className="pr-btn-cancel" onClick={handleCancelEdit}>Cancel</button>
                  <button className="pr-btn-save" onClick={handleSaveProfile}>Save</button>
                </div>
              </>
            ) : (
              <>
                <div className="pr-name">{user.name || 'Your Name'}</div>
                <div className="pr-email">{user.email || 'your@email.com'}</div>
                <div className="pr-phone">📞 {user.phone}</div>
                <div className="pr-role">
                  {user.isShopOwner ? '🏪 Shop Owner' : '🛍 Shopper'}
                  <button className="pr-edit-btn" onClick={() => setIsEditing(true)}>✏️</button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Stats Row */}
        <div className="pr-stats-row">
          <div className="pr-stat-box">
            <span className="pr-stat-number">12</span>
            <span className="pr-stat-label">Orders</span>
          </div>
          <div className="pr-stat-box">
            <span className="pr-stat-number">5</span>
            <span className="pr-stat-label">Saved</span>
          </div>
          <div className="pr-stat-box">
            <span className="pr-stat-number">3</span>
            <span className="pr-stat-label">Reviews</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="pr-quick-links">
          <div className="pr-link-item">
            <span>📦</span>
            <span>My Orders</span>
            <span className="pr-link-arrow">›</span>
          </div>
          <div className="pr-link-item">
            <span>❤️</span>
            <span>Wishlist</span>
            <span className="pr-link-arrow">›</span>
          </div>
          <div className="pr-link-item">
            <span>📍</span>
            <span>Saved Addresses</span>
            <span className="pr-link-arrow">›</span>
          </div>
          {/* Logout */}
          <div className="pr-link-item pr-logout-item" onClick={handleLogout}>
            <span>🚪</span>
            <span>Log Out</span>
            <span className="pr-link-arrow">›</span>
          </div>
        </div>

        {/* Toggle Section */}
        <div className="pr-toggle-card">
          <div className="pr-toggle-row">
            <div className="pr-toggle-label">
              <span className="pr-toggle-icon">🔑</span>
              <span>Shop Owner Mode</span>
            </div>
            <label className="pr-toggle-switch">
              <input
                type="checkbox"
                checked={user.isShopOwner}
                onChange={handleToggleOwner}
              />
              <span className="pr-toggle-slider"></span>
            </label>
          </div>
          {user.isShopOwner && (
            <div className="pr-toggle-hint">
              {user.shopId ? 'Manage your shop below' : 'Add your shop to start selling'}
            </div>
          )}
        </div>

        {/* Shop Action Section */}
        {user.isShopOwner && (
          <div className="pr-shop-section">
            {user.shopId && userShop ? (
              <div className="pr-shop-card">
                <div className="pr-shop-card-top">
                  <div className="pr-shop-emoji">{userShop.emoji || '🏪'}</div>
                  <div className="pr-shop-info">
                    <div className="pr-shop-name">{userShop.name}</div>
                    <div className="pr-shop-meta">
                      <span>{userShop.category}</span>
                      <span className="pr-shop-dot">•</span>
                      <span>{userShop.area}</span>
                    </div>
                  </div>
                  <div className={`pr-shop-status ${userShop.open ? 'pr-status-open' : 'pr-status-closed'}`}>
                    {userShop.open ? 'Open' : 'Closed'}
                  </div>
                </div>
                <button className="pr-manage-btn" onClick={handleManageShop}>
                  🛠️ Manage Your Shop
                </button>
              </div>
            ) : (
              <button className="pr-add-btn" onClick={handleAddShop}>
                <span className="pr-add-icon">➕</span>
                Add Your Shop
              </button>
            )}
          </div>
        )}

        {/* Version - Clean footer */}
        <div className="pr-version-footer">
          <span className="pr-version">v1.0.0</span>
        </div>
      </div>
    </div>
  );
}

export default Profile;