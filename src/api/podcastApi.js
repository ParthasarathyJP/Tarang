// iTunes Search API: free, no key required, CORS-enabled — safe to call
// directly from the browser.
const ITUNES_SEARCH = 'https://itunes.apple.com/search';

export async function searchPodcasts(term) {
  if (!term || !term.trim()) return [];
  const url = `${ITUNES_SEARCH}?media=podcast&entity=podcast&limit=24&term=${encodeURIComponent(term)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Search failed');
  const data = await res.json();
  return (data.results || []).map((r) => ({
    collectionId: r.collectionId,
    title: r.collectionName,
    artist: r.artistName,
    artwork: r.artworkUrl600 || r.artworkUrl100,
    feedUrl: r.feedUrl,
    genre: r.primaryGenreName,
    trackCount: r.trackCount,
  })).filter((r) => r.feedUrl);
}

// Episode list goes through our own Netlify Function, since most podcast
// hosts don't set CORS headers on their RSS feeds.
export async function getEpisodes(feedUrl) {
  const res = await fetch(`/.netlify/functions/podcast-feed?url=${encodeURIComponent(feedUrl)}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Could not load episodes');
  }
  return res.json();
}
