import { useState, useEffect } from 'react';
import Loading from './pages/Loading';
import FindMe from './pages/FindMe';
import ProductShops from './pages/ProductShops';
// import ShopInventory from './pages/ShopInventory';
import ProductDetail from './pages/ProductDetail';
import VendorPanel from './pages/VendorPanel';
import shopsData from './data/shops';
import CustomerShopView from './pages/CustomerShopView';
import Profile from './pages/Profile'

// import Categories from './pages/Categories';
import CartScreen from './pages/CartScreen';
// import Orders from './pages/Orders';
// import AddShop from './pages/AddShop';


// ── Parked screens (not in current flow) ──
// import Home from './pages/Home';
// import MapView from './pages/MapView';
// import ShopDetail from './pages/ShopDetail';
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

  // User state for unified experience
  const [user, setUser] = useState({
    name: 'Rajesh Kumar',
    email: 'rajesh@email.com',
    isShopOwner: false,
    shopId: null,
    phone: '+91 98765 43210'
  });

  // Function to update user
  function updateUser(updates) {
    setUser(prev => ({ ...prev, ...updates }));
  }

  const navProps = { navigate, goBack, resetTo, cart, addToCart, removeFromCart, decrementFromCart, clearCart, shops, userLocation, addShop, setVendorShopId, deleteShop, user, updateUser };

  const renderScreen = () => {

    const { name, params } = current;
    // const navProps = { navigate, goBack, resetTo, cart, addToCart, removeFromCart, decrementFromCart, clearCart, shops, userLocation, addShop, setVendorShopId, setDevRole };

    switch (name) {
      case 'loading': return <Loading       {...navProps} />;
      case 'findme': return <FindMe        {...navProps} />;
      case 'productShops': return <ProductShops  {...navProps} params={params} />;
      // case 'shopInventory': return <ShopInventory {...navProps} params={params} />;
      case 'productDetail': return <ProductDetail {...navProps} params={params} />;
      // case 'categories':    return <Categories    {...navProps} />;
      case 'cart':          return <CartScreen    {...navProps} />;
      // case 'orders':        return <Orders        {...navProps} />;
      // case 'addShop':       return <AddShop       {...navProps} />;
      // ── Parked cases ──
      // case 'home':          return <Home          {...navProps} />;
      // case 'map':           return <MapView       {...navProps} />;
      // case 'shopDetail':    return <ShopDetail    {...navProps} params={params} />;
      // case 'localities':    return <Localities    {...navProps} params={params} />;
      case 'localityShops': return <LocalityShops {...navProps} params={params} />;
      case 'profile': return <Profile {...navProps} />;
      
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
        // Check if this is a new shop creation
        if (params.isNew) {
          return (
            <VendorPanel
              isNewShop={true}
              onComplete={(newShop) => {
                const created = addShop(newShop);
                setVendorShopId(created.id);
                // Update user to be shop owner
                updateUser({
                  isShopOwner: true,
                  shopId: created.id
                });
                // Reset VP screen
                setVpScreen('home');
                setVpParams({});
                // Navigate back to profile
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

        // Existing shop view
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

      default: return <Loading       {...navProps} />;
    }
  };

  return (
    <div className="app-shell">
      <div className="phone-frame">
        {renderScreen()}
      </div>
    </div>
  );
}

export default App;