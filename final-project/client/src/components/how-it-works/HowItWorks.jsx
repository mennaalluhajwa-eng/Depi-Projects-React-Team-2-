import React from 'react';

export const HowItWorks = () => (
  <section className="how-it-works" aria-label="How it works">
    <h2>How It Works</h2>
    <div className="steps-container">
      <div className="step">
        <div className="step-number">1.</div>
        <h4>Upload</h4>
        <p>Open a PDF, TXT file, or supported article URL.</p>
      </div>
      <div className="step">
        <div className="step-number">2.</div>
        <h4>Read</h4>
        <p>Compare original pages alongside your adapted reading canvas.</p>
      </div>
      <div className="step">
        <div className="step-number">3.</div>
        <h4>Understand</h4>
        <p>Use focus guides, read aloud, and Clarity AI at your own pace.</p>
      </div>
    </div>
  </section>
);
