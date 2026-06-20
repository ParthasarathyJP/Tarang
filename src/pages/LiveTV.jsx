import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchStations, registerClick } from '../api/radioApi';
import { TV_CHANNELS } from '../data/tvChannels';
import { addFavorite, getFavorite, getPreference, removeFavorite } from '../db';
import AudioPlayer from '../components/AudioPlayer';
import './LiveTV.css';

const ACCENT = 'var(--signal-live)';

const LANG_API_MAP = {
  Tamil: 'tamil',
  Hindi: 'hindi',
  Telugu: 'telugu',
  Malayalam: 'malayalam',
  Kannada: 'kannada',
  Bengali: 'bengali',
  Marathi: 'marathi',
  English: 'english',
  Spanish: 'spanish',
  French: 'french',
  Arabic: 'arabic',
};

export default function LiveTV() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('radio');

  const [language, setLanguage] = useState('All');
  const [query, setQuery] = useState('');
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [favIds, setFavIds] = useState(new Set());

  const [nowPlaying, setNowPlaying] = useState(null);

  useEffect(() => {
    getPreference('language', 'All').then((lang) => {
      setLanguage(lang);
      loadStations({ language: LANG_API_MAP[lang] || '' });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadStations({ language: lang = '', name = '' } = {}) {
    setLoading(true);
    setError('');
    try {
      const r = await searchStations({ language: lang, name, limit: 30 });
      setStations(r);
      if (r.length === 0) setError('No stations found. Try a different search.');
      refreshFavStatus(r);
    } catch (e) {
      setError(e.message || 'Could not load stations. Check your connection.');
    } finally {
      setLoading(false);
    }
  }

  async function refreshFavStatus(list) {
    const ids = new Set();
    for (const s of list) {
      const fav = await getFavorite('radioStation', s.uuid);
      if (fav) ids.add(s.uuid);
    }
    setFavIds(ids);
  }

  function playStation(station) {
    registerClick(station.uuid);
    setNowPlaying({
      contentType: 'radioStation',
      contentId: station.uuid,
      title: station.name,
      subtitle: [station.country, station.language].filter(Boolean).join(' · '),
      artwork: station.favicon,
      src: station.streamUrl,
      live: true,
    });
  }

  async function toggleFavorite(station) {
    const existing = await getFavorite('radioStation', station.uuid);
    if (existing) {
      await removeFavorite(existing.id);
      setFavIds((prev) => {
        const next = new Set(prev);
        next.delete(station.uuid);
        return next;
      });
    } else {
      await addFavorite({
        contentType: 'radioStation',
        contentId: station.uuid,
        title: station.name,
        thumbnail: station.favicon,
        language: station.language,
        meta: { streamUrl: station.streamUrl, country: station.country },
      });
      setFavIds((prev) => new Set(prev).add(station.uuid));
    }
  }

  return (
    <main className="livetv-page" style={{ paddingBottom: nowPlaying ? 86 : 24 }}>
      <button className="back-link" onClick={() => navigate('/')}>
        ← Tarang
      </button>

      <h1 className="page-title" style={{ color: ACCENT }}>
        CH 01 — Live TV &amp; Radio
      </h1>

      <div className="tab-row">
        <button className={`tab-btn${tab === 'radio' ? ' active' : ''}`} onClick={() => setTab('radio')}>
          Radio
        </button>
        <button className={`tab-btn${tab === 'tv' ? ' active' : ''}`} onClick={() => setTab('tv')}>
          TV
        </button>
      </div>

      {tab === 'radio' && (
        <>
          <form
            className="search-row"
            onSubmit={(e) => {
              e.preventDefault();
              loadStations({ name: query, language: LANG_API_MAP[language] || '' });
            }}
          >
            <input
              className="search-input"
              placeholder="Search stations by name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="search-btn" type="submit" style={{ background: ACCENT }}>
              Search
            </button>
          </form>

          <p className="status-text" style={{ marginBottom: 14 }}>
            Showing top stations{language !== 'All' ? ` in ${language}` : ''} · streams sourced from{' '}
            <a href="https://www.radio-browser.info" target="_blank" rel="noreferrer" style={{ color: ACCENT }}>
              Radio Browser
            </a>
          </p>

          {loading && <p className="status-text">Loading stations…</p>}
          {error && !loading && <p className="status-text error">{error}</p>}

          <ul className="station-list">
            {stations.map((s) => (
              <li key={s.uuid} className="station-row">
                <button className="station-play-btn" style={{ background: ACCENT }} onClick={() => playStation(s)}>
                  ▶
                </button>
                {s.favicon ? <img className="station-icon" src={s.favicon} alt="" /> : <div className="station-icon placeholder" />}
                <div className="station-info">
                  <p className="station-name">{s.name}</p>
                  <p className="station-meta">
                    {[s.country, s.language, s.codec && s.bitrate ? `${s.codec} ${s.bitrate}kbps` : '']
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <button
                  className={`fav-icon-btn${favIds.has(s.uuid) ? ' active' : ''}`}
                  style={{ '--accent': ACCENT }}
                  onClick={() => toggleFavorite(s)}
                  aria-label="Toggle favorite"
                >
                  {favIds.has(s.uuid) ? '★' : '☆'}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {tab === 'tv' && (
        <>
          <p className="status-text" style={{ marginBottom: 14 }}>
            A small, hand-verified starting list of official broadcaster channels — opens their live YouTube page directly.
          </p>
          <ul className="tv-list">
            {TV_CHANNELS.map((ch) => (
              <li key={ch.id} className="tv-row">
                <div className="tv-info">
                  <p className="station-name">{ch.name}</p>
                  <p className="station-meta">
                    {ch.broadcaster} · {ch.language}
                  </p>
                </div>
                <a className="watch-link" style={{ '--accent': ACCENT }} href={ch.url} target="_blank" rel="noreferrer">
                  Watch Live ↗
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      {nowPlaying && (
        <AudioPlayer track={nowPlaying} accentColor={ACCENT} onClose={() => setNowPlaying(null)} />
      )}
    </main>
  );
}
