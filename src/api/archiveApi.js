export async function searchMovies({ genre = '', term = '', language = '', rows = 24 } = {}) {
  const params = new URLSearchParams({ rows: String(rows) });
  if (genre) params.set('genre', genre);
  if (term) params.set('term', term);
  if (language) params.set('language', language);

  const res = await fetch(`/.netlify/functions/archive-search?${params.toString()}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Could not load movies');
  }
  const data = await res.json();
  return data.movies || [];
}
