// Radio Browser: a free, open-source, community-maintained database of
// official internet radio streams. No API key, CORS-friendly for browser use.
// https://api.radio-browser.info/
const BASE = 'https://de1.api.radio-browser.info/json';
const HEADERS = { 'User-Agent': 'TarangApp/1.0' };

function cleanStations(list) {
  return list
    .filter((s) => s.lastcheckok === 1 && (s.url_resolved || s.url))
    .map((s) => ({
      uuid: s.stationuuid,
      name: s.name,
      streamUrl: s.url_resolved || s.url,
      favicon: s.favicon,
      country: s.country,
      language: s.language,
      codec: s.codec,
      bitrate: s.bitrate,
      tags: s.tags,
    }));
}

export async function searchStations({ language = '', name = '', limit = 30 } = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
    order: 'votes',
    reverse: 'true',
    hidebroken: 'true',
  });
  if (language) params.set('language', language);
  if (name) params.set('name', name);

  const res = await fetch(`${BASE}/stations/search?${params.toString()}`, { headers: HEADERS });
  if (!res.ok) throw new Error('Could not load stations');
  const data = await res.json();
  return cleanStations(data);
}

// Fire-and-forget — tells Radio Browser this stream was played, which
// helps keep their popularity data (and therefore stream reliability) useful.
export function registerClick(uuid) {
  fetch(`${BASE}/url/${uuid}`, { headers: HEADERS }).catch(() => {});
}
