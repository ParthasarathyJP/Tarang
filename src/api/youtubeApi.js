export async function searchFilmSongs({ movie = '', director = '', singer = '' } = {}) {
  const q = [movie, director, singer].filter((s) => s.trim()).join(' ') + ' song';
  if (q.trim() === 'song') return { videos: [] };

  const params = new URLSearchParams({ q });
  const res = await fetch(`/.netlify/functions/youtube-search?${params.toString()}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Could not search for film songs');
  }
  return data;
}
