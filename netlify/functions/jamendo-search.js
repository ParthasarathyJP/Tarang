const BASE = 'https://api.jamendo.com/v3.0/tracks/';

export const handler = async (event) => {
  const clientId = process.env.JAMENDO_CLIENT_ID;

  if (!clientId) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tracks: [],
        needsClientId: true,
        error: 'No Jamendo client_id is configured. Get a free one at https://devportal.jamendo.com and set JAMENDO_CLIENT_ID.',
      }),
    };
  }

  const params = event.queryStringParameters || {};
  const mood = (params.mood || '').trim();
  const term = (params.term || '').trim();
  const limit = Math.min(Number(params.limit) || 24, 48);

  const url = new URL(BASE);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('order', 'popularity_total');
  url.searchParams.set('include', 'musicinfo');
  url.searchParams.set('audioformat', 'mp32');
  if (mood) url.searchParams.set('tags', mood);
  if (term) url.searchParams.set('search', term);

  try {
    const res = await fetch(url.toString());
    if (!res.ok) {
      return { statusCode: 502, body: JSON.stringify({ error: `Jamendo responded ${res.status}` }) };
    }
    const data = await res.json();

    // Jamendo returns HTTP 200 even on auth/param errors — the real status
    // is nested in headers.status, so we have to check it explicitly.
    if (data.headers && data.headers.status === 'failed') {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tracks: [],
          needsClientId: data.headers.code === 5,
          error: data.headers.error_message || 'Jamendo API request failed.',
        }),
      };
    }

    const tracks = (data.results || []).map((t) => ({
      id: t.id,
      title: t.name,
      artist: t.artist_name,
      album: t.album_name,
      image: t.image,
      audioUrl: t.audio,
      duration: t.duration,
    })).filter((t) => t.audioUrl);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=900' },
      body: JSON.stringify({ tracks }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
