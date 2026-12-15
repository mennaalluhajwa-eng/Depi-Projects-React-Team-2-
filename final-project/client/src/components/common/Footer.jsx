import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="site-footer" style={{ backgroundColor: 'var(--deep-forest)', color: 'var(--warm-ivory)', padding: '2rem' }}>
      <div className="container">
        <h4>Clarity Studio</h4>
        <p>Make digital reading clearer, calmer, and more personal.</p>
        <nav aria-label="Footer navigation" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/welcome" style={{ color: 'var(--warm-ivory)' }}>Welcome</Link>
          <Link to="/home" style={{ color: 'var(--warm-ivory)' }}>Studio Home</Link>
          <Link to="/reading" style={{ color: 'var(--warm-ivory)' }}>Reading Studio</Link>
          <Link to="/settings" style={{ color: 'var(--warm-ivory)' }}>Settings</Link>
        </nav>
      </div>
    </footer>
  );
};
