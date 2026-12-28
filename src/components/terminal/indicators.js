export function sma(values, n) {
  return values.map((_, i) => {
    if (i < n - 1) return null;
    let s = 0;
    for (let j = i - n + 1; j <= i; j++) s += values[j];
    return s / n;
  });
}

export function ema(values, n) {
  const k = 2 / (n + 1);
  const out = [];
  let prev = null;
  values.forEach((v, i) => {
    if (i < n - 1) return out.push(null);
    prev = prev === null ? values.slice(0, n).reduce((a, b) => a + b, 0) / n : v * k + prev * (1 - k);
    out.push(prev);
  });
  return out;
}

export function rsi(values, n = 14) {
  const out = values.map(() => null);
  if (values.length <= n) return out;
  let g = 0;
  let l = 0;
  for (let i = 1; i <= n; i++) {
    const d = values[i] - values[i - 1];
    if (d >= 0) g += d;
    else l -= d;
  }
  g /= n;
  l /= n;
  out[n] = l === 0 ? 100 : 100 - 100 / (1 + g / l);
  for (let i = n + 1; i < values.length; i++) {
    const d = values[i] - values[i - 1];
    g = (g * (n - 1) + Math.max(d, 0)) / n;
    l = (l * (n - 1) + Math.max(-d, 0)) / n;
    out[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l);
  }
  return out;
}

export function macd(values) {
  const e12 = ema(values, 12);
  const e26 = ema(values, 26);
  const line = values.map((_, i) => (e12[i] != null && e26[i] != null ? e12[i] - e26[i] : null));
  const compact = line.filter((v) => v != null);
  const sigC = ema(compact, 9);
  let c = 0;
  const signal = line.map((v) => (v == null ? null : sigC[c++]));
  const hist = line.map((v, i) => (v != null && signal[i] != null ? v - signal[i] : null));
  return { line, signal, hist };
}

export function bollinger(values, n = 20, k = 2) {
  const mid = sma(values, n);
  return values.map((_, i) => {
    if (mid[i] == null) return null;
    let s = 0;
    for (let j = i - n + 1; j <= i; j++) s += (values[j] - mid[i]) ** 2;
    const sd = Math.sqrt(s / n);
    return { mid: mid[i], upper: mid[i] + k * sd, lower: mid[i] - k * sd };
  });
}

/** Rebase a close series to 100 for comparing two symbols on one axis. */
export function rebase(candles) {
  if (!candles.length) return [];
  const base = candles[0].close;
  return candles.map((c) => ({ time: c.time, value: (c.close / base) * 100 }));
}

/** Keep only points whose time exists in `times` (compare series alignment). */
export function alignTo(series, times) {
  const set = new Set(times);
  return series.filter((p) => set.has(p.time));
}
