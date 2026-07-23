import { useState, useRef } from 'react';
import './SignUp.css';

export default function SignUp({ createUser, navigate, resetTo }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: ''
  });
  const [countryCode, setCountryCode] = useState('+91'); // Add this
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    
    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    } else if (formData.name.trim().length > 50) {
      newErrors.name = 'Name must be less than 50 characters';
    } else if (!/^[a-zA-Z\s\-'.]+$/.test(formData.name.trim())) {
      newErrors.name = 'Name contains invalid characters';
    }
    
    // Email validation - strict
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.email)) {
      newErrors.email = 'Enter a valid email (e.g., name@domain.com)';
    } else if (formData.email.length > 100) {
      newErrors.email = 'Email must be less than 100 characters';
    }
    
    // Phone validation
    const phoneDigits = formData.phone.replace(/\D/g, '');
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9]+$/.test(formData.phone)) {
      newErrors.phone = 'Only digits allowed';
    } else if (phoneDigits.length !== 10) {
      newErrors.phone = 'Enter exactly 10 digits';
    }

    // Password validation
    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (formData.password.length > 50) {
      newErrors.password = 'Password must be less than 50 characters';
    } else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain at least 1 letter and 1 number';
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
      createUser({
        ...formData,
        // Remove password before storing in user object
        password: undefined
      });
      setIsLoading(false);
      resetTo('findme');
    }, 500);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Only allow digits for phone
    if (name === 'phone') {
      const digitsOnly = value.replace(/\D/g, '');
      if (digitsOnly.length <= 10) {
        setFormData(prev => ({ ...prev, [name]: digitsOnly }));
      }
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: '' }));
      }
      return;
    }
    
    setFormData(prev => ({ ...prev, [name]: value }));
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
              <div className="su-phone-group">
                <select
                  className="su-country-code"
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
                  <option value="+55">🇧🇷 +55</option>
                  <option value="+33">🇫🇷 +33</option>
                  <option value="+49">🇩🇪 +49</option>
                </select>
                <input
                  type="tel"
                  name="phone"
                  placeholder="98765 43210"
                  value={formData.phone}
                  onChange={handleChange}
                  maxLength="10"
                  pattern="[0-9]*"
                  className={`su-input ${errors.phone ? 'su-input--error' : ''}`}
                />
              </div>
              {errors.phone && <span className="su-error">{errors.phone}</span>}
            </div>

            <div className="su-field">
              <label className="su-label">Password</label>
              <input
                type="password"
                name="password"
                placeholder="Min 8 characters"
                value={formData.password}
                onChange={handleChange}
                maxLength="50"
                className={`su-input ${errors.password ? 'su-input--error' : ''}`}
              />
              {errors.password && <span className="su-error">{errors.password}</span>}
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