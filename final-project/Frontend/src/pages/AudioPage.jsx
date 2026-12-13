import { useMemo, useState } from "react";
import { Card, PageHeader } from "../components/Controls";
import TtsPlayer from "../features/audio/TtsPlayer";
import ReaderText from "../features/reader/ReaderText";
import useSpeech from "../hooks/useSpeech";
import { useDocuments } from "../contexts/DocumentsContext";
import { usePrefs } from "../contexts/PreferencesContext";

export default function AudioPage() {
  const { docs } = useDocuments();
  const { prefs } = usePrefs();
  const [docId, setDocId] = useState(docs[0].id);
  const doc = docs.find((d) => d.id === docId) || docs[0];
  const [lang, setLang] = useState(doc.lang);
  const paragraphs = useMemo(() => doc.pages.flatMap((p) => p.paragraphs), [doc]);
  const speech = useSpeech({ paragraphs, lang, rate: prefs.readingSpeed, voiceURI: prefs.voices[lang] });

  return (
    <>
      <PageHeader title="Audio player" description="Listen to a document. The current word and sentence are highlighted as it is read." />
      <div className="focus-layout">
        <div className="vstack gap-3">
          <Card>
            <div className="field">
              <label className="form-label mb-0" htmlFor="audio-doc">Document</label>
              <select
                id="audio-doc"
                className="form-select"
                value={doc.id}
                onChange={(e) => {
                  const d = docs.find((x) => x.id === e.target.value);
                  setDocId(d.id);
                  setLang(d.lang);
                }}
              >
                {docs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>
          </Card>
          <TtsPlayer speech={speech} lang={lang} onLang={setLang} total={paragraphs.length} />
          <p className="field__hint">Tip: choose the language that matches the text. Highlighting needs a voice that reports word positions; otherwise it is estimated.</p>
        </div>
        <Card title={doc.title}>
          <ReaderText paragraphs={paragraphs} modes={prefs.focus} speech={speech} className="reader-text--playground" label="Document text" />
        </Card>
      </div>
    </>
  );
}
