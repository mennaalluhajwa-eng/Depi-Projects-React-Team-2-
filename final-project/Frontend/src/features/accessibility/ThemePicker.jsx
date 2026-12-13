import { Check } from "lucide-react";
import { usePrefs } from "../../contexts/PreferencesContext";

export const THEMES = [
  { id: "light", name: "Light", desc: "Soft, bright and calm", bg: "#f6f6fb", fg: "#1b1b2f", ac: "#5b3fd9" },
  { id: "dark", name: "Dark", desc: "Low glare for the evening", bg: "#0f0f1a", fg: "#ececf8", ac: "#a08bff" },
  { id: "contrast", name: "High contrast", desc: "Black on white, strong borders", bg: "#ffffff", fg: "#000000", ac: "#2a0fa0" },
  { id: "xcontrast", name: "Extra high contrast", desc: "Yellow on black, maximum clarity", bg: "#000000", fg: "#ffff00", ac: "#00ffff" },
];

export const COLOR_MODES = [
  { id: "default", name: "Standard colors", desc: "Original purple and blue palette", sw: ["#5b3fd9", "#2563eb", "#15803d"] },
  { id: "protanopia", name: "Protanopia", desc: "Reduced red sensitivity", sw: ["#0b5fb0", "#b35900", "#0072b2"] },
  { id: "deuteranopia", name: "Deuteranopia", desc: "Reduced green sensitivity", sw: ["#0b5fb0", "#b35900", "#0072b2"] },
  { id: "tritanopia", name: "Tritanopia", desc: "Reduced blue sensitivity", sw: ["#b3124f", "#00796b", "#c62828"] },
];

function Option({ selected, onSelect, name, desc, children }) {
  return (
    <button type="button" role="radio" aria-checked={selected} className={`option ${selected ? "is-on" : ""}`} onClick={onSelect}>
      {children}
      <span className="option__name">
        {name}
        {selected && <Check size={16} aria-hidden="true" />}
      </span>
      <span className="option__desc">{desc}</span>
    </button>
  );
}

export function ThemePicker() {
  const { prefs, update } = usePrefs();
  return (
    <div className="option-grid" role="radiogroup" aria-label="Theme">
      {THEMES.map((t) => (
        <Option key={t.id} selected={prefs.theme === t.id} onSelect={() => update({ theme: t.id })} name={t.name} desc={t.desc}>
          <span className="swatch" style={{ background: t.bg, color: t.fg, borderColor: t.fg }} aria-hidden="true">
            <i style={{ background: t.fg }} />
            <i style={{ background: t.fg, width: "60%" }} />
            <b style={{ background: t.ac }} />
          </span>
        </Option>
      ))}
    </div>
  );
}

export function ColorModePicker() {
  const { prefs, update } = usePrefs();
  return (
    <div className="option-grid" role="radiogroup" aria-label="Color vision mode">
      {COLOR_MODES.map((m) => (
        <Option key={m.id} selected={prefs.colorMode === m.id} onSelect={() => update({ colorMode: m.id })} name={m.name} desc={m.desc}>
          <span className="dots" aria-hidden="true">
            {m.sw.map((c) => (
              <i key={c} style={{ background: c }} />
            ))}
          </span>
        </Option>
      ))}
    </div>
  );
}
