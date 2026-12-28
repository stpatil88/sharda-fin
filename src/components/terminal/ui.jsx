import { useEffect, useState } from "react";
import { ago, describeSource, tone } from "./format";

/** Small pill showing where a panel's data came from and how fresh it is. */
export function SourceBadge({ source, asOf, fallbackReason, extras }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 15000);
    return () => clearInterval(t);
  }, []);
  if (!source) return null;
  const d = describeSource(source);
  const fresh = asOf ? ago(asOf) : null;
  const tip = [d.tip, extras ? `Extra fields: ${extras}` : null, fallbackReason ? `Fell back because: ${fallbackReason}` : null, asOf ? `Updated ${asOf}` : null]
    .filter(Boolean)
    .join(" · ");
  return (
    <span className={`src src-${source}`} title={tip} data-testid="source-badge">
      <i aria-hidden="true" />
      {d.label}
      {fallbackReason ? <b aria-label="used fallback">↩</b> : null}
      {fresh ? <em>{fresh}</em> : null}
    </span>
  );
}

export function Sparkline({ values, width = 44, height = 20, label }) {
  if (!values || values.length < 2) return <span className="spark-empty" style={{ width }} aria-hidden="true" />;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = width / (values.length - 1);
  const pts = values.map((v, i) => `${(i * step).toFixed(1)},${(height - 2 - ((v - min) / span) * (height - 4)).toFixed(1)}`);
  const t = tone(values[values.length - 1] - values[0]);
  const area = `0,${height} ${pts.join(" ")} ${width},${height}`;
  return (
    <svg className={`spark ${t}`} width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label || "trend"}>
      <polygon points={area} className="spark-fill" />
      <polyline points={pts.join(" ")} fill="none" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function Loading({ label = "Loading…", rows = 3 }) {
  return (
    <div className="state state-loading" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton" style={{ width: `${90 - i * 18}%` }} />
      ))}
    </div>
  );
}

export function Empty({ title, children, icon = "◌" }) {
  return (
    <div className="state state-empty">
      <div className="state-icon" aria-hidden="true">{icon}</div>
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  );
}

export function ErrorBox({ title = "Something went wrong", children, onRetry }) {
  return (
    <div className="state state-error" role="alert">
      <div className="state-icon" aria-hidden="true">!</div>
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {onRetry && (
        <button type="button" className="btn ghost sm" onClick={onRetry}>Try again</button>
      )}
    </div>
  );
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className={o.id === value ? "on" : ""}
          aria-pressed={o.id === value}
          title={o.tip}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
