const NA = "—";

export const isNum = (v) => typeof v === "number" && Number.isFinite(v);

export function fmt(v, d = 2) {
  if (!isNum(v)) return NA;
  return v.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
}

/** Compact Indian-style magnitude: crore and lakh. */
export function big(v) {
  if (!isNum(v)) return NA;
  const a = Math.abs(v);
  if (a >= 1e7) return `${fmt(v / 1e7, a >= 1e9 ? 0 : 2)} Cr`;
  if (a >= 1e5) return `${fmt(v / 1e5)} L`;
  return fmt(v, 0);
}

/** "2026-06-05" or a Date to "05 Jun 2026". */
export function day(v) {
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? NA : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

/** Ratio (0.123) to "12.30%". */
export function pct(v) {
  return isNum(v) ? `${(v * 100).toFixed(2)}%` : NA;
}

/** Already-a-percent number (1.234) to "+1.23%". */
export function signedPct(v, d = 2) {
  if (!isNum(v)) return NA;
  return `${v > 0 ? "+" : ""}${v.toFixed(d)}%`;
}

export function signed(v, d = 2) {
  if (!isNum(v)) return NA;
  return `${v > 0 ? "+" : ""}${fmt(v, d)}`;
}

/** "up" | "down" | "flat" for colouring. */
export function tone(v) {
  if (!isNum(v) || v === 0) return "flat";
  return v > 0 ? "up" : "down";
}

export function shortSymbol(s) {
  return String(s || "").replace(/\.(NS|BO)$/, "").replace(/^\^/, "");
}

/** "12s ago", "3m ago", "2h ago" from an ISO timestamp. */
export function ago(iso, now = Date.now()) {
  const t = Date.parse(iso || "");
  if (Number.isNaN(t)) return NA;
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}


const SOURCES = {
  yahoo: { label: "Yahoo", tip: "Yahoo Finance — may be delayed" },
};

export function describeSource(source) {
  return SOURCES[source] || { label: source || "—", tip: "Unknown data source" };
}

/** Plain-English market session label for NSE (IST, Mon–Fri 09:15–15:30). */
export function nseSession(date = new Date()) {
  const ist = new Date(date.getTime() + (date.getTimezoneOffset() + 330) * 60000);
  const day = ist.getDay();
  const mins = ist.getHours() * 60 + ist.getMinutes();
  if (day === 0 || day === 6) return { open: false, label: "Closed (weekend)" };
  if (mins < 9 * 60) return { open: false, label: "Closed (opens 9:15 IST)" };
  if (mins < 9 * 60 + 15) return { open: false, label: "Pre-open" };
  if (mins <= 15 * 60 + 30) return { open: true, label: "Open" };
  return { open: false, label: "Closed (after hours)" };
}
