import React from 'react';
import { SlidersHorizontal, Crosshair, Sparkles, Volume2 } from 'lucide-react';

export const FeatureOverview = () => (
  <section className="feature-overview" aria-label="Feature overview">
    <h2>A Better Way to Read</h2>
    <p>Customize your reading experience with tools designed for comfort and focus.</p>
    <div className="feature-grid">
      <div className="feature-card">
        <SlidersHorizontal size={24} aria-hidden="true" />
        <h4>Visual Customization</h4>
        <p>Adjust fonts, paper tones, spacing, and contrast.</p>
      </div>
      <div className="feature-card">
        <Crosshair size={24} aria-hidden="true" />
        <h4>Focus Tools</h4>
        <p>Use focus lines, reading rulers, and paragraph spotlighting.</p>
      </div>
      <div className="feature-card">
        <Sparkles size={24} aria-hidden="true" />
        <h4>Clarity AI</h4>
        <p>Summarize, explain, simplify, and translate passages.</p>
      </div>
      <div className="feature-card">
        <Volume2 size={24} aria-hidden="true" />
        <h4>Read Aloud</h4>
        <p>Listen to documents in English or Arabic at your own pace.</p>
      </div>
    </div>
  </section>
);
