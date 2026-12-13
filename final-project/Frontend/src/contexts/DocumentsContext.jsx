import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { SAMPLE_DOCS } from "../services/sampleDocs";

const Ctx = createContext(null);
export const useDocuments = () => useContext(Ctx);
const KEY = "clarity.docs.v1";
const ACT = "clarity.activity.v1";

const read = (k, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? fallback;
  } catch {
    return fallback;
  }
};

export function DocumentsProvider({ children }) {
  const [uploaded, setUploaded] = useState(() => read(KEY, []));
  const [activity, setActivity] = useState(() =>
    read(ACT, [{ id: "a0", text: "Sample documents were added to your library", at: Date.now() - 1000 * 60 * 5 }]),
  );

  useEffect(() => {
    // Object URLs do not survive a reload, so they are not persisted.
    const persist = uploaded.map(({ fileUrl, ...d }) => ({ ...d, needsReupload: d.type === "pdf" }));
    try {
      localStorage.setItem(KEY, JSON.stringify(persist));
      localStorage.setItem(ACT, JSON.stringify(activity.slice(0, 20)));
    } catch {
      /* storage full or unavailable */
    }
  }, [uploaded, activity]);

  const log = useCallback((text) => setActivity((a) => [{ id: crypto.randomUUID?.() || `a${Date.now()}-${Math.random()}`, text, at: Date.now() }, ...a].slice(0, 20)), []);
  const addDocument = useCallback(
    (doc) => {
      setUploaded((u) => [doc, ...u]);
      log(`Added "${doc.title}"`);
    },
    [log],
  );
  const docs = [...uploaded, ...SAMPLE_DOCS];

  return <Ctx.Provider value={{ docs, addDocument, activity, log }}>{children}</Ctx.Provider>;
}
