import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Languages } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ClarityLogo } from '../components/illustrations/EditorialIllustrations';
import './Splash.css';

const Splash = () => {
  const [stage, setStage] = useState('logo'); // 'logo' | 'tagline' | 'transition'
  const navigate = useNavigate();
  const { language, toggleLanguage, t } = useLanguage();
  const navTimerRef = useRef(null);

  useEffect(() => {
    const logoTimer = setTimeout(() => setStage('tagline'), 1100);
    const transitionTimer = setTimeout(() => {
      setStage('transition');
      navTimerRef.current = setTimeout(() => navigate('/welcome'), 600);
    }, 3200);

    return () => {
      clearTimeout(logoTimer);
      clearTimeout(transitionTimer);
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, [navigate]);

  const handleSkip = () => navigate('/welcome');

  return (
    <main className={`splash-container stage-${stage}`}>
      <div className="splash-top-bar">
        <button
          type="button"
          className="splash-lang-btn"
          onClick={toggleLanguage}
          aria-label={t('common.language')}
        >
          <Languages size={16} aria-hidden="true" />
          <span>{language === 'en' ? t('common.arabic') : t('common.english')}</span>
        </button>
      </div>

      <div className="splash-content">
        <div className="splash-halo">
          <div className="logo-symbol">
            <ClarityLogo size={108} />
          </div>
        </div>
        <h1 className="brand-name">{t('brand.name')}</h1>
        <p className="tagline">{t('brand.tagline')}</p>
      </div>

      <button type="button" className="skip-intro" onClick={handleSkip}>
        {t('splash.skipIntro')}
      </button>
    </main>
  );
};

export default Splash;
