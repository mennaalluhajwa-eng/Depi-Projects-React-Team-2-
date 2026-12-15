import React from 'react';
import { useNavigate } from 'react-router-dom';
import heroScene from '../../assets/illustrations/hero-scene.svg';

export const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="hero-section">
      <div className="container">
        <img
          src={heroScene}
          alt="Cozy reading nook with an arched window, books, warm mug, plants, and sleeping cat"
          style={{ width: '100%', maxWidth: '640px', height: 'auto' }}
        />
        <h1>Read Beyond the Ordinary.</h1>
        <p>
          Make digital reading clearer, more comfortable, and more personal.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/welcome')}>
          Open Clarity Studio
        </button>
      </div>
    </section>
  );
};
