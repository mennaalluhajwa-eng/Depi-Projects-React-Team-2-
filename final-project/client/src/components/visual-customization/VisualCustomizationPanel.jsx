import React from 'react';
import { RotateCcw } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import { useLanguage } from '../../context/LanguageContext';

export const VisualCustomizationPanel = () => {
  const {
    theme,
    setTheme,
    contrastMode,
    setContrastMode,
    fontFamily,
    setFontFamily,
    fontSize,
    setFontSize,
    lineHeight,
    setLineHeight,
    letterSpacing,
    setLetterSpacing,
    readingWidth,
    setReadingWidth,
    colorVisionMode,
    setColorVisionMode,
    brightness,
    setBrightness,
    largeControls,
    setLargeControls,
    simplifiedUi,
    setSimplifiedUi,
    resetPreferences,
  } = usePreferences();

  const { t } = useLanguage();

  const themeOptions = [
    { id: 'light', label: t('reading.controls.light'), swatch: '#F6F4ED' },
    { id: 'sepia', label: t('reading.controls.sepia'), swatch: '#E9DFC9' },
    { id: 'dark', label: t('reading.controls.dark'), swatch: '#1A1C19' },
  ];

  const fontOptions = [
    { id: 'manrope', label: t('reading.controls.fonts.manrope') },
    { id: 'inter', label: t('reading.controls.fonts.inter') },
    { id: 'serif', label: t('reading.controls.fonts.serif') },
    { id: 'arabic', label: t('reading.controls.fonts.arabic') },
    { id: 'legible', label: t('reading.controls.fonts.legible') },
  ];

  const letterSpacingOptions = [
    { id: 'normal', label: t('reading.controls.spacingOptions.normal') },
    { id: 'relaxed', label: t('reading.controls.spacingOptions.relaxed') },
    { id: 'wide', label: t('reading.controls.spacingOptions.wide') },
    { id: 'extra', label: t('reading.controls.spacingOptions.extra') },
  ];

  return (
    <section className="controls-stack" aria-label={t('reading.controlsPanel')}>
      {/* Paper Theme & High Contrast */}
      <div className="control-block">
        <span className="control-label">{t('reading.controls.surfaceTheme')}</span>
        <div className="chip-grid">
          {themeOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`choice-chip ${theme === opt.id && contrastMode !== 'high' ? 'active' : ''}`}
              onClick={() => {
                setContrastMode('normal');
                setTheme(opt.id);
              }}
              aria-pressed={theme === opt.id && contrastMode !== 'high'}
            >
              <span className="swatch-dot" style={{ backgroundColor: opt.swatch }} aria-hidden="true" />
              <span>{opt.label}</span>
            </button>
          ))}
          <button
            type="button"
            className={`choice-chip ${contrastMode === 'high' ? 'active' : ''}`}
            onClick={() => setContrastMode(contrastMode === 'high' ? 'normal' : 'high')}
            aria-pressed={contrastMode === 'high'}
          >
            <span className="swatch-dot" style={{ backgroundColor: '#000000', borderColor: '#FFE600' }} aria-hidden="true" />
            <span>{t('reading.controls.highContrast')}</span>
          </button>
        </div>
      </div>

      {/* Typeface */}
      <div className="control-block">
        <label htmlFor="studio-font-family" className="control-label">
          {t('reading.controls.fontFamily')}
        </label>
        <select
          id="studio-font-family"
          className="form-input"
          value={fontFamily}
          onChange={(e) => setFontFamily(e.target.value)}
        >
          {fontOptions.map((font) => (
            <option key={font.id} value={font.id}>
              {font.label}
            </option>
          ))}
        </select>
      </div>

      {/* Text Size */}
      <div className="control-block">
        <div className="control-row-head">
          <label htmlFor="studio-font-size" className="control-label">
            {t('reading.controls.fontSize')}
          </label>
          <span className="control-value-badge">{fontSize}px</span>
        </div>
        <div className="range-with-steppers">
          <button
            type="button"
            className="step-btn"
            onClick={() => setFontSize(Math.max(14, fontSize - 1))}
            aria-label="Decrease font size"
          >
            A-
          </button>
          <input
            id="studio-font-size"
            type="range"
            min="14"
            max="28"
            step="1"
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
          />
          <button
            type="button"
            className="step-btn"
            onClick={() => setFontSize(Math.min(28, fontSize + 1))}
            aria-label="Increase font size"
          >
            A+
          </button>
        </div>
      </div>

      {/* Reading Width */}
      <div className="control-block">
        <div className="control-row-head">
          <label htmlFor="studio-reading-width" className="control-label">
            {t('reading.controls.readingWidth')}
          </label>
          <span className="control-value-badge">{readingWidth}ch</span>
        </div>
        <input
          id="studio-reading-width"
          type="range"
          min="48"
          max="92"
          step="2"
          value={readingWidth}
          onChange={(e) => setReadingWidth(Number(e.target.value))}
        />
      </div>

      {/* Line Spacing */}
      <div className="control-block">
        <div className="control-row-head">
          <label htmlFor="studio-line-height" className="control-label">
            {t('reading.controls.lineHeight')}
          </label>
          <span className="control-value-badge">{lineHeight.toFixed(1)}</span>
        </div>
        <input
          id="studio-line-height"
          type="range"
          min="1.3"
          max="2.2"
          step="0.1"
          value={lineHeight}
          onChange={(e) => setLineHeight(Number(e.target.value))}
        />
      </div>

      {/* Letter Spacing */}
      <div className="control-block">
        <span className="control-label">{t('reading.controls.letterSpacing')}</span>
        <div className="chip-grid">
          {letterSpacingOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`choice-chip ${letterSpacing === opt.id ? 'active' : ''}`}
              onClick={() => setLetterSpacing(opt.id)}
              aria-pressed={letterSpacing === opt.id}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Color Blindness Modes */}
      <div className="control-block">
        <label htmlFor="studio-cvd-mode" className="control-label">
          {t('reading.controls.colorVision')}
        </label>
        <select
          id="studio-cvd-mode"
          className="form-input"
          value={colorVisionMode}
          onChange={(e) => setColorVisionMode(e.target.value)}
        >
          <option value="none">{t('reading.controls.cvdOptions.none')}</option>
          <option value="protanopia">{t('reading.controls.cvdOptions.protanopia')}</option>
          <option value="deuteranopia">{t('reading.controls.cvdOptions.deuteranopia')}</option>
          <option value="tritanopia">{t('reading.controls.cvdOptions.tritanopia')}</option>
        </select>
      </div>

      {/* Screen Brightness */}
      <div className="control-block">
        <div className="control-row-head">
          <label htmlFor="studio-brightness" className="control-label">
            {t('reading.controls.brightness')}
          </label>
          <span className="control-value-badge">{brightness}%</span>
        </div>
        <input
          id="studio-brightness"
          type="range"
          min="70"
          max="120"
          step="5"
          value={brightness}
          onChange={(e) => setBrightness(Number(e.target.value))}
        />
      </div>

      {/* Large Controls & Simplified UI */}
      <div className="control-block">
        <label className="focus-toggle-card" htmlFor="toggle-large-controls">
          <span className="focus-toggle-title">{t('reading.controls.largeControls')}</span>
          <input
            id="toggle-large-controls"
            type="checkbox"
            className="focus-switch"
            checked={largeControls}
            onChange={(e) => setLargeControls(e.target.checked)}
          />
        </label>
        <label className="focus-toggle-card" htmlFor="toggle-simplified-ui">
          <span className="focus-toggle-title">{t('reading.controls.simplifiedUi')}</span>
          <input
            id="toggle-simplified-ui"
            type="checkbox"
            className="focus-switch"
            checked={simplifiedUi}
            onChange={(e) => setSimplifiedUi(e.target.checked)}
          />
        </label>
      </div>

      <button type="button" className="btn btn-ghost btn-sm btn-full-width" onClick={resetPreferences}>
        <RotateCcw size={15} aria-hidden="true" />
        <span>{t('common.reset')}</span>
      </button>
    </section>
  );
};
