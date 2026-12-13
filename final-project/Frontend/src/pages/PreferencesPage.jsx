import { useState } from "react";
import { AlertCircle, Check, RotateCcw, Save } from "lucide-react";
import { Card, PageHeader, Segmented, Slider, Switch } from "../components/Controls";
import { ColorModePicker, ThemePicker } from "../features/accessibility/ThemePicker";
import TextControls from "../features/accessibility/TextControls";
import FocusToggles from "../features/reader/FocusToggles";
import { usePrefs } from "../contexts/PreferencesContext";

export default function PreferencesPage() {
  const {
    prefs,
    update,
    reset,
    savePreferences,
    isAuthenticated,
    isDirty,
    loadingPrefs,
    saving,
    loadError,
    saveError,
    saveSuccess,
  } = usePrefs();
  const [confirm, setConfirm] = useState(false);

  const description = isAuthenticated
    ? "Your reading profile. Changes apply immediately and save to your account when you click Save."
    : "Your reading profile. Every change is saved automatically on this device.";

  return (
    <>
      <PageHeader title="User preferences" description={description}>
        {isAuthenticated ? (
          <>
            <span className={isDirty ? "text-body-secondary small" : "saved"} role="status">
              {loadingPrefs ? (
                "Loading..."
              ) : saving ? (
                "Saving..."
              ) : isDirty ? (
                "Unsaved changes"
              ) : (
                <>
                  <Check size={16} aria-hidden="true" /> {saveSuccess ? "Saved to account" : "Synced with account"}
                </>
              )}
            </span>
            <button type="button" className="btn btn-primary" disabled={saving || loadingPrefs || !isDirty} onClick={savePreferences}>
              <Save size={16} aria-hidden="true" /> {saving ? "Saving..." : "Save preferences"}
            </button>
          </>
        ) : (
          <span className="saved" role="status">
            <Check size={16} aria-hidden="true" /> Saved locally
          </span>
        )}
        {confirm ? (
          <>
            <button type="button" className="btn btn-danger" onClick={() => (reset(), setConfirm(false))}>
              Yes, reset everything
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-outline-secondary" onClick={() => setConfirm(true)}>
            <RotateCcw size={16} aria-hidden="true" /> Reset to default
          </button>
        )}
      </PageHeader>
      {(saveError || loadError) && (
        <p className="alert alert-danger mb-3" role="alert">
          <AlertCircle size={18} aria-hidden="true" /> {saveError || loadError}
        </p>
      )}
      <div className="two-col">
        <div className="vstack gap-3">
          <Card title="Appearance">
            <h3 className="mini-h">Preferred theme</h3>
            <ThemePicker />
            <h3 className="mini-h">Color mode</h3>
            <ColorModePicker />
          </Card>
          <Card title="Reading text">
            <TextControls />
            <div className="field">
              <label className="form-label mb-0" htmlFor="ff">Font family</label>
              <select id="ff" className="form-select" value={prefs.fontFamily} onChange={(e) => update({ fontFamily: e.target.value })}>
                <option value="default">Inter (default)</option>
                <option value="atkinson">Atkinson Hyperlegible</option>
                <option value="serif">Serif</option>
              </select>
            </div>
          </Card>
        </div>
        <div className="vstack gap-3">
          <Card title="Language and speed">
            <div className="field">
              <span className="field__label">Preferred language</span>
              <Segmented label="Preferred language" value={prefs.language} onChange={(v) => update({ language: v })} options={[{ value: "en", label: "English" }, { value: "ar", label: "العربية" }]} />
              <p className="field__hint">Switches the interface direction (left-to-right or right-to-left).</p>
            </div>
            <Slider label="Reading speed (read aloud)" min={0.5} max={2} step={0.25} value={prefs.readingSpeed} onChange={(v) => update({ readingSpeed: v })} format={(v) => `${v}x`} />
          </Card>
          <Card title="Custom accessibility">
            <div className="vstack gap-2">
              <Switch label="Larger buttons" description="Bigger touch targets." checked={prefs.largerButtons} onChange={(v) => update({ largerButtons: v })} />
              <Switch label="Simplified interface" description="Fewer panels and shortcuts." checked={prefs.simplified} onChange={(v) => update({ simplified: v })} />
            </div>
            <Slider label="Brightness" min={60} max={120} value={prefs.brightness} onChange={(v) => update({ brightness: v })} format={(v) => `${v}%`} />
          </Card>
          <Card title="Default focus tools">
            <FocusToggles />
          </Card>
        </div>
      </div>
    </>
  );
}
