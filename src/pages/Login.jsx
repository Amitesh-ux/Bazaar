import { useState, useEffect } from 'react';
import './Login.css';

export default function Login({ user, navigate, resetTo }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // If user already exists, redirect to findme
  useEffect(() => {
    if (user?.id) {
      resetTo('findme');
    }
  }, [user, resetTo]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    
    // Simulate login - check if user exists in localStorage
    setTimeout(() => {
      try {
        const savedUser = localStorage.getItem('sigrafind_user');
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          // Simple check: email matches
          if (parsedUser.email.toLowerCase() === email.toLowerCase()) {
            // User exists - navigate to findme
            resetTo('findme');
          } else {
            setError('No account found with this email');
          }
        } else {
          setError('No account found. Please sign up first.');
        }
      } catch {
        setError('Something went wrong. Please try again.');
      }
      setIsLoading(false);
    }, 600);
  };

  const handleDemoLogin = () => {
    // For demo purposes - create a demo user if none exists
    setIsLoading(true);
    setTimeout(() => {
      const savedUser = localStorage.getItem('sigrafind_user');
      if (savedUser) {
        resetTo('findme');
      } else {
        // Create a demo user
        const demoUser = {
          id: Date.now().toString(),
          name: 'Demo User',
          email: 'demo@example.com',
          phone: '+91 98765 43210',
          address: 'Demo Address',
          location: { lat: null, lng: null, locality: '' },
          isShopOwner: false,
          shopId: null,
          createdAt: new Date().toISOString()
        };
        localStorage.setItem('sigrafind_user', JSON.stringify(demoUser));
        // Need to trigger a re-render - use navigate
        window.location.reload();
      }
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="lg-root">
      {/* Header */}
      <div className="lg-header">
        <div className="lg-header-left">
          <span className="lg-wordmark">SigraFind</span>
        </div>
      </div>

      {/* Content */}
      <div className="lg-content">
        <div className="lg-card">
          <div className="lg-icon">🔐</div>
          <h1 className="lg-title">Welcome Back</h1>
          <p className="lg-subtitle">Log in to continue discovering shops near you.</p>

          <form onSubmit={handleSubmit} className="lg-form">
            <div className="lg-field">
              <label className="lg-label">Email Address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`lg-input ${error ? 'lg-input--error' : ''}`}
              />
            </div>

            <div className="lg-field">
              <label className="lg-label">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`lg-input ${error ? 'lg-input--error' : ''}`}
              />
            </div>

            {error && <span className="lg-error">{error}</span>}

            <button 
              type="submit" 
              className="lg-btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Logging in...' : 'Log In'}
            </button>

            <div className="lg-divider">
              <span className="lg-divider-line"></span>
              <span className="lg-divider-text">or</span>
              <span className="lg-divider-line"></span>
            </div>

            <button 
              type="button" 
              className="lg-btn-secondary"
              onClick={handleDemoLogin}
              disabled={isLoading}
            >
              🎯 Try Demo Account
            </button>

            <button 
              type="button" 
              className="lg-btn-text"
              onClick={() => navigate('signup')}
            >
              Don't have an account? <strong>Sign Up</strong>
            </button>
          </form>

          <p className="lg-terms">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}