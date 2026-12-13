import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, Link } from "react-router-dom";
import { LayoutDashboard, Upload, BookOpen, Focus, Headphones, Accessibility, SlidersHorizontal, Menu, X, Sun, Moon, Languages, LogOut, UserRound } from "lucide-react";
import Logo from "./Logo";
import { usePrefs } from "../contexts/PreferencesContext";
import { useAuth } from "../contexts/AuthContext";

const NAV = [
  { to: "/app", end: true, key: "nav.dashboard", icon: LayoutDashboard },
  { to: "/app/upload", key: "nav.upload", icon: Upload },
  { to: "/app/reader", key: "nav.reader", icon: BookOpen },
  { to: "/app/focus", key: "nav.focus", icon: Focus, adv: true },
  { to: "/app/audio", key: "nav.audio", icon: Headphones, adv: true },
  { to: "/app/accessibility", key: "nav.accessibility", icon: Accessibility },
  { to: "/app/preferences", key: "nav.preferences", icon: SlidersHorizontal },
];

export default function AppShell() {
  const [open, setOpen] = useState(false);
  const { prefs, update, t } = usePrefs();
  const { user, signOut } = useAuth();
  const loc = useLocation();
  const flush = loc.pathname.startsWith("/app/reader");
  const dark = prefs.theme === "dark";

  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <aside id="sidebar" className="sidebar" data-open={open} aria-label="Primary">
        <div className="sidebar__top">
          <Logo to="/app" />
          <button type="button" className="icon-btn sidebar__close" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav>
          <ul className="side-nav">
            {NAV.map(({ to, end, key, icon: Icon, adv }) => (
              <li key={to} className={adv ? "adv" : ""}>
                <NavLink to={to} end={end} className="nav__link">
                  <Icon size={20} aria-hidden="true" />
                  <span>{t(key)}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="sidebar__bottom">
          <div className="user-chip">
            <span className="avatar" aria-hidden="true">
              {user?.name ? user.name[0].toUpperCase() : <UserRound size={18} />}
            </span>
            <div className="user-chip__text">
              <strong>{user ? user.name : "Guest"}</strong>
              <span>{user ? user.email : "Not signed in"}</span>
            </div>
            {user ? (
              <button type="button" className="icon-btn" onClick={signOut} aria-label="Sign out">
                <LogOut size={18} />
              </button>
            ) : (
              <Link to="/login" className="link-sm">
                {t("cta.login")}
              </Link>
            )}
          </div>
        </div>
      </aside>
      {open && <button type="button" className="scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}

      <div className="shell__main">
        <header className="topbar">
          <button type="button" className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="sidebar">
            <Menu size={22} />
          </button>
          <p className="topbar__tag">{t("tagline")}</p>
          <div className="topbar__actions">
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => update({ language: prefs.language === "en" ? "ar" : "en" })} aria-label="Switch interface language between English and Arabic">
              <Languages size={16} aria-hidden="true" />
              {prefs.language === "en" ? "العربية" : "English"}
            </button>
            <button type="button" className="icon-btn" onClick={() => update({ theme: dark ? "light" : "dark" })} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={dark}>
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>
        <main id="main" className={`main ${flush ? "main--flush" : ""}`} tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
