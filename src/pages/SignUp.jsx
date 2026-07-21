import { useState } from 'react';
import './SignUp.css';

export default function SignUp({ createUser, navigate, resetTo }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required';
    } else if (!/^[0-9+\-\s()]{10,15}$/.test(formData.phone)) {
      newErrors.phone = 'Enter a valid phone number';
    }
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setIsLoading(true);
    // Simulate async creation
    setTimeout(() => {
      createUser(formData);
      setIsLoading(false);
      resetTo('findme');
    }, 500);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="su-root">
      {/* Header */}
      <div className="su-header">
        <div className="su-header-left">
          <span className="su-wordmark">SigraFind</span>
        </div>
      </div>

      {/* Content */}
      <div className="su-content">
        <div className="su-card">
          <div className="su-icon">👋</div>
          <h1 className="su-title">Welcome to SigraFind</h1>
          <p className="su-subtitle">Discover shops near you. Create your account to get started.</p>

          <form onSubmit={handleSubmit} className="su-form">
            <div className="su-field">
              <label className="su-label">Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                className={`su-input ${errors.name ? 'su-input--error' : ''}`}
              />
              {errors.name && <span className="su-error">{errors.name}</span>}
            </div>

            <div className="su-field">
              <label className="su-label">Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                className={`su-input ${errors.email ? 'su-input--error' : ''}`}
              />
              {errors.email && <span className="su-error">{errors.email}</span>}
            </div>

            <div className="su-field">
              <label className="su-label">Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={handleChange}
                className={`su-input ${errors.phone ? 'su-input--error' : ''}`}
              />
              {errors.phone && <span className="su-error">{errors.phone}</span>}
            </div>

            <div className="su-field">
              <label className="su-label">Address (Optional)</label>
              <input
                type="text"
                name="address"
                placeholder="Your area or full address"
                value={formData.address}
                onChange={handleChange}
                className="su-input"
              />
            </div>

            <button 
              type="submit" 
              className="su-btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Creating account...' : '🚀 Get Started'}
            </button>

            <div className="su-divider">
              <span className="su-divider-line"></span>
              <span className="su-divider-text">or</span>
              <span className="su-divider-line"></span>
            </div>

            <button 
              type="button" 
              className="su-btn-secondary"
              onClick={() => navigate('login')}
            >
              Already have an account? <strong>Log In</strong>
            </button>
          </form>

          <p className="su-terms">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}