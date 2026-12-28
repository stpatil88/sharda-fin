import { big, day, fmt, pct } from "./format";

/** key -> [plain-English label, kind, hint] */
export const LABELS = {
  sector: ["Sector", "txt"], industry: ["Industry", "txt"], fullTimeEmployees: ["Employees", "big"],
  country: ["Country", "txt"], website: ["Website", "txt"],
  marketCap: ["Market cap", "inr", "Total value of all shares"],
  enterpriseValue: ["Enterprise value", "inr", "Market cap + debt − cash"],
  trailingPE: ["P/E (trailing)", "n", "Price ÷ last 12 months earnings. Lower can mean cheaper."],
  forwardPE: ["P/E (forward)", "n", "Price ÷ expected earnings"],
  pegRatio: ["PEG", "n", "P/E adjusted for growth"],
  priceToBook: ["Price / Book", "n"], priceToSalesTrailing12Months: ["Price / Sales", "n"],
  enterpriseToRevenue: ["EV / Revenue", "n"], enterpriseToEbitda: ["EV / EBITDA", "n"],
  profitMargins: ["Net margin", "pct", "Share of revenue kept as profit"],
  operatingMargins: ["Operating margin", "pct"], grossMargins: ["Gross margin", "pct"],
  ebitdaMargins: ["EBITDA margin", "pct"],
  returnOnAssets: ["ROA", "pct"], returnOnEquity: ["ROE", "pct", "Profit earned on shareholders' money"],
  totalRevenue: ["Revenue (TTM)", "big"], revenueGrowth: ["Revenue growth", "pct"],
  earningsGrowth: ["Earnings growth", "pct"], earningsQuarterlyGrowth: ["Qtr earnings growth", "pct"],
  ebitda: ["EBITDA", "big"], netIncomeToCommon: ["Net income", "big"], trailingEps: ["EPS (TTM)", "n"],
  forwardEps: ["EPS (fwd)", "n"], revenuePerShare: ["Revenue / share", "n"],
  totalCash: ["Total cash", "big"], totalCashPerShare: ["Cash / share", "n"], totalDebt: ["Total debt", "big"],
  debtToEquity: ["Debt / Equity", "n", "Higher means more borrowed money"],
  currentRatio: ["Current ratio", "n"], quickRatio: ["Quick ratio", "n"],
  bookValue: ["Book value / share", "n"], freeCashflow: ["Free cash flow", "big"],
  operatingCashflow: ["Operating cash flow", "big"],
  dividendRate: ["Dividend / share", "n"], dividendYield: ["Dividend yield", "rawpct"],
  payoutRatio: ["Payout ratio", "pct"], fiveYearAvgDividendYield: ["5y avg yield", "rawpct"],
  exDividendDate: ["Ex-dividend", "date"], lastDividendValue: ["Last dividend", "n"],
  heldPercentInsiders: ["Insiders hold", "pct"], heldPercentInstitutions: ["Institutions hold", "pct"],
  sharesOutstanding: ["Shares out", "big"], floatShares: ["Float", "big"],
  impliedSharesOutstanding: ["Implied shares", "big"], shortRatio: ["Short ratio", "n"],
  recommendationKey: ["Consensus", "words"], recommendationMean: ["Rating (1=buy, 5=sell)", "n"],
  numberOfAnalystOpinions: ["# analysts", "big"], targetMeanPrice: ["Target mean", "n"],
  targetHighPrice: ["Target high", "n"], targetLowPrice: ["Target low", "n"], targetMedianPrice: ["Target median", "n"],
  beta: ["Beta", "n", "Volatility vs the market. Above 1 swings more."],
  fiftyTwoWeekHigh: ["52w high", "n"], fiftyTwoWeekLow: ["52w low", "n"],
  fiftyDayAverage: ["50d average", "n"], twoHundredDayAverage: ["200d average", "n"],
  averageVolume: ["Avg volume", "big"], averageVolume10days: ["Avg vol 10d", "big"],
  "52WeekChange": ["52w change", "pct"],
};

export function labelFor(key) {
  return (LABELS[key] || [key])[0];
}

export function hintFor(key) {
  return (LABELS[key] || [])[2];
}

export function renderValue(key, v) {
  if (v == null) return "—";
  const kind = (LABELS[key] || [null, "n"])[1];
  if (kind === "txt") return String(v);
  if (kind === "words") return String(v).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  if (kind === "inr") return `₹${big(v)}`;
  if (kind === "big") return big(v);
  if (kind === "pct") return pct(v);
  if (kind === "rawpct") return `${Number(v).toFixed(2)}%`;
  if (kind === "date") return day(v * 1000);
  return fmt(v);
}
