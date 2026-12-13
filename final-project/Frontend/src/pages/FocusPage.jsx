import { Card, PageHeader } from "../components/Controls";
import ReaderText from "../features/reader/ReaderText";
import FocusToggles from "../features/reader/FocusToggles";
import { FOCUS_MODES } from "../features/reader/focusModes";
import TextControls from "../features/accessibility/TextControls";
import { usePrefs } from "../contexts/PreferencesContext";
import { SAMPLE_DOCS } from "../services/sampleDocs";

const SAMPLE = SAMPLE_DOCS[0].pages[1].paragraphs;
const OFF = { bionic: false, line: false, ruler: false, paragraph: false, dim: false };

export default function FocusPage() {
  const { prefs, update } = usePrefs();
  const on = Object.values(prefs.focus).some(Boolean);
  return (
    <>
      <PageHeader title="Focus reading tools" description="Combine tools to match how you concentrate. Move your pointer or use the up and down arrow keys inside the text.">
        <button type="button" className="btn btn-outline-secondary" disabled={!on} onClick={() => update({ focus: OFF })}>
          Turn all off
        </button>
      </PageHeader>

      <div className="focus-layout">
        <Card title="Try it" subtitle="Click the text, then use the arrow keys, or move your pointer.">
          <ReaderText paragraphs={SAMPLE} modes={prefs.focus} className="reader-text--playground" label="Focus tools playground" />
        </Card>
        <div className="vstack gap-3">
          <Card title="Modes">
            <FocusToggles />
          </Card>
          <Card title="Text">
            <TextControls />
          </Card>
        </div>
      </div>

      <section className="block" aria-labelledby="ex-h">
        <h2 id="ex-h" className="block__title">
          What each mode looks like
        </h2>
        <div className="example-grid">
          {FOCUS_MODES.map((m) => (
            <article key={m.key} className="example">
              <div className="example__preview">
                <ReaderText paragraphs={SAMPLE} modes={{ ...OFF, [m.key]: true }} fixedY={m.key === "ruler" ? 78 : 64} fixedActive={1} className="reader-text--mini" label={`${m.name} example`} />
              </div>
              <h3>
                <m.icon size={18} aria-hidden="true" /> {m.name}
              </h3>
              <p>{m.desc}</p>
              <button type="button" className={`btn btn-sm ${prefs.focus[m.key] ? "btn-tonal" : "btn-outline-secondary"}`} aria-pressed={prefs.focus[m.key]} onClick={() => update({ focus: { ...prefs.focus, [m.key]: !prefs.focus[m.key] } })}>
                {prefs.focus[m.key] ? "Turn off" : "Turn on"}
              </button>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
