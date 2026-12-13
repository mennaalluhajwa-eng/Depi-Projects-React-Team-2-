import { Switch } from "../../components/Controls";
import { usePrefs } from "../../contexts/PreferencesContext";
import { FOCUS_MODES } from "./focusModes";

export default function FocusToggles() {
  const { prefs, toggleFocus } = usePrefs();
  return (
    <div className="vstack gap-2">
      {FOCUS_MODES.map((m) => (
        <Switch key={m.key} icon={m.icon} label={m.name} description={m.desc} checked={prefs.focus[m.key]} onChange={() => toggleFocus(m.key)} />
      ))}
    </div>
  );
}
