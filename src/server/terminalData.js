import YahooFinance from 'yahoo-finance2';

// Read-only Yahoo Finance data for the home page terminal. No broker access.
const yahoo = new YahooFinance({ suppressNotices: ['yahooSurvey', 'ripHistorical'] });

const IST_OFFSET_S = 19800;
const SYMBOL_RE = /^[A-Z0-9&.^-]{1,20}$/;
const INDEX_SYMBOLS = ['^NSEI', '^BSESN', '^NSEBANK', '^INDIAVIX'];

// range -> candle interval, days to request, trading days to keep
const RANGES = {
  '1d': { interval: '5m', lookback: 7, sessions: 1 },
  '5d': { interval: '15m', lookback: 12, sessions: 5 },
  '1mo': { interval: '60m', lookback: 31 },
  '3mo': { interval: '1d', lookback: 93 },
  '6mo': { interval: '1d', lookback: 186 },
  '1y': { interval: '1d', lookback: 372 },
  '5y': { interval: '1wk', lookback: 1830 },
};

export class TerminalError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const cache = new Map();

async function cached(key, ttlSeconds, load) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlSeconds * 1000) return hit.value;
  const value = await load();
  cache.set(key, { at: Date.now(), value });
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  return value;
}

export function normalizeSymbol(raw) {
  const s = String(raw || '').trim().toUpperCase();
  if (!SYMBOL_RE.test(s)) throw new TerminalError(400, 'Invalid symbol');
  return s.startsWith('^') || s.endsWith('.NS') || s.endsWith('.BO') ? s : `${s}.NS`;
}

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const now = () => new Date().toISOString();
const daysAgo = (n) => new Date(Date.now() - n * 86400000);
const istDate = (d) => new Date(d.getTime() + IST_OFFSET_S * 1000).toISOString().slice(0, 10);

export function getQuote(raw) {
  const symbol = normalizeSymbol(raw);
  return cached(`q:${symbol}`, 15, async () => {
    const q = await yahoo.quote(symbol);
    if (num(q?.regularMarketPrice) === null) throw new TerminalError(404, `No data for ${symbol}`);
    return {
      ...q,
      symbol,
      trailingEps: num(q.epsTrailingTwelveMonths),
      change: num(q.regularMarketChange),
      changePercent: num(q.regularMarketChangePercent),
      source: 'yahoo',
      asOf: now(),
    };
  });
}

export function getHistory(raw, range) {
  const symbol = normalizeSymbol(raw);
  if (!Object.hasOwn(RANGES, range)) throw new TerminalError(400, 'Invalid range');
  const { interval, lookback, sessions } = RANGES[range];
  const intraday = interval.endsWith('m');

  return cached(`h:${symbol}:${range}`, intraday ? 30 : 300, async () => {
    const result = await yahoo.chart(symbol, { period1: daysAgo(lookback), interval });
    let rows = result.quotes.filter((r) =>
      [r.open, r.high, r.low, r.close].every((v) => num(v) !== null)
    );
    if (sessions) {
      const keep = new Set([...new Set(rows.map((r) => istDate(r.date)))].slice(-sessions));
      rows = rows.filter((r) => keep.has(istDate(r.date)));
    }
    // The chart needs unique, ascending times; a later row replaces an earlier one
    const byTime = new Map();
    for (const r of rows) {
      const time = intraday
        ? Math.floor(r.date.getTime() / 1000) + IST_OFFSET_S
        : istDate(r.date);
      byTime.set(time, {
        time,
        open: r.open,
        high: r.high,
        low: r.low,
        close: r.close,
        volume: num(r.volume) ?? 0,
      });
    }
    const candles = [...byTime.values()].sort((a, b) => (a.time > b.time ? 1 : -1));
    return { symbol, range, candles, source: 'yahoo', asOf: now() };
  });
}

async function watchItem(symbol) {
  try {
    const { candles, asOf } = await getHistory(symbol, '3mo');
    const closes = candles.map((c) => c.close);
    if (!closes.length) return { symbol, error: 'no data' };
    const price = closes[closes.length - 1];
    const prev = closes.length > 1 ? closes[closes.length - 2] : null;
    return {
      symbol,
      price,
      change: prev ? price - prev : null,
      changePercent: prev ? ((price - prev) / prev) * 100 : null,
      spark: closes.slice(-30),
      source: 'yahoo',
      asOf,
    };
  } catch (error) {
    return { symbol, error: error.message };
  }
}

