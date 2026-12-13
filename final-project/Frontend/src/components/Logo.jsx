import { Link } from "react-router-dom";

export function LogoMark({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="logo__mark">
      <rect width="32" height="32" rx="9" fill="var(--accent)" />
      <path d="M9 10.5h8.5M9 16h14M9 21.5h10" stroke="var(--on-accent)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="23" cy="10.5" r="2.2" fill="var(--on-accent)" />
    </svg>
  );
}

export default function Logo({ to = "/" }) {
  return (
    <Link to={to} className="logo" aria-label="Clarity Studio home">
      <LogoMark />
      <span>Clarity Studio</span>
    </Link>
  );
}
