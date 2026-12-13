import { Play, Pause, Square, SkipBack, SkipForward, Volume2, AlertTriangle } from "lucide-react";
import { usePrefs } from "../../contexts/PreferencesContext";
import { Segmented } from "../../components/Controls";

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

export default function TtsPlayer({ speech, lang, onLang, total, compact = false }) {
  const { prefs, update, setVoice } = usePrefs();
  const { status, para, supported, voices, error } = speech;
  const canPlay = supported && total > 0;
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  const mainLabel = status === "playing" ? "Pause" : status === "paused" ? "Resume" : "Play";
  const MainIcon = status === "playing" ? Pause : Play;

  return (
    <section className={`player ${compact ? "player--compact" : ""}`} aria-label="Text to speech player">
      {!supported && (
        <p className="alert alert-warning" role="alert">
          <AlertTriangle size={18} aria-hidden="true" /> Your browser does not support the Web Speech API, so read-aloud is unavailable.
        </p>
      )}
      {error && <p className="alert alert-warning" role="alert">{error}</p>}
      <div className="player__main">
        <div className="player__buttons">
          <button type="button" className="icon-btn" onClick={speech.prev} disabled={!canPlay || para <= 0} aria-label="Previous paragraph">
            <SkipBack size={20} />
          </button>
          <button type="button" className="btn btn-primary player__play" onClick={status === "playing" ? speech.pause : speech.play} disabled={!canPlay}>
            <MainIcon size={18} aria-hidden="true" /> {mainLabel}
          </button>
          <button type="button" className="icon-btn" onClick={speech.stop} disabled={!supported || status === "idle"} aria-label="Stop">
            <Square size={18} />
          </button>
          <button type="button" className="icon-btn" onClick={speech.next} disabled={!canPlay || para >= total - 1} aria-label="Next paragraph">
            <SkipForward size={20} />
          </button>
        </div>
        <p className="player__status" role="status" aria-live="polite">
          <Volume2 size={16} aria-hidden="true" />
          {status === "idle" ? (total ? "Ready" : "No text to read on this page") : `${status === "paused" ? "Paused" : "Reading"} paragraph ${para + 1} of ${total}`}
        </p>
      </div>
      <div className="player__settings">
        <div className="field">
          <span className="field__label">Language</span>
          <Segmented label="Speech language" value={lang} onChange={onLang} options={[{ value: "en", label: "English" }, { value: "ar", label: "العربية" }]} />
        </div>
        <div className="field">
          <label className="form-label mb-0" htmlFor="tts-voice">Voice</label>
          <select id="tts-voice" className="form-select" value={prefs.voices[lang]} onChange={(e) => setVoice(lang, e.target.value)}>
            <option value="">{langVoices.length ? "Default voice" : "No voices found for this language"}</option>
            {langVoices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="form-label mb-0" htmlFor="tts-rate">Speed</label>
          <select id="tts-rate" className="form-select" value={prefs.readingSpeed} onChange={(e) => update({ readingSpeed: Number(e.target.value) })}>
            {RATES.map((r) => (
              <option key={r} value={r}>
                {r}x
              </option>
            ))}
          </select>
        </div>
      </div>
      {supported && lang === "ar" && !langVoices.length && <p className="field__hint">No Arabic voice is installed on this device. Install one in your system settings to hear Arabic.</p>}
    </section>
  );
}
