import { useState, useEffect } from 'react';
import Loading from './pages/Loading';
import FindMe from './pages/FindMe';
import ProductShops from './pages/ProductShops';
import ProductDetail from './pages/ProductDetail';
import VendorPanel from './pages/VendorPanel';
import shopsData from './data/shops';
import CustomerShopView from './pages/CustomerShopView';
import Profile from './pages/Profile';
import SignUp from './pages/SignUp';
import Login from './pages/Login';
import CartScreen from './pages/CartScreen';
import LocalityShops from './pages/LocalityShops';

import './App.css';

function App() {
  const [stack, setStack] = useState([{ name: 'loading', params: {} }]);
  const current = stack[stack.length - 1];

  const [vpScreen, setVpScreen] = useState('home');
  const [vpParams, setVpParams] = useState({});

  function navigate(name, params = {}) {
    setStack(prev => [...prev, { name, params }]);
  }

  function goBack() {
    setStack(prev => prev.length > 1 ? prev.slice(0, -1) : prev);
  }

  function resetTo(name, params = {}) {
    setStack([{ name, params }]);
  }

  const [shops, setShops] = useState(shopsData);
  function updateShopProducts(shopId, newProducts) {
    setShops(prev =>
      prev.map(s => s.id === shopId ? { ...s, products: newProducts } : s)
    );
  }

  const [vendorShopId, setVendorShopId] = useState(null);

  function addShop(newShop) {
    const nextId = Math.max(...shops.map(s => s.id)) + 1;
    const shopWithId = { ...newShop, id: nextId };
    setShops(prev => [...prev, shopWithId]);
    return shopWithId;
  }

  const [userLocation, setUserLocation] = useState(null);
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
  }, []);

  // Load cart from localStorage
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('sigrafind_cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  function addToCart(product) {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      let newCart;
      if (existing) {
        newCart = prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      } else {
        newCart = [...prev, { ...product, qty: 1 }];
      }
      localStorage.setItem('sigrafind_cart', JSON.stringify(newCart));
      return newCart;
    });
  }

  function removeFromCart(productId) {
    setCart(prev => {
      const newCart = prev.filter(i => i.id !== productId);
      localStorage.setItem('sigrafind_cart', JSON.stringify(newCart));
      return newCart;
    });
  }

  function decrementFromCart(productId) {
    setCart(prev => {
      const newCart = prev
        .map(i => i.id === productId ? { ...i, qty: i.qty - 1 } : i)
        .filter(i => i.qty > 0);
      localStorage.setItem('sigrafind_cart', JSON.stringify(newCart));
      return newCart;
    });
  }

  function clearCart() {
    setCart([]);
    localStorage.removeItem('sigrafind_cart');
  }

  function updateShop(shopId, updatedData) {
    setShops(prevShops =>
      prevShops.map(shop =>
        shop.id === shopId ? { ...shop, ...updatedData } : shop
      )
    );
  }

  function deleteShop(shopId) {
    setShops(prevShops => prevShops.filter(shop => shop.id !== shopId));
    if (vendorShopId === shopId) {
      setVendorShopId(null);
    }
    // Also clear shopId from user if they owned this shop
    if (user.shopId === shopId) {
      updateUser({ isShopOwner: false, shopId: null });
    }
  }

  const [devRole, setDevRole] = useState('shopper');

  // ──────────────────────────────────────────────
  // 🆕 EXPANDED USER STATE
  // ──────────────────────────────────────────────
  const [user, setUser] = useState(() => {
    // Try loading from localStorage first
    try {
      const savedUser = localStorage.getItem('sigrafind_user');
      if (savedUser) {
        return JSON.parse(savedUser);
      }
    } catch {
      // Fall through to default
    }
    
    // Default - no user (will redirect to signup)
    return {
      id: null,
      name: '',
      email: '',
      phone: '',
      address: '',
      location: { lat: null, lng: null, locality: '' },
      isShopOwner: false,
      shopId: null,
      createdAt: null
    };
  });

  // ── Save user to localStorage whenever it changes ──
  useEffect(() => {
    if (user.id) {
      localStorage.setItem('sigrafind_user', JSON.stringify(user));
    }
  }, [user]);

  // ── NEW: Create user function ──
  function createUser(userData) {
    const newUser = {
      id: Date.now().toString(),
      name: userData.name || '',
      email: userData.email || '',
      phone: userData.phone || '',
      address: userData.address || '',
      password: userData.password || '',  // ← ADD THIS LINE
      location: userData.location || { lat: null, lng: null, locality: '' },
      isShopOwner: false,
      shopId: null,
      createdAt: new Date().toISOString()
    };
    setUser(newUser);
    localStorage.setItem('sigrafind_user', JSON.stringify(newUser));
    return newUser;
  }

  // ── UPDATE: Enhanced updateUser ──
  function updateUser(updates) {
    setUser(prev => {
      const updated = { ...prev, ...updates };
      localStorage.setItem('sigrafind_user', JSON.stringify(updated));
      return updated;
    });
  }

  // ── NEW: Check if user is logged in ──
  function isUserLoggedIn() {
    return user.id !== null && user.id !== undefined;
  }

  // ── NEW: Logout function ──
  function logoutUser() {
    localStorage.removeItem('sigrafind_user');
    setUser({
      id: null,
      name: '',
      email: '',
      phone: '',
      address: '',
      location: { lat: null, lng: null, locality: '' },
      isShopOwner: false,
      shopId: null,
      createdAt: null
    });
    resetTo('login');
  }

  const navProps = { 
    navigate, 
    goBack, 
    resetTo, 
    cart, 
    addToCart, 
    removeFromCart, 
    decrementFromCart, 
    clearCart, 
    shops, 
    userLocation, 
    addShop, 
    setVendorShopId, 
    deleteShop, 
    user, 
    updateUser,
    createUser,      // NEW
    isUserLoggedIn,  // NEW
    logoutUser       // NEW
  };

  const renderScreen = () => {
    const { name, params } = current;

    switch (name) {
      case 'loading': return <Loading {...navProps} />;
      case 'signup':  return <SignUp {...navProps} />;
      case 'login': return <Login {...navProps} />;
      case 'findme': return <FindMe {...navProps} />;
      case 'productShops': return <ProductShops {...navProps} params={params} />;
      case 'productDetail': return <ProductDetail {...navProps} params={params} />;
      case 'cart': return <CartScreen {...navProps} />;
      case 'localityShops': return <LocalityShops {...navProps} params={params} />;
      case 'profile': return <Profile {...navProps} />;
      
      case 'customerShopView':
        const shop = shops.find(s => s.id === params.shopId);
        const locality = shop?.area || '';
        return (
          <CustomerShopView
            shop={shop}
            onBack={() => navigate('localityShops', { locality })}
            navigate={navigate}
          />
        );

      case 'vendorShopView':
        if (params.isNew) {
          return (
            <VendorPanel
              isNewShop={true}
              onComplete={(newShop) => {
                const created = addShop(newShop);
                setVendorShopId(created.id);
                updateUser({
                  isShopOwner: true,
                  shopId: created.id
                });
                setVpScreen('home');
                setVpParams({});
                resetTo('profile');
              }}
              shops={shops}
              updateShopProducts={updateShopProducts}
              updateShop={updateShop}
              vpScreen={vpScreen}
              setVpScreen={setVpScreen}
              vpParams={vpParams}
              setVpParams={setVpParams}
              vendorShopId={null}
              deleteShop={deleteShop}
              navigate={navigate}
              goBack={goBack}
            />
          );
        }

        const vendorShop = shops.find(s => s.id === params.shopId);
        if (!vendorShop) {
          goBack();
          return null;
        }

        if (vpScreen !== 'home') {
          setVpScreen('home');
          setVpParams({});
        }

        return (
          <VendorPanel
            isNewShop={false}
            shops={shops}
            vendorShopId={vendorShop.id}
            updateShopProducts={updateShopProducts}
            updateShop={updateShop}
            vpScreen={vpScreen}
            setVpScreen={setVpScreen}
            vpParams={vpParams}
            setVpParams={setVpParams}
            readOnly={user.shopId !== params.shopId}
            navigate={navigate}
            goBack={goBack}
            deleteShop={deleteShop}
            cart={cart}
            user={user}
          />
        );

      default: return <Loading {...navProps} />;
    }
  };

  // ── NEW: Check if user is logged in, if not redirect to signup ──
  useEffect(() => {
    if (current.name !== 'loading' && current.name !== 'signup' && current.name !== 'login') {
      if (!isUserLoggedIn()) {
        resetTo('login');
      }
    }
  }, [current.name, isUserLoggedIn]);

  return (
    <div className="app-shell">
      <div className="phone-frame">
        {renderScreen()}
      </div>
    </div>
  );
}

export default App;