export async function searchTracks({ mood = '', term = '', limit = 24 } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (mood) params.set('mood', mood);
  if (term) params.set('term', term);

  const res = await fetch(`/.netlify/functions/jamendo-search?${params.toString()}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Could not load songs');
  }
  return data;
}
