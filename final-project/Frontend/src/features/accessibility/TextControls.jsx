import { Slider } from "../../components/Controls";
import { usePrefs } from "../../contexts/PreferencesContext";

// Font size, line spacing and letter spacing: shared by reader, settings and preferences.
export default function TextControls() {
  const { prefs, update } = usePrefs();
  return (
    <>
      <Slider label="Font size" min={14} max={36} value={prefs.fontSize} onChange={(v) => update({ fontSize: v })} format={(v) => `${v}px`} />
      <Slider label="Line spacing" min={1.2} max={2.6} step={0.1} value={prefs.lineHeight} onChange={(v) => update({ lineHeight: Number(v.toFixed(1)) })} format={(v) => v.toFixed(1)} />
      <Slider label="Letter spacing" min={0} max={0.2} step={0.01} value={prefs.letterSpacing} onChange={(v) => update({ letterSpacing: Number(v.toFixed(2)) })} format={(v) => `${v.toFixed(2)} em`} hint="Letter spacing is not applied to Arabic text, to keep letters joined." />
    </>
  );
}
