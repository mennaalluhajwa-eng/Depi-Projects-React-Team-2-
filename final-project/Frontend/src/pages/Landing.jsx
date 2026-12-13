import { Link } from "react-router-dom";
import { Type, Focus, Headphones, Sparkles, Palette, Languages, Upload, SlidersHorizontal, BookOpen, Eye, Brain, Ear, Users, ArrowRight, Sun, Moon } from "lucide-react";
import Logo from "../components/Logo";
import { usePrefs } from "../contexts/PreferencesContext";

const FEATURES = [
  { icon: Type, title: "Customizable text", text: "Tune font size, line spacing and letter spacing until reading feels effortless." },
  { icon: Focus, title: "Focus tools", text: "Bionic reading, a focus line, a reading ruler and paragraph focus keep your place." },
  { icon: Headphones, title: "Read aloud", text: "Listen in English or Arabic with the current word and sentence highlighted." },
  { icon: Sparkles, title: "Clarity AI side panel", text: "Try local demo actions for summaries, key points and more. No AI model is connected." },
  { icon: Palette, title: "Color-safe themes", text: "Dark, high contrast and palettes for protanopia, deuteranopia and tritanopia." },
  { icon: Languages, title: "Arabic and English", text: "Full right-to-left support throughout the interface and the text." },
];
const STEPS = [
  { icon: Upload, title: "Add your content", text: "Upload a PDF or TXT file, import a web page, or paste your own text." },
  { icon: SlidersHorizontal, title: "Shape the experience", text: "Pick a theme, adjust the text and switch on the focus tools you need." },
  { icon: BookOpen, title: "Read, listen, ask", text: "Read side by side with the original, hear it aloud, or ask the assistant." },
];
const BENEFITS = [
  { icon: Eye, title: "Low vision", text: "Large text, strong contrast and brightness control." },
  { icon: Palette, title: "Color blindness", text: "Palettes tested for three types of color vision deficiency." },
  { icon: Brain, title: "ADHD and focus", text: "Tools that narrow attention to one line or paragraph." },
  { icon: Users, title: "Older readers", text: "Larger buttons and a simplified interface option." },
  { icon: Ear, title: "Listeners", text: "Natural read-aloud with synchronized highlighting." },
];

export default function Landing() {
  const { prefs, update, t } = usePrefs();
  const dark = prefs.theme === "dark";
  return (
    <div className="landing">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <header className="l-nav">
        <div className="container l-nav__inner">
          <Logo />
          <nav aria-label="Main" className="l-nav__links">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#benefits">Accessibility</a>
          </nav>
          <div className="l-nav__actions">
            <button type="button" className="icon-btn" onClick={() => update({ theme: dark ? "light" : "dark" })} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => update({ language: prefs.language === "en" ? "ar" : "en" })}>
              {prefs.language === "en" ? "العربية" : "English"}
            </button>
            <Link to="/login" className="btn btn-outline-secondary btn-sm">
              {t("cta.login")}
            </Link>
            <Link to="/signup" className="btn btn-primary btn-sm">
              {t("cta.start")}
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero container">
          <div className="hero__copy">
            <span className="eyebrow">{t("tagline")}</span>
            <h1>{t("hero.title")}</h1>
            <p className="lead">{t("hero.sub")}</p>
            <div className="hero__cta">
              <Link to="/signup" className="btn btn-primary btn-lg">
                {t("cta.start")} <ArrowRight size={18} aria-hidden="true" className="flip-rtl" />
              </Link>
              <Link to="/app/reader" className="btn btn-outline-secondary btn-lg">
                Try the Smart Reader
              </Link>
            </div>
          </div>
          <div className="hero__visual" aria-hidden="true">
            <div className="mock">
              <div className="mock__bar">
                <i />
                <i />
                <i />
              </div>
              <div className="mock__body">
                <div className="mock__pdf">
                  <b />
                  <u />
                  <u />
                  <u style={{ width: "70%" }} />
                  <u />
                  <u style={{ width: "55%" }} />
                </div>
                <div className="mock__text">
                  <p>
                    <b>Rea</b>ding <b>sho</b>uld <b>ada</b>pt <b>to</b> <b>the</b> reader.
                  </p>
                  <p className="mock__focus">
                    <b>Foc</b>us <b>on</b> one <b>li</b>ne <b>at</b> a <b>ti</b>me.
                  </p>
                  <p className="mock__dim">Everything else fades away.</p>
                </div>
              </div>
              <div className="mock__player">
                <span className="mock__play" />
                <span className="mock__wave" />
                <span>1.0x</span>
              </div>
            </div>
            <div className="float-card">
              <Sparkles size={16} /> Summarized in 3 key points
            </div>
          </div>
        </section>

        <section id="features" className="section container">
          <div className="section__head">
            <h2>Everything you need to read comfortably</h2>
            <p>Powerful tools, presented simply.</p>
          </div>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="col">
                <article className="feature h-100">
                  <span className="feature__icon">
                    <f.icon size={22} aria-hidden="true" />
                  </span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              </div>
            ))}
          </div>
        </section>

        <section id="how" className="section section--tint">
          <div className="container">
            <div className="section__head">
              <h2>How it works</h2>
              <p>Three steps from document to clarity.</p>
            </div>
            <ol className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4 steps list-unstyled">
              {STEPS.map((s, i) => (
                <li key={s.title} className="col">
                  <div className="step h-100">
                    <span className="step__num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="benefits" className="section container">
          <div className="section__head">
            <h2>Designed for different ways of reading</h2>
            <p>Built around WCAG principles: keyboard access, visible focus and strong contrast.</p>
          </div>
          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-5 g-3">
            {BENEFITS.map((b) => (
              <div key={b.title} className="col">
                <article className="benefit h-100">
                  <b.icon size={24} aria-hidden="true" />
                  <h3>{b.title}</h3>
                  <p>{b.text}</p>
                </article>
              </div>
            ))}
          </div>
        </section>

        <section className="container">
          <div className="cta">
            <h2>Ready to read your way?</h2>
            <p>Open the reader with a sample document, no account required.</p>
            <Link to="/app/reader" className="btn btn-light btn-lg">
              Open the Smart Reader
            </Link>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <Logo />
          <p>{t("tagline")}</p>
          <nav aria-label="Footer">
            <Link to="/login">Log in</Link>
            <Link to="/signup">Sign up</Link>
            <Link to="/app/accessibility">Accessibility</Link>
          </nav>
          <small>© {new Date().getFullYear()} Clarity Studio</small>
        </div>
      </footer>
    </div>
  );
}
