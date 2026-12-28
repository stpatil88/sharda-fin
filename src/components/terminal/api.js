async function request(path) {
  const res = await fetch(`/api/terminal/${path}`);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || res.statusText);
  return data;
}

const q = encodeURIComponent;

export const api = {
  quote: (s) => request(`quote?symbol=${q(s)}`),
  fundamentals: (s) => request(`fundamentals?symbol=${q(s)}`),
  history: (s, range) => request(`history?symbol=${q(s)}&range=${range}`),
  watch: (symbols) => request(`watch?symbols=${q(symbols.join(","))}`),
  indices: () => request("indices"),
};