export async function getWatch(raw) {
  const symbols = String(raw || '').split(',').filter((s) => s.trim()).slice(0, 25);
  if (!symbols.length) throw new TerminalError(400, 'No symbols');
  const items = await Promise.all(symbols.map(normalizeSymbol).map(watchItem));
  return { items, asOf: now() };
}

export function getIndices() {
  return cached('indices', 60, async () => ({
    items: await Promise.all(INDEX_SYMBOLS.map(watchItem)),
    asOf: now(),
  }));
}

const FUNDAMENTAL_GROUPS = {
  Profile: ['sector', 'industry', 'fullTimeEmployees', 'country', 'website'],
  Valuation: ['marketCap', 'enterpriseValue', 'trailingPE', 'forwardPE', 'pegRatio', 'priceToBook',
    'priceToSalesTrailing12Months', 'enterpriseToRevenue', 'enterpriseToEbitda'],
  Profitability: ['profitMargins', 'operatingMargins', 'grossMargins', 'ebitdaMargins',
    'returnOnAssets', 'returnOnEquity'],
  'Growth & Income': ['totalRevenue', 'revenueGrowth', 'earningsGrowth', 'earningsQuarterlyGrowth',
    'ebitda', 'netIncomeToCommon', 'trailingEps', 'forwardEps', 'revenuePerShare'],
  'Balance sheet': ['totalCash', 'totalCashPerShare', 'totalDebt', 'debtToEquity', 'currentRatio',
    'quickRatio', 'bookValue', 'freeCashflow', 'operatingCashflow'],
  Dividends: ['dividendRate', 'dividendYield', 'payoutRatio', 'fiveYearAvgDividendYield',
    'exDividendDate', 'lastDividendValue'],
  'Ownership & shares': ['heldPercentInsiders', 'heldPercentInstitutions', 'sharesOutstanding',
    'floatShares', 'impliedSharesOutstanding', 'shortRatio'],
  Analyst: ['recommendationKey', 'recommendationMean', 'numberOfAnalystOpinions',
    'targetMeanPrice', 'targetHighPrice', 'targetLowPrice', 'targetMedianPrice'],
  'Trading stats': ['beta', 'fiftyTwoWeekHigh', 'fiftyTwoWeekLow', 'fiftyDayAverage',
    'twoHundredDayAverage', 'averageVolume', 'averageVolume10days', '52WeekChange'],
};

function clean(key, v) {
  if (v instanceof Date) return Math.floor(v.getTime() / 1000);
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) return null;
    // Yahoo gives this as a ratio; the terminal shows it as a percentage
    return key === 'dividendYield' ? v * 100 : v;
  }
  return typeof v === 'string' ? v : null;
}

export function getFundamentals(raw) {
  const symbol = normalizeSymbol(raw);
  return cached(`f:${symbol}`, 1800, async () => {
    let info = {};
    let holders = [];
    // Indices have no company data, so a failure here means "nothing to show"
    if (!symbol.startsWith('^')) {
      const s = await yahoo.quoteSummary(symbol, {
        modules: ['assetProfile', 'price', 'financialData', 'defaultKeyStatistics',
          'summaryDetail', 'institutionOwnership'],
      });
      info = {
        ...s.assetProfile,
        ...s.price,
        ...s.financialData,
        ...s.defaultKeyStatistics,
        ...s.summaryDetail,
      };
      holders = (s.institutionOwnership?.ownershipList || []).slice(0, 8).map((h) => ({
        holder: h.organization,
        shares: num(h.position),
        pctHeld: num(h.pctHeld),
      }));
    }

    let dividends = [];
    try {
      const chart = await yahoo.chart(symbol, {
        period1: daysAgo(365 * 5),
        interval: '1mo',
        events: 'div',
      });
      dividends = (chart.events?.dividends || [])
        .slice(-8)
        .map((d) => ({ date: istDate(d.date), amount: num(d.amount) }));
    } catch {
      // Dividend history is optional
    }

    const groups = Object.fromEntries(
      Object.entries(FUNDAMENTAL_GROUPS).map(([name, keys]) => [
        name,
        Object.fromEntries(keys.map((k) => [k, clean(k, info[k])])),
      ])
    );

    return {
      symbol,
      name: info.longName || info.shortName || null,
      groups,
      dividends,
      holders,
      summary: typeof info.longBusinessSummary === 'string' ? info.longBusinessSummary : null,
      has_data: Object.values(groups).some((g) => Object.values(g).some((v) => v !== null)),
      source: 'yahoo',
      asOf: now(),
    };
  });
}
