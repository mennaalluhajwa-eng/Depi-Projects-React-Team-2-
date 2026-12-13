import { memo, useMemo, useRef, useState } from "react";
import { bionicSplit, isArabic, sentenceRanges, tokenize } from "../../services/text";

const Paragraph = memo(function Paragraph({ text, bionic, matches, spoken }) {
  const ar = isArabic(text);
  const tokens = useMemo(() => tokenize(text), [text]);
  const sentence = useMemo(() => (spoken ? sentenceRanges(text).find((s) => spoken.charIndex >= s.start && spoken.charIndex < s.end) : null), [text, spoken]);
  const plain = !bionic && !matches.length && !spoken;
  return (
    <>
      {plain
        ? text
        : tokens.map((t, i) => {
            const m = matches.find((x) => t.start < x.end && t.end > x.start);
            const word = spoken && spoken.charIndex >= t.start && spoken.charIndex < t.end;
            const inSentence = sentence && t.start >= sentence.start && t.end <= sentence.end;
            const [head, tail] = bionic && !ar ? bionicSplit(t.text) : [null, t.text];
            let node = head ? (
              <>
                <b className="bionic">{head}</b>
                {tail}
              </>
            ) : (
              t.text
            );
            if (m) node = <mark className={m.active ? "hit hit--active" : "hit"}>{node}</mark>;
            const cls = word ? "w w--now" : inSentence ? "w w--sentence" : "";
            return (
              <span key={i}>
                {cls ? <span className={cls}>{node}</span> : node}
                {i < tokens.length - 1 ? (inSentence && !word ? <span className="w--sentence"> </span> : " ") : ""}
              </span>
            );
          })}
    </>
  );
});

/**
 * Customizable reading surface. Applies the user's text settings (via CSS variables)
 * plus the focus tools: bionic, line, ruler, paragraph focus and dim surroundings.
 */
export default function ReaderText({ paragraphs, modes, matches = {}, speech, fixedY, fixedActive, className = "", label = "Document text" }) {
  const inner = useRef(null);
  const [y, setY] = useState(fixedY ?? 90);
  const [active, setActive] = useState(fixedActive ?? 0);
  const speaking = speech && speech.status !== "idle" && speech.para >= 0;
  const current = fixedActive ?? (speaking ? speech.para : active);
  const frozen = fixedY != null;
  const stepper = modes.paragraph || modes.dim;
  const mover = modes.line || modes.ruler;

  const track = (e) => {
    if (frozen || !mover) return;
    setY(e.clientY - inner.current.getBoundingClientRect().top);
  };
  const onKeyDown = (e) => {
    if (frozen || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    if (!stepper && !mover) return;
    e.preventDefault();
    const dir = e.key === "ArrowDown" ? 1 : -1;
    if (mover) {
      const lh = parseFloat(getComputedStyle(inner.current).lineHeight) || 30;
      setY((v) => Math.max(lh / 2, v + dir * lh));
    }
    if (stepper) setActive((a) => Math.min(Math.max(a + dir, 0), paragraphs.length - 1));
  };

  const focusOn = modes.paragraph || modes.dim;
  return (
    <div className={`reader-text ${className}`} tabIndex={frozen ? -1 : 0} role="region" aria-label={label} onPointerMove={track} onPointerDown={track} onKeyDown={onKeyDown}>
      <div className="reader-text__inner" ref={inner}>
        {paragraphs.map((p, i) => {
          const cls = ["para"];
          if (focusOn && i === current) cls.push("para--current");
          if (modes.dim && i !== current) cls.push("para--dim");
          const spoken = speaking && speech.para === i ? speech : null;
          return (
            <p
              key={i}
              data-para={i}
              className={cls.join(" ")}
              lang={isArabic(p) ? "ar" : "en"}
              dir="auto"
              onClick={() => !frozen && setActive(i)}
              onPointerEnter={(e) => !frozen && e.pointerType === "mouse" && focusOn && setActive(i)}
            >
              <Paragraph text={p} bionic={modes.bionic} matches={matches[i] || []} spoken={spoken} />
            </p>
          );
        })}
        {modes.line && <div className="focus-line" style={{ top: y }} aria-hidden="true" />}
        {modes.ruler && <div className="focus-ruler" style={{ top: y }} aria-hidden="true" />}
      </div>
    </div>
  );
}
