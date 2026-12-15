import React from 'react';
import { HeroSection } from '../components/hero/HeroSection';
import { FeatureOverview } from '../components/overview/FeatureOverview';
import { HowItWorks } from '../components/how-it-works/HowItWorks';
import { AccessibilitySection } from '../components/accessibility/AccessibilitySection';
import { AiIntroduction } from '../components/ai/AiIntroduction';
import { Footer } from '../components/common/Footer';

export const Landing = () => (
  <section className="landing-page" style={{ backgroundColor: 'var(--warm-ivory)' }}>
    <HeroSection />
    <FeatureOverview />
    <HowItWorks />
    <AccessibilitySection />
    <AiIntroduction />
    <Footer />
  </section>
);

export default Landing;
