const BASE = 'https://www.googleapis.com/youtube/v3/search';

function decodeEntities(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

export const handler = async (event) => {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        videos: [],
        needsApiKey: true,
        error: 'No YouTube API key configured. Get a free one from Google Cloud Console and set YOUTUBE_API_KEY.',
      }),
    };
  }

  const params = event.queryStringParameters || {};
  const q = (params.q || '').trim();
  if (!q) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing search query' }) };
  }

  const url = new URL(BASE);
  url.searchParams.set('part', 'snippet');
  url.searchParams.set('q', q);
  url.searchParams.set('type', 'video');
  url.searchParams.set('videoEmbeddable', 'true');
  url.searchParams.set('maxResults', '12');
  url.searchParams.set('order', 'relevance');
  url.searchParams.set('key', apiKey);

  try {
    const res = await fetch(url.toString());
    const data = await res.json();

    if (!res.ok) {
      const message = (data.error && data.error.message) || `YouTube API responded ${res.status}`;
      return { statusCode: 200, body: JSON.stringify({ videos: [], error: message }) };
    }

    const videos = (data.items || [])
      .filter((item) => item.id && item.id.videoId)
      .map((item) => ({
        videoId: item.id.videoId,
        title: decodeEntities(item.snippet.title),
        channelTitle: item.snippet.channelTitle,
        thumbnail: item.snippet.thumbnails && (item.snippet.thumbnails.medium || item.snippet.thumbnails.default).url,
      }));

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=900' },
      body: JSON.stringify({ videos }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
