import { useEffect, useState } from "react";
import { api } from "./api";
import { fmt, nseSession, shortSymbol, signedPct, tone } from "./format";
import { SourceBadge } from "./ui";

const NAMES = { NSEI: "NIFTY 50", BSESN: "SENSEX", NSEBANK: "BANK NIFTY", INDIAVIX: "INDIA VIX" };

export default function MarketStrip({ onPick }) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [session, setSession] = useState(nseSession());

  useEffect(() => {
    let live = true;
    const load = () =>
      api.indices().then((r) => live && (setData(r), setFailed(false))).catch(() => live && setFailed(true));
    load();
    const t = setInterval(load, 60000);
    const s = setInterval(() => setSession(nseSession()), 30000);
    return () => { live = false; clearInterval(t); clearInterval(s); };
  }, []);

  const items = (data?.items || []).filter((i) => !i.error);
  const source = items[0]?.source;

  return (
    <div className="strip" role="region" aria-label="Market overview">
      <span className={`session ${session.open ? "open" : "shut"}`} title="NSE trading hours: Mon–Fri 09:15–15:30 IST">
        <i aria-hidden="true" /> NSE {session.label}
      </span>
      <div className="tape" aria-live="off">
        {failed && !items.length && <span className="muted">Index prices unavailable right now</span>}
        {!data && !failed && <span className="muted">Loading indices…</span>}
        <div className="tape-track">
          {[0, 1].map((dup) => (
            <div className="tape-set" key={dup} aria-hidden={dup === 1}>
              {items.map((i) => {
                const key = shortSymbol(i.symbol);
                return (
                  <button
                    key={i.symbol}
                    type="button"
                    className="tick"
                    tabIndex={dup ? -1 : 0}
                    title={`${NAMES[key] || key}: open in Terminal`}
                    onClick={() => onPick?.(i.symbol)}
                  >
                    <span className="tick-n">{NAMES[key] || key}</span>
                    <span className="num">{fmt(i.price)}</span>
                    <span className={`num ${tone(i.changePercent)}`}>{signedPct(i.changePercent)}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {source && <SourceBadge source={source} asOf={data?.asOf} />}
    </div>
  );
}
