import { useCallback, useEffect, useRef, useState } from "react";
import { tokenize } from "../services/text";

const supported = typeof window !== "undefined" && "speechSynthesis" in window;
const TAGS = { en: "en-US", ar: "ar-SA" };

export function useVoices() {
  const [voices, setVoices] = useState([]);
  useEffect(() => {
    if (!supported) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);
  return voices;
}

// Reads paragraphs with the Web Speech API and reports the spoken character position.
export default function useSpeech({ paragraphs, lang, rate, voiceURI }) {
  const voices = useVoices();
  const [state, setState] = useState({ status: "idle", para: -1, charIndex: -1 });
  const [error, setError] = useState("");
  const token = useRef(0);
  const timers = useRef([]);
  const latest = useRef({});
  latest.current = { paragraphs, lang, rate, voiceURI, voices, state };

  const clearTimers = () => {
    timers.current.forEach((t) => (clearTimeout(t), clearInterval(t)));
    timers.current = [];
  };

  const speak = useCallback((index) => {
    const { paragraphs: ps, lang: l, rate: r, voiceURI: uri, voices: vs } = latest.current;
    if (!supported || index < 0 || index >= ps.length) return;
    const my = ++token.current;
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();
    clearTimers();
    setError("");
    const u = new SpeechSynthesisUtterance(ps[index]);
    u.lang = TAGS[l];
    u.rate = r;
    const voice = vs.find((v) => v.voiceURI === uri && v.lang.toLowerCase().startsWith(l)) || vs.find((v) => v.lang.toLowerCase().startsWith(l));
    if (voice) u.voice = voice;
    let gotBoundary = false;
    u.onstart = () => {
      if (token.current !== my) return;
      setState({ status: "playing", para: index, charIndex: 0 });
      // Some voices never emit word boundaries; estimate progress instead.
      timers.current.push(
        setTimeout(() => {
          if (gotBoundary || token.current !== my) return;
          const toks = tokenize(ps[index]);
          if (!toks.length) return;
          let i = 0;
          timers.current.push(
            setInterval(() => {
              if (latest.current.state.status !== "playing") return;
              i = Math.min(i + 1, toks.length - 1);
              setState((s) => ({ ...s, charIndex: toks[i].start }));
            }, 400 / r),
          );
        }, 1200),
      );
    };
    u.onboundary = (e) => {
      if (token.current !== my) return;
      gotBoundary = true;
      setState((s) => ({ ...s, charIndex: e.charIndex }));
    };
    u.onend = () => {
      if (token.current !== my) return;
      clearTimers();
      if (index + 1 < ps.length) speak(index + 1);
      else setState({ status: "idle", para: -1, charIndex: -1 });
    };
    u.onerror = () => {
      if (token.current !== my) return;
      clearTimers();
      setState({ status: "idle", para: -1, charIndex: -1 });
      setError("Could not play audio. Check that a voice for this language is installed and available in your browser.");
    };
    setState({ status: "playing", para: index, charIndex: 0 });
    window.speechSynthesis.speak(u);
  }, []);

  const stop = useCallback(() => {
    token.current++;
    clearTimers();
    if (supported) window.speechSynthesis.cancel();
    setState({ status: "idle", para: -1, charIndex: -1 });
  }, []);

  const play = useCallback(() => {
    const s = latest.current.state;
    if (s.status === "paused") {
      window.speechSynthesis.resume();
      setState({ ...s, status: "playing" });
    } else speak(Math.max(0, s.para));
  }, [speak]);

  const pause = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.pause();
    setState((s) => ({ ...s, status: "paused" }));
  }, []);

  const jump = useCallback(
    (delta) => {
      const s = latest.current.state;
      const next = Math.min(Math.max((s.para < 0 ? 0 : s.para) + delta, 0), latest.current.paragraphs.length - 1);
      speak(next);
    },
    [speak],
  );

  // Restart the current paragraph when voice settings change mid-playback.
  useEffect(() => {
    if (latest.current.state.status === "playing") speak(latest.current.state.para);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rate, voiceURI, lang]);

  // Stop if the text changes (page switch) or the component unmounts.
  useEffect(() => {
    stop();
    setError("");
    return () => {
      token.current++;
      clearTimers();
      if (supported) window.speechSynthesis.cancel();
    };
  }, [paragraphs, stop]);

  return { supported, voices, error, ...state, play, pause, stop, next: () => jump(1), prev: () => jump(-1) };
}
