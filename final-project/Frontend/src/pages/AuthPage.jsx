import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import Logo from "../components/Logo";
import { useAuth } from "../contexts/AuthContext";
import { usePrefs } from "../contexts/PreferencesContext";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthPage({ mode }) {
  const signup = mode === "signup";
  const nav = useNavigate();
  const { isAuthenticated, login, register } = useAuth();
  const { prefs } = usePrefs();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setErrors({});
    setSubmitError("");
  }, [mode]);

  if (isAuthenticated) return <Navigate to="/app" replace />;

  const set = (k) => (e) => {
    const val = e.target.value;
    setForm((f) => ({ ...f, [k]: val }));
    setErrors((prev) => (prev[k] ? { ...prev, [k]: undefined } : prev));
    if (submitError) setSubmitError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const err = {};
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    if (signup && !name) err.name = "Please enter your name.";
    if (!EMAIL_RE.test(email)) err.email = "Enter a valid email address.";
    if (form.password.length < 8) err.password = "Password must be at least 8 characters.";
    setErrors(err);
    setSubmitError("");
    if (Object.keys(err).length) return;

    setBusy(true);
    try {
      if (signup) {
        await register({ name, email, password: form.password, preferences: prefs });
      } else {
        await login({ email, password: form.password });
      }
      nav("/app");
    } catch (error) {
      setSubmitError(error?.message || "Authentication failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const field = (id, label, type, extra = {}) => (
    <div className="field">
      <label className="form-label mb-0" htmlFor={id}>{label}</label>
      <input
        id={id}
        className={`form-control ${errors[id] ? "is-invalid" : ""}`}
        type={type}
        value={form[id]}
        onChange={set(id)}
        disabled={busy}
        aria-invalid={!!errors[id]}
        aria-describedby={errors[id] ? `${id}-err` : undefined}
        {...extra}
      />
      {errors[id] && (
        <p id={`${id}-err`} className="field__error" role="alert">
          <AlertCircle size={15} aria-hidden="true" /> {errors[id]}
        </p>
      )}
    </div>
  );

  return (
    <div className="auth">
      <div className="auth__aside">
        <Logo />
        <blockquote>
          <p>Reading should adapt to the reader, not the other way around.</p>
          <footer>Clarity Studio</footer>
        </blockquote>
      </div>
      <main className="auth__main" id="main">
        <form className="auth__card" onSubmit={submit} noValidate>
          <div className="auth__logo">
            <Logo />
          </div>
          <h1>{signup ? "Create your account" : "Welcome back"}</h1>
          <p className="text-body-secondary small">{signup ? "Start reading your way in under a minute." : "Log in to continue reading."}</p>
          {signup && field("name", "Full name", "text", { autoComplete: "name" })}
          {field("email", "Email", "email", { autoComplete: "email" })}
          {field("password", "Password", "password", { autoComplete: signup ? "new-password" : "current-password" })}
          {submitError && (
            <p className="alert alert-danger" role="alert">
              <AlertCircle size={18} aria-hidden="true" /> {submitError}
            </p>
          )}
          <button className="btn btn-primary w-100" disabled={busy}>
            {busy ? (signup ? "Creating account..." : "Logging in...") : (signup ? "Create account" : "Log in")}
          </button>
          <p className="auth__switch">
            {signup ? "Already have an account?" : "New to Clarity Studio?"} <Link to={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Sign up"}</Link>
          </p>
          <Link to="/app" className="auth__guest">
            Continue as guest
          </Link>
        </form>
      </main>
    </div>
  );
}
