import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, BookOpen, Languages, Sun, Moon, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { usePreferences } from '../context/PreferencesContext';
import { useDocument } from '../context/DocumentContext';
import { ClarityLogo, WelcomeNookIllustration } from '../components/illustrations/EditorialIllustrations';
import './Welcome.css';

const Welcome = () => {
  const navigate = useNavigate();
  const { loginAsGuest } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = usePreferences();
  const { currentDocument, openSampleDocument } = useDocument();

  const handleExploreOwn = () => {
    loginAsGuest();
    navigate('/home');
  };

  const handleGuideAi = () => {
    loginAsGuest();
    if (!currentDocument) {
      openSampleDocument(language);
    }
    navigate('/reading?panel=ai');
  };

  return (
    <div className="welcome-page">
      <header className="welcome-topbar d-flex align-items-center justify-content-between w-100">
        <div className="welcome-brand">
          <ClarityLogo size={36} />
          <span>{t('brand.name')}</span>
        </div>

        <div className="welcome-top-controls d-flex align-items-center gap-2">
          <button
            type="button"
            className="welcome-chip-btn"
            onClick={toggleLanguage}
            aria-label={t('common.language')}
          >
            <Languages size={16} aria-hidden="true" />
            <span>{language === 'en' ? t('common.arabic') : t('common.english')}</span>
          </button>

          <button
            type="button"
            className="welcome-chip-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </button>
        </div>
      </header>

      <main className="welcome-stage">
        <div className="welcome-card editorial-card">
          <div className="welcome-illustration-col">
            <WelcomeNookIllustration className="welcome-nook-svg" />
          </div>

          <div className="welcome-copy-col">
            <span className="welcome-eyebrow">{t('welcome.eyebrow')}</span>
            <h1 className="welcome-title">{t('welcome.title')}</h1>
            <p className="welcome-subtitle">{t('welcome.subtitle')}</p>

            <div className="welcome-primary-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={handleExploreOwn}>
                <BookOpen size={19} aria-hidden="true" />
                <span>{t('welcome.exploreOwn')}</span>
              </button>

              <button type="button" className="btn btn-terracotta btn-lg" onClick={handleGuideAi}>
                <Sparkles size={19} aria-hidden="true" />
                <span>{t('welcome.guideAi')}</span>
              </button>
            </div>

            <p className="welcome-guest-note">{t('welcome.guestNote')}</p>

            <div className="welcome-auth-divider">
              <span>{t('welcome.signInPrompt')}</span>
            </div>

            <div className="welcome-auth-actions">
              <button type="button" className="btn btn-outline" onClick={() => navigate('/login')}>
                <LogIn size={17} aria-hidden="true" />
                <span>{t('common.signIn')}</span>
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/signup')}>
                <UserPlus size={17} aria-hidden="true" />
                <span>{t('common.signUp')}</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Welcome;
