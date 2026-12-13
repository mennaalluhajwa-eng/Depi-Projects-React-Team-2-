import { Sun, Maximize2, LayoutTemplate, Type, Save, Check, AlertCircle } from "lucide-react";
import { Card, PageHeader, Slider, Switch } from "../components/Controls";
import { ColorModePicker, ThemePicker } from "../features/accessibility/ThemePicker";
import TextControls from "../features/accessibility/TextControls";
import ReaderText from "../features/reader/ReaderText";
import { usePrefs } from "../contexts/PreferencesContext";
import { SAMPLE_DOCS } from "../services/sampleDocs";

const SAMPLE = SAMPLE_DOCS[0].pages[0].paragraphs;

export default function AccessibilityPage() {
  const { prefs, update, reset, savePreferences, isAuthenticated, isDirty, saving, saveError, saveSuccess } = usePrefs();
  return (
    <>
      <PageHeader
        title="Accessibility settings"
        description={
          isAuthenticated
            ? "Changes apply instantly across the whole app. Click Save to keep them on your account."
            : "Changes apply instantly across the whole app and are saved on this device."
        }
      >
        {isAuthenticated && saveSuccess && !isDirty && (
          <span className="saved" role="status">
            <Check size={16} aria-hidden="true" /> Saved
          </span>
        )}
        {isAuthenticated && isDirty && (
          <button type="button" className="btn btn-primary" disabled={saving} onClick={savePreferences}>
            <Save size={16} aria-hidden="true" /> {saving ? "Saving..." : "Save preferences"}
          </button>
        )}
        <button type="button" className="btn btn-outline-secondary" onClick={reset}>
          Reset to default
        </button>
      </PageHeader>
      {saveError && (
        <p className="alert alert-danger mb-3" role="alert">
          <AlertCircle size={18} aria-hidden="true" /> {saveError}
        </p>
      )}
      <div className="settings-grid">
        <div className="vstack gap-3">
          <Card title="Theme" subtitle="Light, dark and two contrast levels" icon={Sun}>
            <ThemePicker />
          </Card>
          <Card title="Color vision" subtitle="Palettes that avoid confusable color pairs. Status is also shown with icons and text." icon={Sun}>
            <ColorModePicker />
          </Card>
          <Card title="Brightness" icon={Sun}>
            <Slider label="Screen brightness" min={60} max={120} value={prefs.brightness} onChange={(v) => update({ brightness: v })} format={(v) => `${v}%`} />
          </Card>
          <Card title="Text" subtitle="Used in the reader, the audio view and the preview" icon={Type}>
            <TextControls />
            <Slider label="Interface text size" min={90} max={150} step={5} value={prefs.uiScale} onChange={(v) => update({ uiScale: v })} format={(v) => `${v}%`} hint="Scales menus, buttons and labels." />
          </Card>
          <Card title="Interface" icon={LayoutTemplate}>
            <div className="vstack gap-2">
              <Switch icon={Maximize2} label="Larger buttons" description="Bigger touch targets and more padding." checked={prefs.largerButtons} onChange={(v) => update({ largerButtons: v })} />
              <Switch icon={LayoutTemplate} label="Simplified interface" description="Hides secondary panels and advanced navigation." checked={prefs.simplified} onChange={(v) => update({ simplified: v })} />
            </div>
          </Card>
        </div>
        <aside className="sticky" aria-label="Live preview">
          <Card title="Live preview" subtitle="Your current settings applied to sample text">
            <ReaderText paragraphs={SAMPLE} modes={prefs.focus} className="reader-text--preview" label="Preview text" />
          </Card>
        </aside>
      </div>
    </>
  );
}
