import { useEffect, useState } from "react";
import { marketDataAPI } from "../../utils/api";
import { Empty, Loading } from "./ui";
import { fmt, signed, signedPct, tone } from "./format";

function MoverList({ title, rows, onPick }) {
  return (
    <section className="panel">
      <header className="panel-h"><h2>{title}</h2></header>
      {!rows ? <Loading rows={3} />
        : !rows.length ? <Empty title="No data right now" />
        : (
          <table className="movers-table">
            <thead>
              <tr>
                <th scope="col">Symbol</th>
                <th scope="col">Price (₹)</th>
                <th scope="col">Change</th>
                <th scope="col">% Change</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.symbol} onClick={() => onPick(r.symbol)} title={`Open ${r.name || r.symbol} in the chart below`}>
                  <th scope="row"><button type="button">{r.symbol}</button></th>
                  <td className="num">{fmt(r.price)}</td>
                  <td className={`num ${tone(r.change)}`}>{signed(r.change)}</td>
                  <td className={`num ${tone(r.changePercent)}`}>{signedPct(r.changePercent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
    </section>
  );
}

export default function TopMovers({ onPick }) {
  const [open, setOpen] = useState(false);
  const [movers, setMovers] = useState({ gainers: null, losers: null });

  // Fetch only while the tables are open
  useEffect(() => {
    if (!open) return undefined;
    let live = true;
    const load = async () => {
      const [gainers, losers] = await Promise.all([
        marketDataAPI.getTopGainers(5),
        marketDataAPI.getTopLosers(5),
      ]);
      if (live) setMovers({ gainers: gainers || [], losers: losers || [] });
    };
    load();
    const timer = setInterval(load, 600000);
    return () => { live = false; clearInterval(timer); };
  }, [open]);

  return (
    <div className="movers-wrap">
      <button type="button" className="btn movers-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="top-movers">
        <span>Top gainers &amp; losers</span>
        <span aria-hidden="true">{open ? "▲" : "▼"}</span>
      </button>
      <div id="top-movers" className="movers" hidden={!open}>
        <MoverList title="Top gainers" rows={movers.gainers} onPick={onPick} />
        <MoverList title="Top losers" rows={movers.losers} onPick={onPick} />
      </div>
    </div>
  );
}
