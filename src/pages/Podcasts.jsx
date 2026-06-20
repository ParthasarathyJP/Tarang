import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { searchPodcasts, getEpisodes } from '../api/podcastApi';
import { addFavorite, getFavorite, getPreference, removeFavorite } from '../db';
import AudioPlayer from '../components/AudioPlayer';
import './Podcasts.css';

const ACCENT = 'var(--signal-podcast)';

const SUGGESTIONS_BY_LANG = {
  Tamil: ['Tamil podcast', 'Tamil comedy', 'Tamil news'],
  Hindi: ['Hindi podcast', 'Hindi kahani', 'Bollywood podcast'],
  Telugu: ['Telugu podcast', 'Telugu news'],
  Malayalam: ['Malayalam podcast'],
  Kannada: ['Kannada podcast'],
  Bengali: ['Bengali podcast'],
  Marathi: ['Marathi podcast'],
  English: ['News', 'True crime', 'Comedy', 'Technology'],
  Spanish: ['Podcast en español', 'Noticias'],
  French: ['Podcast français'],
  Arabic: ['بودكاست عربي'],
  All: ['News', 'Comedy', 'Tamil podcast', 'Hindi podcast', 'True crime'],
};

export default function Podcasts() {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState(SUGGESTIONS_BY_LANG.All);

  const [selectedShow, setSelectedShow] = useState(null);
  const [episodeData, setEpisodeData] = useState(null);
  const [episodesLoading, setEpisodesLoading] = useState(false);
  const [isFav, setIsFav] = useState(false);

  const [nowPlaying, setNowPlaying] = useState(null);

  useEffect(() => {
    getPreference('language', 'All').then((lang) => {
      setSuggestions(SUGGESTIONS_BY_LANG[lang] || SUGGESTIONS_BY_LANG.All);
    });
    if (location.state && location.state.openShow) {
      openShow(location.state.openShow);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runSearch(term) {
    setQuery(term);
    setError('');
    setLoading(true);
    setSelectedShow(null);
    try {
      const r = await searchPodcasts(term);
      setResults(r);
      if (r.length === 0) setError('No shows found. Try a different search.');
    } catch (e) {
      setError(e.message || 'Search failed. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  async function openShow(show) {
    setSelectedShow(show);
    setEpisodeData(null);
    setEpisodesLoading(true);
    setError('');
    const fav = await getFavorite('podcast', String(show.collectionId));
    setIsFav(!!fav);
    try {
      const data = await getEpisodes(show.feedUrl);
      setEpisodeData(data);
    } catch (e) {
      setError(e.message || 'Could not load episodes for this show.');
    } finally {
      setEpisodesLoading(false);
    }
  }

  async function toggleFavoriteShow() {
    const contentId = String(selectedShow.collectionId);
    const existing = await getFavorite('podcast', contentId);
    if (existing) {
      await removeFavorite(existing.id);
      setIsFav(false);
    } else {
      await addFavorite({
        contentType: 'podcast',
        contentId,
        title: selectedShow.title,
        thumbnail: selectedShow.artwork,
        language: '',
        meta: { feedUrl: selectedShow.feedUrl, artist: selectedShow.artist },
      });
      setIsFav(true);
    }
  }

  function playEpisode(ep) {
    setNowPlaying({
      contentType: 'podcastEpisode',
      contentId: `${selectedShow.collectionId}-${ep.id}`,
      title: ep.title,
      subtitle: selectedShow.title,
      artwork: ep.image || selectedShow.artwork,
      src: ep.audioUrl,
    });
  }

  return (
    <main className="podcasts-page" style={{ paddingBottom: nowPlaying ? 86 : 24 }}>
      <button className="back-link" onClick={() => navigate('/')}>
        ← Tarang
      </button>

      {!selectedShow && (
        <>
          <h1 className="page-title" style={{ color: ACCENT }}>
            CH 02 — Podcasts
          </h1>

          <form
            className="search-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim()) runSearch(query);
            }}
          >
            <input
              className="search-input"
              placeholder="Search shows, hosts, topics..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="search-btn" type="submit" style={{ background: ACCENT }}>
              Search
            </button>
          </form>

          <div className="chip-row">
            {suggestions.map((s) => (
              <button key={s} className="suggestion-chip" onClick={() => runSearch(s)}>
                {s}
              </button>
            ))}
          </div>

          {loading && <p className="status-text">Searching…</p>}
          {error && !loading && <p className="status-text error">{error}</p>}

          <div className="show-grid">
            {results.map((show) => (
              <button key={show.collectionId} className="show-card" onClick={() => openShow(show)}>
                <img src={show.artwork} alt="" />
                <p className="show-title">{show.title}</p>
                <p className="show-artist">{show.artist}</p>
              </button>
            ))}
          </div>
        </>
      )}

      {selectedShow && (
        <>
          <button className="back-link" onClick={() => setSelectedShow(null)}>
            ← Search results
          </button>

          <div className="show-header">
            <img src={selectedShow.artwork} alt="" className="show-header-art" />
            <div>
              <h1 className="page-title" style={{ color: ACCENT }}>
                {selectedShow.title}
              </h1>
              <p className="show-artist">{selectedShow.artist}</p>
              <button
                className={`fav-btn${isFav ? ' active' : ''}`}
                style={{ '--accent': ACCENT }}
                onClick={toggleFavoriteShow}
              >
                {isFav ? '★ Favorited' : '☆ Favorite this show'}
              </button>
            </div>
          </div>

          {episodesLoading && <p className="status-text">Loading episodes…</p>}
          {error && !episodesLoading && <p className="status-text error">{error}</p>}

          <ul className="episode-list">
            {episodeData &&
              episodeData.episodes.map((ep) => (
                <li key={ep.id} className="episode-row">
                  <button className="ep-play-btn" style={{ background: ACCENT }} onClick={() => playEpisode(ep)}>
                    ▶
                  </button>
                  <div className="ep-info">
                    <p className="ep-title">{ep.title}</p>
                    <p className="ep-meta">
                      {ep.pubDate && new Date(ep.pubDate).toLocaleDateString()}
                      {ep.duration ? ` · ${ep.duration}` : ''}
                    </p>
                    {ep.description && <p className="ep-desc">{ep.description}</p>}
                  </div>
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
