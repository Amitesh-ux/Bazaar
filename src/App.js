import { useState, useEffect } from 'react';
import Loading from './pages/Loading';
import FindMe from './pages/FindMe';
import ProductShops from './pages/ProductShops';
import ShopInventory from './pages/ShopInventory';
import ProductDetail from './pages/ProductDetail';
import VendorPanel from './pages/VendorPanel';
import shopsData from './data/shops';
import CustomerShopView from './pages/CustomerShopView';

// import Categories from './pages/Categories';
import CartScreen from './pages/CartScreen';
// import Orders from './pages/Orders';
import AddShop from './pages/AddShop';

// ── Parked screens (not in current flow) ──
// import Home from './pages/Home';
// import MapView from './pages/MapView';
// import ShopDetail from './pages/ShopDetail';
// import Cities from './pages/Cities';
// import Specifics from './pages/Specifics';
// import Localities from './pages/Localities';
import LocalityShops from './pages/LocalityShops';
// import Products from './pages/Products';
// import Item from './pages/Item';
// import AdminDash from './pages/AdminDash';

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

  // ── Which shop VendorPanel is currently editing ──
  // Defaults to shops[0] to preserve existing behavior.
  // AddShop will call setVendorShopId(newShop.id) after creating a shop.
  const [vendorShopId, setVendorShopId] = useState(null);

  // ── Add a new shop (from AddShop onboarding flow) ──
  function addShop(newShop) {
    const nextId = Math.max(...shops.map(s => s.id)) + 1;
    const shopWithId = { ...newShop, id: nextId };
    setShops(prev => [...prev, shopWithId]);
    return shopWithId;
  }

  // ── User location (lifted so it survives role switches) ──
  const [userLocation, setUserLocation] = useState(null);
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
  }, []);

  // Load cart from localStorage on initial render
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
      // Save to localStorage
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

  // Add this function - it updates an existing shop in the shops array
  function updateShop(shopId, updatedData) {
    setShops(prevShops =>
      prevShops.map(shop =>
        shop.id === shopId ? { ...shop, ...updatedData } : shop
      )
    );
  }

  // Delete a shop
  function deleteShop(shopId) {
    setShops(prevShops => prevShops.filter(shop => shop.id !== shopId));

    // If the deleted shop was the vendor's shop, reset vendorShopId
    if (vendorShopId === shopId) {
      setVendorShopId(null);
    }
  }

  const [devRole, setDevRole] = useState('shopper');
  const navProps = { navigate, goBack, resetTo, cart, addToCart, removeFromCart, decrementFromCart, clearCart, shops, userLocation, addShop, setVendorShopId, setDevRole, deleteShop };

  const renderScreen = () => {
    if (devRole === 'vendor') {

      // If user has no shop, show VendorPanel in edit mode
      if (!vendorShopId) {
        return (
          <VendorPanel
            isNewShop={true}
            onComplete={(newShop) => {
              const created = addShop(newShop);
              setVendorShopId(created.id);
              // Reset VP screen to home after shop creation
              setVpScreen('home');
              setVpParams({});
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
          />
        );
      }

      // User has a shop → read-only mode
      return (
        <VendorPanel
          isNewShop={false}
          shops={shops}
          vendorShopId={vendorShopId}
          updateShopProducts={updateShopProducts}
          updateShop={updateShop}
          vpScreen={vpScreen}
          setVpScreen={setVpScreen}
          vpParams={vpParams}
          setVpParams={setVpParams}
          deleteShop={deleteShop}
          navigate={navigate}
          goBack={goBack}
        />
      );
    }

    const { name, params } = current;
    // const navProps = { navigate, goBack, resetTo, cart, addToCart, removeFromCart, decrementFromCart, clearCart, shops, userLocation, addShop, setVendorShopId, setDevRole };

    switch (name) {
      case 'loading': return <Loading       {...navProps} />;
      case 'findme': return <FindMe        {...navProps} />;
      case 'productShops': return <ProductShops  {...navProps} params={params} />;
      case 'shopInventory': return <ShopInventory {...navProps} params={params} />;
      case 'productDetail': return <ProductDetail {...navProps} params={params} />;
      // case 'categories':    return <Categories    {...navProps} />;
      case 'cart':          return <CartScreen    {...navProps} />;
      // case 'orders':        return <Orders        {...navProps} />;
      // case 'addShop':       return <AddShop       {...navProps} />;
      // ── Parked cases ──
      // case 'home':          return <Home          {...navProps} />;
      // case 'map':           return <MapView       {...navProps} />;
      // case 'shopDetail':    return <ShopDetail    {...navProps} params={params} />;
      // case 'cities':        return <Cities        {...navProps} />;
      // case 'specifics':     return <Specifics     {...navProps} params={params} />;
      // case 'localities':    return <Localities    {...navProps} params={params} />;
      case 'localityShops': return <LocalityShops {...navProps} params={params} />;
      
      case 'customerShopView':
        // Find the shop by ID from params
        const shop = shops.find(s => s.id === params.shopId);
        // Get the locality from the shop for navigation
        const locality = shop?.area || '';
        return (
          <CustomerShopView
            shop={shop}
            onBack={() => navigate('localityShops', { locality })}
            navigate={navigate}
          />
        );

      // case 'item':          return <Item          {...navProps} params={params} />;

      case 'vendorShopView':
        const vendorShop = shops.find(s => s.id === params.shopId);
        if (!vendorShop) {
          goBack();
          return null;
        }
        // Reuse VendorPanel but with readOnly mode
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
            readOnly={true}  // ← READ-ONLY MODE FOR CUSTOMERS
            navigate={navigate}
            goBack={goBack}
            deleteShop={deleteShop}
            cart={cart}
          />
        );

      default: return <Loading       {...navProps} />;
    }
  };

  return (
    <div className="app-shell">
      <div className="view-switcher">
        {['shopper', 'vendor'].map(role => (
          <button
            key={role}
            className={`switch-btn ${devRole === role ? 'active' : ''}`}
            onClick={() => {
              setDevRole(role);
              // Reset to the correct starting screen for that role
              if (role === 'shopper') resetTo('findme');
              if (role === 'vendor') resetTo('vendor');
            }}
          >
            {role === 'shopper' ? '🛍 Shopper' : '🏪 Shop Owner'}
          </button>
        ))}
      </div>
      <div className="phone-frame">
        {renderScreen()}
      </div>
    </div>
  );
}

export default App;