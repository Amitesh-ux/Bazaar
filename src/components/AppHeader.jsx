import React from 'react';
import { useHistory } from 'react-router-dom';
import './AppHeader.css';

const AppHeader = ({ 
  showBack = true,
  showHome = true,
  showCart = true,
  onBack,
  cartCount = 0,
}) => {
  const history = useHistory();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      history.goBack();
    }
  };

  const handleHome = () => {
    history.push('/');
  };

  const handleCart = () => {
    history.push('/cart');
  };

  return (
    <header className="app-header">
      <div className="header-left">
        {showBack && (
          <span className="back-btn" onClick={handleBack}>←</span>
        )}
        {showHome && (
          <span className="home-btn" onClick={handleHome}>🏠</span>
        )}
      </div>
      <span className="header-spacer" />
      <div className="header-right">
        {showCart && (
          <button className="cart-btn" onClick={handleCart}>
            🛒 {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        )}
      </div>
    </header>
  );
};

export default AppHeader;