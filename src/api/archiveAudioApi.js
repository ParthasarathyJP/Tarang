export async function searchArchiveAudio({ language = '', term = '', rows = 24 } = {}) {
  const params = new URLSearchParams({ rows: String(rows) });
  if (language) params.set('language', language);
  if (term) params.set('term', term);

  const res = await fetch(`/.netlify/functions/archive-audio-search?${params.toString()}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Could not load tracks');
  }
  const data = await res.json();
  return data.tracks || [];
}
