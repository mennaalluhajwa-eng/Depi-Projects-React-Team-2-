import React, { useEffect, useRef, useState } from 'react';
import { Volume2, Pause, Play, Square, SkipBack, SkipForward } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import { useLanguage } from '../../context/LanguageContext';
import { hasArabicScript } from '../../services/textUtils';

export const FocusToolsPanel = ({
  documentText = '',
  paragraphs = [],
  activeParagraph = 0,
  onSelectParagraph,
}) => {
  const manualJumpRef = useRef(false);
  const {
    focusLine,
    setFocusLine,
    readingRuler,
    setReadingRuler,
    paragraphFocus,
    setParagraphFocus,
    dimSurroundings,
    setDimSurroundings,
    bionicReading,
    setBionicReading,
  } = usePreferences();

  const { t } = useLanguage();
  const [speechRate, setSpeechRate] = useState(1);
  const [speechState, setSpeechState] = useState('idle'); // 'idle' | 'playing' | 'paused'

  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const containsArabic = hasArabicScript(documentText);

  useEffect(() => {
    return () => {
      if (ttsSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [documentText, ttsSupported]);

  const speakParagraphAt = (index) => {
    if (!ttsSupported) return;
    const list = paragraphs.length > 0 ? paragraphs : [documentText];
    if (index < 0 || index >= list.length || !list[index]?.trim()) {
      setSpeechState('idle');
      return;
    }

    window.speechSynthesis.cancel();
    if (onSelectParagraph) {
      manualJumpRef.current = true;
      onSelectParagraph(index);
    }

    const chunk = list[index];
    const utterance = new SpeechSynthesisUtterance(chunk);
    utterance.rate = speechRate;
    const isAr = hasArabicScript(chunk);
    utterance.lang = isAr ? 'ar-SA' : 'en-US';

    const voices = window.speechSynthesis.getVoices();
    const matchingVoice = voices.find((v) =>
      isAr ? v.lang.toLowerCase().startsWith('ar') : v.lang.toLowerCase().startsWith('en')
    );
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onend = () => {
      if (index + 1 < list.length) {
        speakParagraphAt(index + 1);
      } else {
        setSpeechState('idle');
      }
    };
    utterance.onerror = () => setSpeechState('idle');
    window.speechSynthesis.speak(utterance);
    setSpeechState('playing');
  };

  useEffect(() => {
    if (manualJumpRef.current) {
      manualJumpRef.current = false;
      return;
    }
    if (speechState === 'playing' && paragraphs.length > 0) {
      speakParagraphAt(activeParagraph);
    }
  }, [activeParagraph]);

  const handlePlaySpeech = () => {
    if (!ttsSupported || !documentText.trim()) return;
    if (speechState === 'paused') {
      window.speechSynthesis.resume();
      setSpeechState('playing');
      return;
    }
    speakParagraphAt(activeParagraph || 0);
  };

  const handlePauseSpeech = () => {
    if (!ttsSupported) return;
    window.speechSynthesis.pause();
    setSpeechState('paused');
  };

  const handleStopSpeech = () => {
    if (!ttsSupported) return;
    window.speechSynthesis.cancel();
    setSpeechState('idle');
  };

  const toggles = [
    {
      id: 'focus-line',
      checked: focusLine,
      onChange: setFocusLine,
      label: t('reading.controls.focusLine'),
      desc: t('reading.controls.focusLineDesc'),
    },
    {
      id: 'reading-ruler',
      checked: readingRuler,
      onChange: setReadingRuler,
      label: t('reading.controls.readingRuler'),
      desc: t('reading.controls.readingRulerDesc'),
    },
    {
      id: 'paragraph-focus',
      checked: paragraphFocus,
      onChange: setParagraphFocus,
      label: t('reading.controls.paragraphFocus'),
      desc: t('reading.controls.paragraphFocusDesc'),
    },
    {
      id: 'dim-surroundings',
      checked: dimSurroundings,
      onChange: setDimSurroundings,
      label: t('reading.controls.dimSurroundings'),
      desc: t('reading.controls.dimSurroundingsDesc'),
    },
    {
      id: 'bionic-reading',
      checked: bionicReading,
      onChange: setBionicReading,
      label: t('reading.controls.bionicReading'),
      desc: t('reading.controls.bionicReadingDesc'),
    },
  ];

  return (
    <section className="controls-stack" aria-label={t('reading.controls.focusTools')}>
      <div className="control-block">
        <span className="control-label">{t('reading.controls.focusTools')}</span>

        <div className="focus-toggle-list">
          {toggles.map((item) => (
            <label key={item.id} htmlFor={item.id} className={`focus-toggle-card ${item.checked ? 'active' : ''}`}>
              <div className="focus-toggle-text">
                <span className="focus-toggle-title">{item.label}</span>
                <span className="focus-toggle-desc">{item.desc}</span>
              </div>
              <input
                id={item.id}
                type="checkbox"
                className="focus-switch"
                checked={item.checked}
                onChange={(e) => item.onChange(e.target.checked)}
              />
            </label>
          ))}
        </div>

        {bionicReading && containsArabic && (
          <p className="control-hint">{t('reading.controls.bionicArabicNote')}</p>
        )}

        {(paragraphFocus || readingRuler) && (
          <p className="control-hint">{t('reading.controls.clickParagraphHint')}</p>
        )}
      </div>

      {/* Text-to-Speech */}
      <div className="control-block">
        <div className="control-row-head">
          <span className="control-label">
            <Volume2 size={15} aria-hidden="true" style={{ verticalAlign: 'text-bottom', marginInlineEnd: '0.35rem' }} />
            {t('reading.controls.ttsTitle')}
          </span>
          <span className="control-value-badge">{speechRate.toFixed(2).replace(/\.00$/, '')}x</span>
        </div>

        {!ttsSupported ? (
          <p className="control-hint">{t('reading.controls.ttsUnsupported')}</p>
        ) : (
          <div className="tts-controls">
            <div className="tts-buttons">
              {speechState === 'playing' ? (
                <button type="button" className="btn btn-secondary btn-sm" onClick={handlePauseSpeech}>
                  <Pause size={15} aria-hidden="true" />
                  <span>{t('reading.controls.ttsPause')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handlePlaySpeech}
                  disabled={!documentText.trim()}
                >
                  <Play size={15} aria-hidden="true" />
                  <span>
                    {speechState === 'paused' ? t('reading.controls.ttsResume') : t('reading.controls.ttsPlay')}
                  </span>
                </button>
              )}

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleStopSpeech}
                disabled={speechState === 'idle'}
              >
                <Square size={14} aria-hidden="true" />
                <span>{t('reading.controls.ttsStop')}</span>
              </button>

              {paragraphs.length > 1 && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => speakParagraphAt(Math.max(0, activeParagraph - 1))}
                    disabled={activeParagraph <= 0}
                    aria-label="Previous paragraph"
                  >
                    <SkipBack size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => speakParagraphAt(Math.min(paragraphs.length - 1, activeParagraph + 1))}
                    disabled={activeParagraph >= paragraphs.length - 1}
                    aria-label="Next paragraph"
                  >
                    <SkipForward size={14} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="tts-speed-row">
              <label htmlFor="tts-speed" className="tts-speed-label">
                {t('reading.controls.ttsSpeed')}
              </label>
              <input
                id="tts-speed"
                type="range"
                min="0.75"
                max="1.5"
                step="0.25"
                value={speechRate}
                onChange={(e) => setSpeechRate(Number(e.target.value))}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
