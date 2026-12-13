import { useId } from "react";

export function Slider({ label, value, min, max, step = 1, onChange, format = (v) => v, hint }) {
  const id = useId();
  return (
    <div className="field">
      <div className="field__row">
        <label className="form-label mb-0" htmlFor={id}>{label}</label>
        <output htmlFor={id} className="field__value">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={String(format(value))}
        style={{ "--pct": `${((value - min) / (max - min)) * 100}%` }}
      />
      {hint && <p className="field__hint">{hint}</p>}
    </div>
  );
}

export function Switch({ label, description, checked, onChange, icon: Icon }) {
  const id = useId();
  return (
    <div className="switch-row">
      {Icon && (
        <span className="switch-row__icon" aria-hidden="true">
          <Icon size={18} />
        </span>
      )}
      <div className="switch-row__text">
        <span id={id} className="switch-row__label">
          {label}
        </span>
        {description && <span className="switch-row__desc">{description}</span>}
      </div>
      <button type="button" role="switch" aria-checked={checked} aria-labelledby={id} className="switch" onClick={() => onChange(!checked)}>
        <span className="switch__knob" />
        <span className="visually-hidden">{checked ? "On" : "Off"}</span>
      </button>
    </div>
  );
}

export function Segmented({ label, options, value, onChange }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={value === o.value ? "is-on" : ""} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Card({ title, subtitle, icon: Icon, children, className = "", actions }) {
  return (
    <section className={`card card-body ${className}`}>
      {(title || actions) && (
        <header className="card__head">
          {Icon && (
            <span className="card__icon" aria-hidden="true">
              <Icon size={18} />
            </span>
          )}
          <div>
            <h2 className="card__title">{title}</h2>
            {subtitle && <p className="card__sub">{subtitle}</p>}
          </div>
          {actions && <div className="card__actions">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, description, children }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="page-head__actions">{children}</div>}
    </div>
  );
}
