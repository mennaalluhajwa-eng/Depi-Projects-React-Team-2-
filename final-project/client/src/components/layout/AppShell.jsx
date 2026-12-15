import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Upload,
  BookOpen,
  Library as LibraryIcon,
  Settings,
  Sun,
  Moon,
  Languages,
  LogOut,
  LogIn,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { usePreferences } from '../../context/PreferencesContext';
import { ClarityLogo } from '../illustrations/EditorialIllustrations';
import './AppShell.css';

export const AppShell = ({ children, title, subtitle }) => {
  const navigate = useNavigate();
  const { user, isGuest, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = usePreferences();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { to: '/home', label: t('nav.home'), icon: Home },
    { to: '/upload', label: t('nav.upload'), icon: Upload },
    { to: '/reading', label: t('nav.reading'), icon: BookOpen },
    { to: '/library', label: t('nav.library'), icon: LibraryIcon },
    { to: '/settings', label: t('nav.settings'), icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/welcome');
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        {t('common.skipToContent')}
      </a>

      {/* Mobile Header */}
      <header className="shell-mobile-bar">
        <button
          type="button"
          className="shell-icon-btn"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <button type="button" className="shell-brand-btn" onClick={() => navigate('/home')}>
          <ClarityLogo size={32} />
          <span>{t('brand.short')}</span>
        </button>

        <div className="shell-mobile-actions d-flex align-items-center gap-2">
          <button
            type="button"
            className="shell-pill-btn"
            onClick={toggleLanguage}
            aria-label={t('common.language')}
          >
            <Languages size={16} />
            <span>{language === 'en' ? 'AR' : 'EN'}</span>
          </button>
          <button
            type="button"
            className="shell-icon-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`shell-sidebar ${mobileMenuOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="shell-sidebar-top">
          <button
            type="button"
            className="shell-brand-btn"
            onClick={() => {
              navigate('/home');
              setMobileMenuOpen(false);
            }}
          >
            <ClarityLogo size={38} />
            <div className="shell-brand-copy">
              <span className="shell-brand-name">{t('brand.name')}</span>
              <span className="shell-brand-role">
                {isGuest ? t('common.guestBadge') : user?.fullName || user?.name || t('common.guestBadge')}
              </span>
            </div>
          </button>

          <nav className="shell-nav d-flex flex-column">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `shell-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="shell-sidebar-bottom d-flex flex-column">
          <div className="shell-quick-controls">
            <button
              type="button"
              className="shell-pill-btn"
              onClick={toggleLanguage}
              aria-label={t('common.language')}
            >
              <Languages size={16} aria-hidden="true" />
              <span>{language === 'en' ? t('common.arabic') : t('common.english')}</span>
            </button>

            <button
              type="button"
              className="shell-pill-btn"
              onClick={toggleTheme}
              aria-label="Toggle dark or light theme"
            >
              {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
              <span>{theme === 'dark' ? t('reading.controls.light') : t('reading.controls.dark')}</span>
            </button>
          </div>

          {isGuest || !user ? (
            <button
              type="button"
              className="btn btn-outline btn-sm btn-full-width"
              onClick={() => navigate('/login')}
            >
              <LogIn size={16} aria-hidden="true" />
              <span>{t('common.signIn')}</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-full-width"
              onClick={handleLogout}
            >
              <LogOut size={16} aria-hidden="true" />
              <span>{t('common.signOut')}</span>
            </button>
          )}
        </div>
      </aside>

      {mobileMenuOpen && (
        <div
          className="shell-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Page Content */}
      <main id="main-content" className="shell-main">
        {(title || subtitle) && (
          <header className="shell-page-header">
            {title && <h1>{title}</h1>}
            {subtitle && <p className="shell-page-subtitle">{subtitle}</p>}
          </header>
        )}
        {children}
      </main>
    </div>
  );
};
