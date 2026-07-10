import React, { useState, useEffect } from 'react';
import './AddShopProducts.css';

const EMOJI_PALETTE = ['🛍️', '👗', '📚', '💎', '🍛', '✏️', '👠', '🧣', '🕶️', '🧸', '🎁', '🪡'];

const AddShopProducts = ({ shopDraft, onNext, onBack, onCancel }) => {
  const [products, setProducts] = useState([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(null); // index of product with open picker

  // Pre-fill category from shopDraft
  const defaultCategory = shopDraft?.category || '';

  const addProduct = () => {
    setProducts([
      ...products,
      { id: Date.now(), name: '', price: '', emoji: '🛍️', category: defaultCategory }
    ]);
  };

  const removeProduct = (index) => {
    const updated = products.filter((_, i) => i !== index);
    setProducts(updated);
  };

  const updateProduct = (index, field, value) => {
    const updated = [...products];
    updated[index][field] = value;
    setProducts(updated);
  };

  const toggleEmojiPicker = (index) => {
    setShowEmojiPicker(showEmojiPicker === index ? null : index);
  };

  const selectEmoji = (index, emoji) => {
    updateProduct(index, 'emoji', emoji);
    setShowEmojiPicker(null);
  };

  const handleFinish = () => {
    // Filter out empty product rows (name or price empty)
    const validProducts = products.filter(p => p.name.trim() && p.price.trim());
    onNext({ products: validProducts });
  };

  const handleSkip = () => {
    onNext({ products: [] });
  };

  return (
    <div className="add-shop-products">

      {/* Header */}
      <div className="asp-header">
        <span className="asp-back" onClick={onBack}>←</span>
        <span className="asp-wordmark">SigraFind</span>
        <span className="asp-cancel" onClick={onCancel}>✕</span>
      </div>

      <h2 className="step-title">Add Products</h2>
      <p className="step-subtitle">Add products you sell (optional — you can skip)</p>

      <div className="products-list">
        {products.map((product, index) => (
          <div key={product.id} className="product-row">
            {/* Emoji picker */}
            <div className="emoji-wrapper">
              <button
                className="emoji-button"
                onClick={() => toggleEmojiPicker(index)}
              >
                {product.emoji || '🛍️'}
              </button>
              {showEmojiPicker === index && (
                <div className="emoji-picker">
                  {EMOJI_PALETTE.map((emoji) => (
                    <button
                      key={emoji}
                      className="emoji-option"
                      onClick={() => selectEmoji(index, emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product name */}
            <input
              type="text"
              className="product-input"
              placeholder="Product name"
              value={product.name}
              onChange={(e) => updateProduct(index, 'name', e.target.value)}
            />

            {/* Price */}
            <input
              type="text"
              className="product-input price-input"
              placeholder="Price"
              value={product.price}
              onChange={(e) => updateProduct(index, 'price', e.target.value)}
            />

            {/* Category (pre-filled, optional) */}
            <input
              type="text"
              className="product-input category-input"
              placeholder="Category"
              value={product.category}
              onChange={(e) => updateProduct(index, 'category', e.target.value)}
            />

            {/* Remove button */}
            <button
              className="remove-product"
              onClick={() => removeProduct(index)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <button className="add-another-btn" onClick={addProduct}>
        + Add another product
      </button>

      <div className="action-buttons">
        <button className="back-btn" onClick={onBack}>
          Back
        </button>
        <button className="skip-btn" onClick={handleSkip}>
          Skip products
        </button>
        <button className="finish-btn" onClick={handleFinish}>
          Finish & Create Shop
        </button>
      </div>
    </div>
  );
};

export default AddShopProducts;