import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Languages, LogIn, LogOut, RotateCcw, UserPlus, Check, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { usePreferences } from '../context/PreferencesContext';
import { AppShell } from '../components/layout/AppShell';
import { VisualCustomizationPanel } from '../components/visual-customization/VisualCustomizationPanel';
import { FocusToolsPanel } from '../components/focus-tools/FocusToolsPanel';
import './Settings.css';

const Settings = () => {
  const navigate = useNavigate();
  const { user, isGuest, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { resetPreferences, savePreferencesToServer } = usePreferences();
  const [resetMessage, setResetMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState({ type: '', text: '' });

  const handleLogout = () => {
    logout();
    navigate('/welcome');
  };

  const handleReset = () => {
    resetPreferences();
    setSaveFeedback({ type: '', text: '' });
    setResetMessage(t('settings.resetSuccess'));
    setTimeout(() => setResetMessage(''), 3000);
  };

  const handleSavePreferences = async () => {
    setSaving(true);
    setSaveFeedback({ type: '', text: '' });
    const result = await savePreferencesToServer();
    setSaving(false);

    if (result.ok) {
      setSaveFeedback({ type: 'success', text: t('settings.saveSuccess') });
    } else {
      setSaveFeedback({ type: 'error', text: result.error || t('settings.saveError') });
    }
  };

  return (
    <AppShell title={t('settings.title')} subtitle={t('settings.subtitle')}>
      <div className="settings-grid">
        {/* Account & Session */}
        <section className="settings-card editorial-card" aria-label={t('settings.accountSection')}>
          <h2>{t('settings.accountSection')}</h2>

          {isGuest || !user ? (
            <div className="settings-account-box">
              <span className="settings-badge">{t('common.guestBadge')}</span>
              <p>{t('settings.guestStatus')}</p>
              <div className="settings-btn-row">
                <button type="button" className="btn btn-primary" onClick={() => navigate('/signup')}>
                  <UserPlus size={17} aria-hidden="true" />
                  <span>{t('settings.upgradeAccount')}</span>
                </button>
                <button type="button" className="btn btn-outline" onClick={() => navigate('/login')}>
                  <LogIn size={17} aria-hidden="true" />
                  <span>{t('settings.signInAccount')}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="settings-account-box">
              <p className="settings-user-line">
                <span>{t('common.signedInAs')}: </span>
                <strong>{user.fullName || user.name}</strong> ({user.email})
              </p>
              <button type="button" className="btn btn-outline" onClick={handleLogout}>
                <LogOut size={17} aria-hidden="true" />
                <span>{t('common.signOut')}</span>
              </button>
            </div>
          )}
        </section>

        {/* Language & Direction */}
        <section className="settings-card editorial-card" aria-label={t('settings.languageSection')}>
          <h2>
            <Languages size={19} aria-hidden="true" style={{ verticalAlign: 'text-bottom', marginInlineEnd: '0.45rem' }} />
            {t('settings.languageSection')}
          </h2>
          <p className="settings-muted">{t('settings.languageDesc')}</p>
          <div className="settings-lang-options">
            <button
              type="button"
              className={`choice-chip ${language === 'en' ? 'active' : ''}`}
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
            >
              {language === 'en' && <Check size={15} aria-hidden="true" />}
              <span>{t('common.english')} (LTR)</span>
            </button>
            <button
              type="button"
              className={`choice-chip ${language === 'ar' ? 'active' : ''}`}
              onClick={() => setLanguage('ar')}
              aria-pressed={language === 'ar'}
            >
              {language === 'ar' && <Check size={15} aria-hidden="true" />}
              <span>{t('common.arabic')} (RTL)</span>
            </button>
          </div>
        </section>

        {/* Default Visual & Typography Preferences */}
        <section className="settings-card editorial-card" aria-label={t('settings.appearanceSection')}>
          <div className="settings-card-head">
            <h2>{t('settings.appearanceSection')}</h2>
            <span className="settings-saved-tag">{t('settings.savedNotice')}</span>
          </div>
          <VisualCustomizationPanel />
        </section>

        {/* Default Focus Preferences & Local Reset */}
        <section className="settings-card editorial-card" aria-label={t('settings.typographySection')}>
          <h2>{t('settings.typographySection')}</h2>
          <FocusToolsPanel documentText="" />

          <div className="settings-reset-box">
            <p className="settings-muted">{t('settings.clearLocalNote')}</p>
            <div className="settings-btn-row">
              {!isGuest && user && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSavePreferences}
                  disabled={saving}
                >
                  <Save size={16} aria-hidden="true" />
                  <span>{saving ? t('settings.saving') : t('settings.saveButton')}</span>
                </button>
              )}
              <button type="button" className="btn btn-outline" onClick={handleReset}>
                <RotateCcw size={16} aria-hidden="true" />
                <span>{t('common.reset')}</span>
              </button>
            </div>
            {saveFeedback.text && (
              <div
                className={`alert-banner ${saveFeedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
                role="status"
                style={{ marginTop: '0.75rem' }}
              >
                {saveFeedback.text}
              </div>
            )}
            {resetMessage && (
              <div className="alert-banner alert-success" role="status" style={{ marginTop: '0.75rem' }}>
                {resetMessage}
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
};

export default Settings;
