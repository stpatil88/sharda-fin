import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api";
import MarketStrip from "./MarketStrip";
import PriceChart from "./PriceChart";
import TopMovers from "./TopMovers";
import { Empty, ErrorBox, Loading, Segmented, SourceBadge, Sparkline } from "./ui";
import { big, day, fmt, pct, shortSymbol, signed, signedPct, tone } from "./format";
import { hintFor, labelFor, renderValue } from "./fundamentals";
import { readPref, usePref } from "./prefs";
import { NIFTY100 } from "../../utils/nifty100";

const TIMEFRAMES = [
  { id: "1D", range: "1d", tip: "Today, 5-minute candles" },
  { id: "5D", range: "5d", tip: "Last 5 days, 15-minute candles" },
  { id: "1M", range: "1mo", tip: "Last month, hourly candles" },
  { id: "3M", range: "3mo", tip: "Last 3 months, daily candles" },
  { id: "6M", range: "6mo", tip: "Last 6 months, daily candles" },
  { id: "1Y", range: "1y", tip: "Last year, daily candles" },
  { id: "5Y", range: "5y", tip: "Last 5 years, weekly candles" },
];
const DEFAULT_WATCH = ["RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK", "SBIN", "ITC", "LT"];

function Stat({ label, value, tone: t, hint }) {
  return (
    <div className="stat" title={hint || label}>
      <span className="k">{label}</span>
      <span className={`v num ${t || ""}`}>{value}</span>
    </div>
  );
}

function Panel({ title, right, children, className = "" }) {
  return (
    <section className={`panel ${className}`}>
      {(title || right) && (
        <header className="panel-h">
          <h2>{title}</h2>
          <div className="panel-r">{right}</div>
        </header>
      )}
      {children}
    </section>
  );
}

