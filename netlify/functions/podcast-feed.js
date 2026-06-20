import { XMLParser } from 'fast-xml-parser';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  removeNSPrefix: true,
});

function stripHtml(str = '') {
  return str.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function toArray(val) {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

export const handler = async (event) => {
  const feedUrl = event.queryStringParameters && event.queryStringParameters.url;

  if (!feedUrl) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing url parameter' }) };
  }

  try {
    const res = await fetch(feedUrl, {
      headers: { 'User-Agent': 'TarangApp/1.0 (+podcast-reader)' },
    });
    if (!res.ok) {
      return { statusCode: 502, body: JSON.stringify({ error: `Feed responded ${res.status}` }) };
    }
    const xml = await res.text();
    const data = parser.parse(xml);
    const channel = data.rss && data.rss.channel;
    if (!channel) {
      return { statusCode: 502, body: JSON.stringify({ error: 'Not a valid RSS feed' }) };
    }

    const showImage =
      (channel.image && channel.image.url) ||
      (channel.image && channel.image['@_href']) ||
      '';

    const items = toArray(channel.item);

    const episodes = items.slice(0, 50).map((item, i) => {
      const enclosure = item.enclosure || {};
      return {
        id: item.guid && (item.guid['#text'] || item.guid) ? String(item.guid['#text'] || item.guid) : String(i),
        title: item.title || 'Untitled episode',
        description: stripHtml(item.description || item.summary || '').slice(0, 300),
        pubDate: item.pubDate || '',
        duration: item.duration || '',
        audioUrl: enclosure['@_url'] || '',
        audioType: enclosure['@_type'] || 'audio/mpeg',
        image: (item.image && item.image['@_href']) || showImage,
      };
    }).filter((ep) => ep.audioUrl);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=900' },
      body: JSON.stringify({
        show: {
          title: channel.title || '',
          description: stripHtml(channel.description || ''),
          image: showImage,
        },
        episodes,
      }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
