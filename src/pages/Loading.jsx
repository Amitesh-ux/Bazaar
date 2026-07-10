import { useEffect } from 'react';
import './Loading.css';

function Loading({ navigate }) {
  useEffect(() => {
    const t = setTimeout(() => navigate('findme'), 2000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="loading-root">
      <h1 className="loading-logo">SigraFind</h1>
      <p className="loading-tagline">Your local guide to shops</p>
      <div className="loading-spinner">
        {Array.from({ length: 8 }).map((_, i) => <span key={i} />)}
      </div>
    </div>
  );
}

export default Loading;