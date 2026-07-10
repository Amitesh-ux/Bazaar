import React, { useState } from 'react';
import './AddShop.css';
import AddShopLocate from './AddShopLocate';
import AddShopDetails from './AddShopDetails';
import AddShopProducts from './AddShopProducts';

const AddShop = ({ addShop, setVendorShopId, setDevRole, goBack }) => {
  const [step, setStep] = useState('locate');
  const [shopDraft, setShopDraft] = useState({
    name: '',
    address: '',
    position: null, // { lat, lng }
    category: '',
    locality: '',
    street: '',
    phone: '',
    open: true,
    emoji: '🛍️',
    products: []
  });

  const handleLocated = (locationData) => {
    setShopDraft(prev => ({
      ...prev,
      name: locationData.name || prev.name,
      address: locationData.address || prev.address,
      position: locationData.position || prev.position
    }));
    setStep('details');
  };

  const handleDetailsNext = (detailsData) => {
    setShopDraft(prev => ({
      ...prev,
      ...detailsData
    }));
    setStep('products');
  };

  const handleProductsNext = (productsData) => {
    const finalShop = {
      ...shopDraft,
      ...productsData,
      // Ensure products array exists
      products: productsData.products || []
    };
  
    // Call addShop from App.js
    const newShop = addShop(finalShop);
    
    // Set vendor to this new shop
    setVendorShopId(newShop.id);
    
    // Show success message before switching
    alert(`🎉 "${finalShop.name}" has been created successfully!`);
    
    // Switch to vendor role
    setDevRole('vendor');
  };

  const handleBack = () => {
    console.log('🔄 handleBack running. Current step:', step);

    if (step === 'details') {
      console.log('→ Going to locate');
      setStep('locate');
    } 
    else if (step === 'products') {
      console.log('→ Going to details');
      setStep('details');
    } 
    else {
      console.log('→ Calling App.js goBack()');
      goBack(); // This is from App.js props
    }
  };

  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel? Your progress will be lost.')) {
      // Exit to empty Shop Owner page
      setDevRole('vendor');
      // goBack will take us to the vendor tab
      goBack();
    }
  };

  // Render current step
  const renderStep = () => {
    switch (step) {
      case 'locate':
        return (
          <AddShopLocate
            onLocated={handleLocated}
            onBack={handleBack}
            onCancel={handleCancel}
          />
        );
      case 'details':
        return (
          <AddShopDetails
            locateResult={shopDraft}
            onNext={handleDetailsNext}
            onBack={handleBack}
            onCancel={handleCancel}
          />
        );
      case 'products':
        return (
          <AddShopProducts
            shopDraft={shopDraft}
            onNext={handleProductsNext}
            onBack={handleBack}
            onCancel={handleCancel}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="add-shop">
      {/* Step indicator */}
      <div className="step-indicators">
        <div className={`step-dot ${step === 'locate' ? 'active' : ''}`} />
        <div className={`step-dot ${step === 'details' ? 'active' : ''}`} />
        <div className={`step-dot ${step === 'products' ? 'active' : ''}`} />
      </div>

      {/* Step content */}
      <div className="step-content">
        {renderStep()}
      </div>
    </div>
  );
};

export default AddShop;