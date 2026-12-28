import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

export function readPref(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function usePref(key, fallback) {
  const [value, setValue] = useState(() => readPref(key, fallback));
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* private mode: preference just won't persist */
    }
    window.dispatchEvent(new CustomEvent("tb-pref", { detail: { key, value } }));
  }, [key, value]);
  useEffect(() => {
    const on = (e) => {
      if (e.detail.key === key) setValue((cur) => (JSON.stringify(cur) === JSON.stringify(e.detail.value) ? cur : e.detail.value));
    };
    window.addEventListener("tb-pref", on);
    return () => window.removeEventListener("tb-pref", on);
  }, [key]);
  return [value, setValue];
}

/** True while the site is in dark mode; charts redraw when it flips. */
export function useDarkMode() {
  return useSyncExternalStore(
    (onChange) => {
      const observer = new MutationObserver(onChange);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      return () => observer.disconnect();
    },
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
}

/** Chart colours resolved from the terminal's CSS variables. */
export function chartColors() {
  const s = getComputedStyle(document.querySelector(".tb"));
  const v = (n) => s.getPropertyValue(n).trim();
  return {
    bg: v("--chart-bg"), text: v("--text-2"), grid: v("--grid"), border: v("--line"),
    up: v("--up"), down: v("--down"), accent: v("--accent"), warn: v("--warn"),
    info: v("--info"), violet: v("--violet"), upSoft: v("--up-soft"), downSoft: v("--down-soft"),
  };
}
