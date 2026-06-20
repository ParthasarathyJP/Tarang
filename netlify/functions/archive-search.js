const BASE = 'https://archive.org/advancedsearch.php';
const FIELDS = ['identifier', 'title', 'creator', 'year', 'subject', 'description', 'downloads'];

export const handler = async (event) => {
  const params = event.queryStringParameters || {};
  const genre = (params.genre || '').trim();
  const term = (params.term || '').trim();
  const language = (params.language || '').trim();
  const rows = Math.min(Number(params.rows) || 24, 48);

  let q = 'collection:(feature_films) AND mediatype:(movies)';
  if (genre) q += ` AND subject:("${genre.replace(/"/g, '')}")`;
  if (term) q += ` AND (${term.replace(/[():]/g, ' ')})`;
  if (language) {
    const safe = language.replace(/"/g, '');
    q += ` AND (language:("${safe}") OR subject:("${safe}"))`;
  }

  const url = new URL(BASE);
  url.searchParams.set('q', q);
  url.searchParams.set('rows', String(rows));
  url.searchParams.set('page', '1');
  url.searchParams.set('output', 'json');
  url.searchParams.set('sort[]', 'downloads desc');
  FIELDS.forEach((f) => url.searchParams.append('fl[]', f));

  try {
    const res = await fetch(url.toString(), {
      headers: { 'User-Agent': 'TarangApp/1.0 (+movie-search)' },
    });
    if (!res.ok) {
      return { statusCode: 502, body: JSON.stringify({ error: `Archive responded ${res.status}` }) };
    }
    const data = await res.json();
    const docs = (data.response && data.response.docs) || [];

    const movies = docs.map((d) => ({
      identifier: d.identifier,
      title: d.title || 'Untitled',
      creator: Array.isArray(d.creator) ? d.creator.join(', ') : d.creator || '',
      year: d.year || '',
      subject: Array.isArray(d.subject) ? d.subject : d.subject ? [d.subject] : [],
      description: (Array.isArray(d.description) ? d.description.join(' ') : d.description || '')
        .replace(/<[^>]*>/g, '')
        .slice(0, 220),
      downloads: d.downloads || 0,
      thumbnail: `https://archive.org/services/img/${d.identifier}`,
      embedUrl: `https://archive.org/embed/${d.identifier}`,
    }));

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=900' },
      body: JSON.stringify({ movies }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
