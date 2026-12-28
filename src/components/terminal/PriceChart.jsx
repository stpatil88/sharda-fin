import { useEffect, useRef, useState } from "react";
import { CrosshairMode, LineStyle, createChart } from "lightweight-charts";
import { alignTo, bollinger, ema, macd, rebase, rsi, sma } from "./indicators";
import { fmt, big, signedPct, tone } from "./format";
import { chartColors, useDarkMode } from "./prefs";

function toSeries(candles, vals) {
  const out = [];
  candles.forEach((c, i) => vals[i] != null && out.push({ time: c.time, value: vals[i] }));
  return out;
}

function baseOptions(c, height) {
  return {
    height,
    autoSize: true,
    // The chart sits on the home page: leave wheel and vertical swipes to page scrolling
    handleScroll: { mouseWheel: false, vertTouchDrag: false },
    handleScale: { mouseWheel: false },
    layout: { background: { color: c.bg }, textColor: c.text, fontFamily: "IBM Plex Mono, Consolas, monospace", fontSize: 11 },
    grid: { vertLines: { color: c.grid }, horzLines: { color: c.grid } },
    rightPriceScale: { borderColor: c.border },
    timeScale: { borderColor: c.border, timeVisible: true, secondsVisible: false },
    crosshair: { mode: CrosshairMode.Normal, vertLine: { color: c.text, labelBackgroundColor: c.accent }, horzLine: { color: c.text, labelBackgroundColor: c.accent } },
  };
}

export default function PriceChart({ symbol, candles, compare, compareSymbol, mode, overlays, panel, levels, drawing, onAddLevel }) {
  const mainRef = useRef(null);
  const subRef = useRef(null);
  const [legend, setLegend] = useState(null);
  const dark = useDarkMode();

  useEffect(() => {
    if (!mainRef.current || !candles.length) return undefined;
    const c = chartColors();
    const main = createChart(mainRef.current, baseOptions(c, 380));
    const closes = candles.map((x) => x.close);
    const byTime = new Map(candles.map((x) => [x.time, x]));
    let priceSeries;
    const comparing = compare && compare.length > 0;

    if (comparing) {
      priceSeries = main.addLineSeries({ color: c.accent, lineWidth: 2, title: symbol, priceFormat: { type: "custom", formatter: (v) => v.toFixed(1) } });
      priceSeries.setData(rebase(candles));
      main.addLineSeries({ color: c.warn, lineWidth: 2, title: compareSymbol, priceFormat: { type: "custom", formatter: (v) => v.toFixed(1) } })
        .setData(alignTo(rebase(compare), candles.map((x) => x.time)));
    } else if (mode === "candles") {
      priceSeries = main.addCandlestickSeries({ upColor: c.up, downColor: c.down, borderVisible: false, wickUpColor: c.up, wickDownColor: c.down });
      priceSeries.setData(candles.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })));
    } else {
      priceSeries = main.addAreaSeries({ lineColor: c.accent, topColor: `${c.accent}40`, bottomColor: `${c.accent}00`, lineWidth: 2 });
      priceSeries.setData(candles.map((x) => ({ time: x.time, value: x.close })));
    }

    if (!comparing) {
      const vol = main.addHistogramSeries({ priceFormat: { type: "volume" }, priceScaleId: "vol", lastValueVisible: false, priceLineVisible: false });
      main.priceScale("vol").applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } });
      vol.setData(candles.map((x) => ({ time: x.time, value: x.volume, color: x.close >= x.open ? c.upSoft : c.downSoft })));
      const line = (vals, color) =>
        main.addLineSeries({ color, lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }).setData(toSeries(candles, vals));
      if (overlays.sma20) line(sma(closes, 20), c.info);
      if (overlays.sma50) line(sma(closes, 50), c.violet);
      if (overlays.ema21) line(ema(closes, 21), c.accent);
      if (overlays.bb) {
        const bb = bollinger(closes);
        line(bb.map((b) => b && b.upper), c.text);
        line(bb.map((b) => b && b.lower), c.text);
      }
    }

    (levels || []).forEach((price) =>
      priceSeries.createPriceLine({ price, color: c.warn, lineWidth: 1, lineStyle: LineStyle.Dashed, axisLabelVisible: true, title: "" }));

    main.subscribeClick((p) => {
      if (!drawing || !p.point) return;
      const price = priceSeries.coordinateToPrice(p.point.y);
      if (price != null) onAddLevel?.(Number(price.toFixed(2)));
    });
    main.subscribeCrosshairMove((p) => {
      if (!p.time) return setLegend(null);
      const bar = byTime.get(p.time);
      setLegend(bar ? { ...bar, t: p.time } : null);
    });
    main.timeScale().fitContent();

    let sub = null;
    if (subRef.current && panel !== "none" && !comparing) {
      sub = createChart(subRef.current, baseOptions(c, 140));
      if (panel === "rsi") {
        const l = sub.addLineSeries({ color: c.accent, lineWidth: 1, title: "RSI" });
        l.setData(toSeries(candles, rsi(closes)));
        l.createPriceLine({ price: 70, color: c.down, lineWidth: 1, lineStyle: LineStyle.Dashed, title: "70" });
        l.createPriceLine({ price: 30, color: c.up, lineWidth: 1, lineStyle: LineStyle.Dashed, title: "30" });
      } else {
        const m = macd(closes);
        sub.addHistogramSeries({ priceLineVisible: false }).setData(
          candles.map((x, i) => (m.hist[i] == null ? null : { time: x.time, value: m.hist[i], color: m.hist[i] >= 0 ? c.up : c.down })).filter(Boolean));
        sub.addLineSeries({ color: c.info, lineWidth: 1 }).setData(toSeries(candles, m.line));
        sub.addLineSeries({ color: c.warn, lineWidth: 1 }).setData(toSeries(candles, m.signal));
      }
      sub.timeScale().fitContent();
      main.timeScale().subscribeVisibleLogicalRangeChange((r) => r && sub.timeScale().setVisibleLogicalRange(r));
    }
    return () => {
      main.remove();
      if (sub) sub.remove();
    };
  }, [candles, compare, compareSymbol, mode, overlays, panel, levels, drawing, symbol, onAddLevel, dark]);

  const last = candles[candles.length - 1];
  const bar = legend || last;
  const chg = bar && bar.open ? ((bar.close - bar.open) / bar.open) * 100 : null;

  return (
    <div className={`chart-wrap ${drawing ? "drawing" : ""}`}>
      {bar && !compare && (
        <div className="legend num" aria-live="off">
          <span>O <b>{fmt(bar.open)}</b></span>
          <span>H <b>{fmt(bar.high)}</b></span>
          <span>L <b>{fmt(bar.low)}</b></span>
          <span>C <b className={tone(chg)}>{fmt(bar.close)}</b></span>
          <span>Vol <b>{big(bar.volume)}</b></span>
          <span className={tone(chg)}>{signedPct(chg)}</span>
        </div>
      )}
      {compare && <div className="legend num"><span className="up-ish">● {symbol}</span><span className="warn-ish">● {compareSymbol}</span><span>Both rebased to 100 at the start</span></div>}
      <div ref={mainRef} className="chart" role="img" aria-label={`Price chart for ${symbol}`} />
      {panel !== "none" && !compare && <div ref={subRef} className="chart chart-sub" />}
    </div>
  );
}
