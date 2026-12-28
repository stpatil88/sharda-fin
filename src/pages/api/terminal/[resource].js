import { setCacheHeaders } from '../../../server/http';
import {
  TerminalError,
  getFundamentals,
  getHistory,
  getIndices,
  getQuote,
  getWatch,
} from '../../../server/terminalData';

// resource -> [edge cache seconds, loader]
const RESOURCES = {
  quote: [15, (q) => getQuote(q.symbol)],
  history: [30, (q) => getHistory(q.symbol, q.range)],
  fundamentals: [1800, (q) => getFundamentals(q.symbol)],
  watch: [60, (q) => getWatch(q.symbols)],
  indices: [60, () => getIndices()],
};

export default async function handler(req, res) {
  const { resource } = req.query;
  if (!Object.hasOwn(RESOURCES, resource)) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  const [maxAge, load] = RESOURCES[resource];

  try {
    const data = await load(req.query);
    setCacheHeaders(res, `s-maxage=${maxAge}, stale-while-revalidate=${maxAge * 2}`);
    res.status(200).json(data);
  } catch (error) {
    if (error instanceof TerminalError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    console.error(`terminal/${resource} failed:`, error.message);
    res.status(502).json({ error: 'Market data is unavailable right now' });
  }
}