function Watchlist({ symbol, onPick, watch, setWatch, searchRef }) {
  const [filter, setFilter] = useState("");
  const [rows, setRows] = useState({});
  const [state, setState] = useState("loading");

  const load = useCallback(() => {
    if (!watch.length) return setState("ready");
    api.watch(watch).then((r) => {
      setRows(Object.fromEntries((r.items || []).map((i) => [shortSymbol(i.symbol), i])));
      setState("ready");
    }).catch(() => setState("error"));
  }, [watch]);

  useEffect(() => {
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, [load]);

  const f = filter.trim().toUpperCase();
  const list = f ? NIFTY100.filter((s) => s.includes(f)).slice(0, 40) : watch;
  const inWatch = watch.includes(symbol);

  return (
    <aside className="panel watch" aria-label="Watchlist">
      <header className="panel-h">
        <h2 title="Prices here are the latest daily price with a 30-day trend (Yahoo). Open a stock for its full quote.">Watchlist</h2>
        <button
          type="button"
          className="btn ghost sm"
          title="Add or remove the open stock from your watchlist (saved in this browser)"
          onClick={() => setWatch((w) => (w.includes(symbol) ? w.filter((x) => x !== symbol) : [...w, symbol]))}
        >
          {inWatch ? "★ Remove" : "☆ Add"} {symbol}
        </button>
      </header>
      <input
        ref={searchRef}
        className="input"
        placeholder="Search Nifty 100  ( / )"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        aria-label="Search Nifty 100 symbols"
        onKeyDown={(e) => {
          if (e.key === "Enter" && list[0]) { onPick(list[0]); setFilter(""); }
          if (e.key === "Escape") setFilter("");
        }}
      />
      {state === "error" && <ErrorBox title="Prices unavailable" onRetry={load}>Could not load watchlist prices.</ErrorBox>}
      {state === "loading" && <Loading rows={5} />}
      {state === "ready" && !list.length && (
        <Empty title={f ? "No match" : "Your watchlist is empty"}>
          {f ? "Try a different name." : "Open a stock and press Add to track it here."}
        </Empty>
      )}
      {!f && list.length > 0 && (
        <div className="thead wl-row" aria-hidden="true">
          <span>Symbol</span><span>30 days</span><span>Price</span><span>Change</span>
        </div>
      )}
      <ul className="wl">
        {list.map((s) => {
          const r = rows[s];
          return (
            <li key={s}>
              <button type="button" className={s === symbol ? "on" : ""} onClick={() => { onPick(s); setFilter(""); }} aria-current={s === symbol ? "true" : undefined}>
                <span className="wl-s">{s}</span>
                {!f && r && !r.error ? (
                  <>
                    <Sparkline values={r.spark} label={`${s} last 30 days`} />
                    <span className="wl-p num">{fmt(r.price)}</span>
                    <span className={`wl-c num ${tone(r.changePercent)}`}>{signedPct(r.changePercent, 2)}</span>
                  </>
                ) : (!f && r?.error ? <span className="muted wl-p" title={r.error}>n/a</span> : null)}
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

export default function Terminal() {
  const [symbol, setSymbolState] = useState(() => String(readPref("tb_symbol", "RELIANCE")).toUpperCase());
  const [watch, setWatch] = usePref("tm_watch", DEFAULT_WATCH);
  const [wlWidth, setWlWidth] = usePref("tb_wl_width", 290);
  const [wlOpen, setWlOpen] = usePref("tb_wl_open", true);
  const [tfId, setTfId] = usePref("tb_tf", "6M");
  const tf = TIMEFRAMES.find((t) => t.id === tfId) || TIMEFRAMES[4];
  const [mode, setMode] = usePref("tb_mode", "candles");
  const [overlays, setOverlays] = usePref("tb_overlays", { sma20: true, sma50: false, ema21: false, bb: false });
  const [panel, setPanel] = usePref("tb_panel", "rsi");
  const [compareInput, setCompareInput] = useState("");
  const [compareSym, setCompareSym] = useState("");
  const [compareCandles, setCompareCandles] = useState(null);
  const [drawing, setDrawing] = useState(false);
  const [levelsBySym, setLevelsBySym] = usePref("tb_levels", {});
  const [quote, setQuote] = useState(null);
  const [hist, setHist] = useState(null);
  const [fund, setFund] = useState(null);
  const [err, setErr] = useState({});
  const [loading, setLoading] = useState({ quote: true, hist: true, fund: true });
  const [reloadKey, setReloadKey] = useState(0);
  const searchRef = useRef(null);

  const setSymbol = useCallback((s) => {
    const sym = s.toUpperCase();
    setSymbolState(sym);
    try {
      localStorage.setItem("tb_symbol", JSON.stringify(sym));
    } catch {
      /* private mode */
    }
  }, []);

  useEffect(() => {
    function onKey(e) {
      const t = e.target;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable || e.ctrlKey || e.metaKey) return;
      if (e.key === "/") { e.preventDefault(); setWlOpen(true); setTimeout(() => searchRef.current?.focus(), 0); }
      if (e.key === "[") setWlOpen((o) => !o);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setWlOpen]);

  useEffect(() => {
    let live = true;
    setLoading({ quote: true, hist: true, fund: true });
    setErr({});
    const fail = (k, clear) => (e) => { if (!live) return; clear(); setErr((p) => ({ ...p, [k]: e.message || String(e) })); };
    const done = (k) => () => live && setLoading((p) => ({ ...p, [k]: false }));
    api.quote(symbol).then((r) => live && setQuote(r)).catch(fail("quote", () => setQuote(null))).finally(done("quote"));
    api.fundamentals(symbol).then((r) => live && setFund(r)).catch(fail("fund", () => setFund(null))).finally(done("fund"));
    api.history(symbol, tf.range).then((r) => live && setHist(r)).catch(fail("hist", () => setHist(null))).finally(done("hist"));
    return () => { live = false; };
  }, [symbol, tf, reloadKey]);

  useEffect(() => {
    const t = setInterval(() => api.quote(symbol).then(setQuote).catch(() => {}), 30000);
    return () => clearInterval(t);
  }, [symbol]);

  useEffect(() => {
    if (!compareSym) { setCompareCandles(null); return undefined; }
    let live = true;
    api.history(compareSym, tf.range)
      .then((r) => live && setCompareCandles(r.candles))
      .catch((e) => { if (live) { setCompareCandles(null); setCompareSym(""); setErr((p) => ({ ...p, hist: `Compare failed: ${e.message}` })); } });
    return () => { live = false; };
  }, [compareSym, tf]);

  const levels = levelsBySym[symbol];
  const stableLevels = useMemo(() => levels || [], [levels]);
  const addLevel = useCallback((price) => setLevelsBySym((m) => ({ ...m, [symbol]: [...(m[symbol] || []), price] })), [symbol, setLevelsBySym]);

  const t = tone(quote?.change);
  const toggleOverlay = (k) => setOverlays((o) => ({ ...o, [k]: !o[k] }));
  const candles = hist?.candles || [];

  function startResize(e) {
    e.preventDefault();
    const startX = e.clientX;
    const startW = wlWidth;
    const move = (ev) => setWlWidth(Math.min(460, Math.max(220, startW + ev.clientX - startX)));
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  return (
    <>
    <MarketStrip onPick={setSymbol} />
    <div className="tb-body">
    <TopMovers onPick={setSymbol} />
    <div className="terminal" style={{ "--wl-w": `${wlOpen ? wlWidth : 0}px` }}>
      {wlOpen && (
        <>
          <Watchlist symbol={symbol} onPick={setSymbol} watch={watch} setWatch={setWatch} searchRef={searchRef} />
          <div
            className="resizer" role="separator" aria-orientation="vertical" aria-label="Resize watchlist" tabIndex={0}
            onPointerDown={startResize}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setWlWidth((w) => Math.max(220, w - 20));
              if (e.key === "ArrowRight") setWlWidth((w) => Math.min(460, w + 20));
            }}
          />
        </>
      )}
      <div className="tm-main">
        <Panel
          className="quote"
          title={null}
          right={null}
        >
          <div className="quote-top">
            <button type="button" className="icon-btn" onClick={() => setWlOpen((o) => !o)} aria-pressed={wlOpen} aria-label="Show or hide watchlist" title="Show or hide the watchlist ( [ )">☰</button>
            <div className="q-id">
              <h1 className="q-sym">{symbol}</h1>
              <span className="q-name">{quote?.longName || quote?.shortName || (loading.quote ? "Loading…" : "")}</span>
              <small className="muted">NSE · {quote?.currency || "INR"}</small>
            </div>
            {err.quote ? (
              <ErrorBox title={`No quote for ${symbol}`} onRetry={() => setReloadKey((k) => k + 1)}>{err.quote}</ErrorBox>
            ) : (
              <div className="q-price">
                <div className={`price num ${t}`}>{loading.quote && !quote ? "…" : fmt(quote?.regularMarketPrice)}</div>
                <div className={`chg num ${t}`}>{t === "up" ? "▲" : t === "down" ? "▼" : "•"} {signed(quote?.change)} ({signedPct(quote?.changePercent)})</div>
              </div>
            )}
            <div className="q-actions">
              <SourceBadge source={quote?.source} asOf={quote?.asOf} fallbackReason={quote?.fallbackReason} extras={quote?.extrasSource} />
            </div>
          </div>
          {!err.quote && (
            <div className="stats">
              <Stat label="Open" value={fmt(quote?.regularMarketOpen)} />
              <Stat label="Day high" value={fmt(quote?.regularMarketDayHigh)} />
              <Stat label="Day low" value={fmt(quote?.regularMarketDayLow)} />
              <Stat label="Prev close" value={fmt(quote?.regularMarketPreviousClose)} />
              <Stat label="Volume" value={big(quote?.regularMarketVolume)} />
              <Stat label="52w high" value={fmt(quote?.fiftyTwoWeekHigh)} />
              <Stat label="52w low" value={fmt(quote?.fiftyTwoWeekLow)} />
              <Stat label="Market cap" value={big(quote?.marketCap)} />
              <Stat label="P/E" value={fmt(quote?.trailingPE)} hint={hintFor("trailingPE")} />
              <Stat label="EPS" value={fmt(quote?.trailingEps)} />
              <Stat label="Beta" value={fmt(fund?.groups?.["Trading stats"]?.beta)} hint={hintFor("beta")} />
              <Stat label="200d avg" value={fmt(quote?.twoHundredDayAverage)} />
            </div>
          )}
        </Panel>

        <Panel
          className="chart-panel"
          title="Chart"
          right={<SourceBadge source={hist?.source} asOf={hist?.asOf} fallbackReason={hist?.fallbackReason} />}
        >
          <div className="toolbar">
            <Segmented label="Timeframe" value={tf.id} onChange={setTfId} options={TIMEFRAMES.map((x) => ({ id: x.id, label: x.id, tip: x.tip }))} />
            <Segmented label="Chart type" value={mode} onChange={setMode} options={[{ id: "candles", label: "Candles", tip: "Open/high/low/close bars" }, { id: "line", label: "Area", tip: "Closing prices as a line" }]} />
            <div className="seg" role="group" aria-label="Overlays">
              {[["sma20", "SMA20", "Average of last 20 bars"], ["sma50", "SMA50", "Average of last 50 bars"], ["ema21", "EMA21", "Faster-reacting 21-bar average"], ["bb", "Bands", "Bollinger bands: price usually stays inside"]].map(([k, l, tip]) => (
                <button key={k} type="button" className={overlays[k] ? "on" : ""} aria-pressed={!!overlays[k]} title={tip} onClick={() => toggleOverlay(k)}>{l}</button>
              ))}
            </div>
            <Segmented label="Indicator panel" value={panel} onChange={setPanel} options={[{ id: "rsi", label: "RSI", tip: "Momentum 0–100: above 70 often overbought, below 30 oversold" }, { id: "macd", label: "MACD", tip: "Trend/momentum: line vs signal crossovers" }, { id: "none", label: "Off", tip: "Hide the indicator panel" }]} />
            <form className="compare" onSubmit={(e) => { e.preventDefault(); setCompareSym(compareInput.trim().toUpperCase()); }}>
              <input className="input sm" value={compareInput} onChange={(e) => setCompareInput(e.target.value)} placeholder="Compare… e.g. TCS" aria-label="Compare with another symbol" title="Overlay another stock, both rebased to 100" />
              {compareSym ? <button type="button" className="btn ghost sm" onClick={() => { setCompareSym(""); setCompareInput(""); }}>Clear compare</button> : <button type="submit" className="btn ghost sm">Compare</button>}
            </form>
            <div className="seg">
              <button type="button" className={drawing ? "on" : ""} aria-pressed={drawing} onClick={() => setDrawing((d) => !d)} title="Click the chart to drop a horizontal price line (saved in this browser)">✎ Line tool</button>
              <button type="button" disabled={!stableLevels.length} onClick={() => setLevelsBySym((m) => ({ ...m, [symbol]: [] }))} title="Remove the price lines you drew on this stock">Clear lines</button>
            </div>
          </div>
          {err.hist ? <ErrorBox title="Chart unavailable" onRetry={() => setReloadKey((k) => k + 1)}>{err.hist}</ErrorBox>
            : loading.hist && !candles.length ? <Loading rows={5} label="Loading chart" />
            : candles.length ? (
                <PriceChart
                  symbol={symbol} candles={candles} compare={compareCandles} compareSymbol={compareSym}
                  mode={mode} overlays={overlays} panel={panel} levels={stableLevels} drawing={drawing}
                  onAddLevel={addLevel}
                />
            ) : <Empty title="No chart data">Nothing came back for this stock and timeframe. Try a longer timeframe.</Empty>}
          {drawing && <p className="hint">Line tool is on — click the chart to place a price line.</p>}
        </Panel>

        <div className="fund">
          {err.fund && <ErrorBox title="Fundamentals unavailable" onRetry={() => setReloadKey((k) => k + 1)}>{err.fund}</ErrorBox>}
          {loading.fund && !fund && !err.fund && <Panel title="Fundamentals"><Loading rows={4} /></Panel>}
          {fund && Object.entries(fund.groups).map(([g, items]) => {
            const rows = Object.entries(items).filter(([, v]) => v != null);
            if (!rows.length) return null;
            return (
              <Panel key={g} title={g} right={<SourceBadge source="yahoo" asOf={fund.asOf} />}>
                {rows.map(([k, v]) => (
                  <Stat key={k} label={labelFor(k)} hint={hintFor(k)}
                    value={k === "website" && /^https?:\/\//.test(v)
                      ? <a href={v} target="_blank" rel="noreferrer">{v.replace(/^https?:\/\/(www\.)?|\/$/g, "")}</a>
                      : renderValue(k, v)} />
                ))}
              </Panel>
            );
          })}
          {fund?.dividends?.length > 0 && (
            <Panel title="Recent dividends">
              {fund.dividends.slice().reverse().map((d) => <Stat key={d.date} label={day(d.date)} value={fmt(d.amount)} />)}
            </Panel>
          )}
          {fund?.holders?.length > 0 && (
            <Panel title="Top institutional holders">
              {fund.holders.map((h) => <Stat key={h.holder} label={h.holder} value={`${big(h.shares)} · ${pct(h.pctHeld)}`} />)}
            </Panel>
          )}
          {fund && !fund.has_data && <Empty title="No fundamentals">Yahoo has no fundamentals for this symbol (common for indices).</Empty>}
        </div>
        {fund?.summary && <Panel title="About"><p className="about">{fund.summary}</p></Panel>}
        <p className="foot">Prices and fundamentals: Yahoo Finance (may be delayed). For information only, not investment advice.</p>
      </div>
    </div>
    </div>
    </>
  );
}
