import { useState } from 'react';
import './AddShopDetails.css';

const CATEGORIES = ['Sarees', 'Bangles', 'Books', 'Jewellery', 'Food', 'Stationery'];

const LOCALITIES = ['Chickpet', 'Balepet', 'Cubbonpet', 'Nagarathpete', 'Sultanpete'];

const EMOJI_PALETTE = ['🥻', '💍', '📚', '💎', '🍱', '📝', '🛍️', '👜', '🧵', '🪔', '🧣', '✨'];

/**
 * AddShopDetails — Step 2 of AddShop flow.
 * Collects shop basics. Pre-fills name/address from the locate step if available.
 *
 * Calls onNext(shopDraft) where shopDraft has everything needed to build
 * a shop object except `products` (handled in the next step).
 */
export default function AddShopDetails({ locateResult, onNext, onBack, onCancel }) {
  const [name, setName] = useState(locateResult?.name || '');
  const [category, setCategory] = useState('');
  const [locality, setLocality] = useState('');
  const [area, setArea] = useState(locateResult?.address || '');
  const [phone, setPhone] = useState('');
  const [open, setOpen] = useState(true);
  const [emoji, setEmoji] = useState('');
  const [touched, setTouched] = useState(false);

  const isValid = name.trim() && category && locality && area.trim() && phone.trim() && emoji;

  function handleNext() {
    setTouched(true);
    if (!isValid) return;
    onNext({
      name: name.trim(),
      category,
      area: area.trim(),
      locality,
      phone: phone.trim(),
      open,
      emoji,
      position: locateResult?.position,
      rating: 0,
      reviews: 0,
      hours: '10am - 8pm',
    });
  }

  return (
    <div className="asd-root">
      {/* Header */}
      <div className="asd-header">
        <span
          className="asd-back"
          onClick={(e) => {
            e.preventDefault();
            console.log('👆 Arrow clicked (in AddShopDetails)');
            onBack();
          }}
        >←</span>
        <span className="asd-wordmark">SigraFind</span>
        <span className="asd-cancel" onClick={onCancel}>✕</span>
      </div>


      <div className="asd-scrollable">
        <div className="asd-title">Shop details</div>
        <div className="asd-subtitle">Tell us a bit about your shop</div>

        <div className="asd-form">
          <label className="asd-label">Shop name</label>
          <input
            className="asd-input"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Sudarshan Family Store"
          />
          {touched && !name.trim() && <div className="asd-error">Required</div>}

          <label className="asd-label">Category</label>
          <select
            className="asd-input asd-select"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="" disabled>Select a category</option>
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {touched && !category && <div className="asd-error">Required</div>}

          <label className="asd-label">Locality</label>
          <select
            className="asd-input asd-select"
            value={locality}
            onChange={e => setLocality(e.target.value)}
          >
            <option value="" disabled>Select a locality</option>
            {LOCALITIES.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          {touched && !locality && <div className="asd-error">Required</div>}

          <label className="asd-label">Street / Area</label>
          <input
            className="asd-input"
            value={area}
            onChange={e => setArea(e.target.value)}
            placeholder="e.g. BVK Iyengar Rd"
          />
          {touched && !area.trim() && <div className="asd-error">Required</div>}

          <label className="asd-label">Phone number</label>
          <input
            className="asd-input"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="+91 ..."
          />
          {touched && !phone.trim() && <div className="asd-error">Required</div>}

          <label className="asd-label">Shop icon</label>
          <div className="asd-emoji-palette">
            {EMOJI_PALETTE.map(e => (
              <button
                key={e}
                type="button"
                className={`asd-emoji-btn ${emoji === e ? 'asd-emoji-btn--active' : ''}`}
                onClick={() => setEmoji(e)}
              >
                {e}
              </button>
            ))}
          </div>
          {touched && !emoji && <div className="asd-error">Pick an icon</div>}

          <div className="asd-open-row">
            <span className="asd-label" style={{ marginTop: 0 }}>Shop status</span>
            <div className="asd-open-toggle-wrap" onClick={() => setOpen(o => !o)}>
              <button className={`asd-open-toggle ${open ? 'asd-open-toggle--on' : 'asd-open-toggle--off'}`}>
                <span className="asd-toggle-knob" />
              </button>
              <span className="asd-open-label">{open ? 'Open' : 'Closed'}</span>
            </div>
          </div>
        </div>

        <div className="asd-footer">
          <button className="asd-next-btn" onClick={handleNext}>Next: Add Products</button>
        </div>
      </div>
    </div>
  );
}