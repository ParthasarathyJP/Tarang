import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchTracks } from '../api/jamendoApi';
import { searchArchiveAudio } from '../api/archiveAudioApi';
import { searchFilmSongs } from '../api/youtubeApi';
import { addFavorite, getFavorite, getPreference, removeFavorite } from '../db';
import AudioPlayer from '../components/AudioPlayer';
import ExternalLinks from '../components/ExternalLinks';
import { EXTERNAL_MUSIC_SOURCES } from '../data/externalSources';
import './Songs.css';

const ACCENT = 'var(--signal-song)';

const MOODS = [
  { label: 'Sad', tag: 'sad' },
  { label: 'Party', tag: 'party' },
  { label: 'Romantic', tag: 'romantic' },
  { label: 'Energetic', tag: 'energetic' },
  { label: 'Chill / Melody', tag: 'chillout' },
  { label: 'Happy', tag: 'happy' },
  { label: 'Instrumental', tag: 'instrumental' },
];

export default function Songs() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('free');
  const [homeLanguage, setHomeLanguage] = useState('All');

  // Free & open music (Jamendo)
  const [mood, setMood] = useState('');
  const [term, setTerm] = useState('');
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [needsClientId, setNeedsClientId] = useState(false);
  const [favIds, setFavIds] = useState(new Set());
  const [nowPlaying, setNowPlaying] = useState(null);

  // Classical & Folk (Internet Archive audio)
  const [archiveTerm, setArchiveTerm] = useState('');
  const [archiveLangActive, setArchiveLangActive] = useState(true);
  const [archiveTracks, setArchiveTracks] = useState([]);
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [archiveError, setArchiveError] = useState('');
  const [selectedArchiveTrack, setSelectedArchiveTrack] = useState(null);
  const [archiveFav, setArchiveFav] = useState(false);

  // Find film songs (YouTube search + embed)
  const [director, setDirector] = useState('');
  const [singer, setSinger] = useState('');
  const [movie, setMovie] = useState('');
  const [ytVideos, setYtVideos] = useState([]);
  const [ytLoading, setYtLoading] = useState(false);
  const [ytError, setYtError] = useState('');
  const [ytNeedsApiKey, setYtNeedsApiKey] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [ytSearched, setYtSearched] = useState(false);

  useEffect(() => {
    getPreference('language', 'All').then((lang) => {
      setHomeLanguage(lang);
      loadArchiveTracks('', lang !== 'All' ? lang : '');
    });
    loadTracks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Free & open music ---
  async function loadTracks(nextMood = mood, nextTerm = term) {
    setLoading(true);
    setError('');
    setNeedsClientId(false);
    try {
      const data = await searchTracks({ mood: nextMood, term: nextTerm });
      setTracks(data.tracks || []);
      if (data.needsClientId) {
        setNeedsClientId(true);
        setError(data.error || 'A Jamendo client_id is required.');
      } else if ((data.tracks || []).length === 0) {
        setError(data.error || 'No songs found. Try a different mood or search.');
      }
      refreshFavStatus(data.tracks || []);
    } catch (e) {
      setError(e.message || 'Could not load songs. Check your connection.');
    } finally {
      setLoading(false);
    }
  }

  async function refreshFavStatus(list) {
    const ids = new Set();
    for (const t of list) {
      const fav = await getFavorite('song', String(t.id));
      if (fav) ids.add(t.id);
    }
    setFavIds(ids);
  }

  function chooseMood(tagValue) {
    const next = tagValue === mood ? '' : tagValue;
    setMood(next);
    loadTracks(next, term);
  }

  function playTrack(track) {
    setNowPlaying({
      contentType: 'song',
      contentId: String(track.id),
      title: track.title,
      subtitle: track.artist,
      artwork: track.image,
      src: track.audioUrl,
    });
  }

  async function toggleFavorite(track) {
    const id = String(track.id);
    const existing = await getFavorite('song', id);
    if (existing) {
      await removeFavorite(existing.id);
      setFavIds((prev) => {
        const next = new Set(prev);
        next.delete(track.id);
        return next;
      });
    } else {
      await addFavorite({
        contentType: 'song',
        contentId: id,
        title: track.title,
        thumbnail: track.image,
        language: '',
        meta: { artist: track.artist, album: track.album, audioUrl: track.audioUrl },
      });
      setFavIds((prev) => new Set(prev).add(track.id));
    }
  }

  // --- Classical & Folk (Internet Archive) ---
  async function loadArchiveTracks(nextTerm = archiveTerm, langOverride) {
    const lang = langOverride !== undefined ? langOverride : (archiveLangActive && homeLanguage !== 'All' ? homeLanguage : '');
    setArchiveLoading(true);
    setArchiveError('');
    setSelectedArchiveTrack(null);
    try {
      const r = await searchArchiveAudio({ language: lang, term: nextTerm });
      setArchiveTracks(r);
      if (r.length === 0) {
        setArchiveError(
          lang
            ? `No ${homeLanguage} recordings found. Internet Archive's audio collection is uneven across languages — try "Show all languages" below.`
            : 'No recordings found. Try a different search.'
        );
      }
    } catch (e) {
      setArchiveError(e.message || 'Could not load recordings.');
    } finally {
      setArchiveLoading(false);
    }
  }

  function clearArchiveLanguage() {
    setArchiveLangActive(false);
    loadArchiveTracks(archiveTerm, '');
  }

  async function openArchiveTrack(track) {
    setSelectedArchiveTrack(track);
    const fav = await getFavorite('archiveAudio', track.identifier);
    setArchiveFav(!!fav);
  }

  async function toggleArchiveFavorite() {
    const existing = await getFavorite('archiveAudio', selectedArchiveTrack.identifier);
    if (existing) {
      await removeFavorite(existing.id);
      setArchiveFav(false);
    } else {
      await addFavorite({
        contentType: 'archiveAudio',
        contentId: selectedArchiveTrack.identifier,
        title: selectedArchiveTrack.title,
        thumbnail: selectedArchiveTrack.thumbnail,
        language: selectedArchiveTrack.language,
      });
      setArchiveFav(true);
    }
  }

  // --- Find film songs (YouTube) ---
  async function runFilmSearch(e) {
    if (e) e.preventDefault();
    setYtLoading(true);
    setYtError('');
    setYtNeedsApiKey(false);
    setSelectedVideo(null);
    setYtSearched(true);
    try {
      const data = await searchFilmSongs({ movie, director, singer });
      setYtVideos(data.videos || []);
      if (data.needsApiKey) {
        setYtNeedsApiKey(true);
        setYtError(data.error);
      } else if ((data.videos || []).length === 0) {
        setYtError(data.error || 'No results. Try fewer fields or different spelling.');
      }
    } catch (e2) {
      setYtError(e2.message || 'Search failed.');
    } finally {
      setYtLoading(false);
    }
  }

  function openYoutubeDirectly() {
    const q = [movie, director, singer].filter((s) => s.trim()).join(' ') + ' song';
    window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, '_blank', 'noreferrer');
  }

  return (
    <main className="songs-page" style={{ paddingBottom: tab === 'free' && nowPlaying ? 86 : 24 }}>
      <button className="back-link" onClick={() => navigate('/')}>
        ← Tarang
      </button>

      <h1 className="page-title" style={{ color: ACCENT }}>
        CH 04 — Songs
      </h1>

      <div className="tab-row">
        <button className={`tab-btn${tab === 'free' ? ' active' : ''}`} onClick={() => setTab('free')}>
          Free Music
        </button>
        <button className={`tab-btn${tab === 'archive' ? ' active' : ''}`} onClick={() => setTab('archive')}>
          Classical &amp; Folk
        </button>
        <button className={`tab-btn${tab === 'film' ? ' active' : ''}`} onClick={() => setTab('film')}>
          Find Film Songs
        </button>
      </div>

      {tab === 'free' && (
        <>
          <p className="status-text" style={{ marginBottom: 12 }}>
            Free, openly-licensed tracks from{' '}
            <a href="https://www.jamendo.com" target="_blank" rel="noreferrer" style={{ color: ACCENT }}>
              Jamendo
            </a>{' '}
            — independent artists, not film soundtracks.
          </p>

          {homeLanguage !== 'All' && (
            <p className="status-text warn">
              Heads up: Jamendo has no field for a song's sung language, so the {homeLanguage} filter
              can't apply here. Try the <strong>Classical &amp; Folk</strong> or{' '}
              <strong>Find Film Songs</strong> tabs for {homeLanguage} content.
            </p>
          )}

          {needsClientId && (
            <p className="status-text warn">
              This needs a free Jamendo client_id to work. Register one at{' '}
              <a href="https://devportal.jamendo.com" target="_blank" rel="noreferrer">
                devportal.jamendo.com
              </a>
              , then add it to <code>.env</code> as <code>JAMENDO_CLIENT_ID</code> and restart{' '}
              <code>netlify dev</code>.
            </p>
          )}

          <form
            className="search-row"
            onSubmit={(e) => {
              e.preventDefault();
              loadTracks(mood, term);
            }}
          >
            <input
              className="search-input"
              placeholder="Search by artist or track name..."
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
            <button className="search-btn" type="submit" style={{ background: ACCENT }}>
              Search
            </button>
          </form>

          <div className="chip-row">
            {MOODS.map((m) => (
              <button
                key={m.tag}
                className={`mood-chip${m.tag === mood ? ' active' : ''}`}
                style={{ '--accent': ACCENT }}
                onClick={() => chooseMood(m.tag)}
              >
                {m.label}
              </button>
            ))}
          </div>

          {loading && <p className="status-text">Loading songs…</p>}
          {error && !loading && !needsClientId && <p className="status-text error">{error}</p>}

          <ul className="track-list">
            {tracks.map((t) => (
              <li key={t.id} className="track-row">
                <button className="track-play-btn" style={{ background: ACCENT }} onClick={() => playTrack(t)}>
                  ▶
                </button>
                {t.image ? <img className="track-art" src={t.image} alt="" /> : <div className="track-art placeholder" />}
                <div className="track-info">
                  <p className="track-title">{t.title}</p>
                  <p className="track-meta">{t.artist}</p>
                </div>
                <button
                  className={`fav-icon-btn${favIds.has(t.id) ? ' active' : ''}`}
                  style={{ '--accent': ACCENT }}
                  onClick={() => toggleFavorite(t)}
                  aria-label="Toggle favorite"
                >
                  {favIds.has(t.id) ? '★' : '☆'}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {tab === 'archive' && !selectedArchiveTrack && (
        <>
          <p className="status-text" style={{ marginBottom: 12 }}>
            Public-domain and openly-licensed recordings — classical, folk, devotional, and old
            gramophone-era audio — from{' '}
            <a href="https://archive.org" target="_blank" rel="noreferrer" style={{ color: ACCENT }}>
              Internet Archive
            </a>
            . Coverage varies a lot by language.
          </p>

          {archiveLangActive && homeLanguage !== 'All' && (
            <p className="status-text lang-status">
              Showing {homeLanguage} recordings ·{' '}
              <button className="link-btn" style={{ color: ACCENT }} onClick={clearArchiveLanguage}>
                Show all languages
              </button>
            </p>
          )}

          <form
            className="search-row"
            onSubmit={(e) => {
              e.preventDefault();
              loadArchiveTracks(archiveTerm);
            }}
          >
            <input
              className="search-input"
              placeholder="Search by title, artist, or raga..."
              value={archiveTerm}
              onChange={(e) => setArchiveTerm(e.target.value)}
            />
            <button className="search-btn" type="submit" style={{ background: ACCENT }}>
              Search
            </button>
          </form>

          {archiveLoading && <p className="status-text">Loading recordings…</p>}
          {archiveError && !archiveLoading && <p className="status-text error">{archiveError}</p>}

          <div className="movie-grid">
            {archiveTracks.map((t) => (
              <button key={t.identifier} className="movie-card" onClick={() => openArchiveTrack(t)}>
                <img src={t.thumbnail} alt="" loading="lazy" />
                <p className="movie-title">{t.title}</p>
                <p className="movie-meta">{[t.creator, t.year].filter(Boolean).join(' · ')}</p>
              </button>
            ))}
          </div>
        </>
      )}

      {tab === 'archive' && selectedArchiveTrack && (
        <div className="movie-detail">
          <button className="back-link" onClick={() => setSelectedArchiveTrack(null)}>
            ← Browse
          </button>
          <div className="player-wrap">
            <iframe src={selectedArchiveTrack.embedUrl} title={selectedArchiveTrack.title} allowFullScreen frameBorder="0" />
          </div>
          <h1 className="page-title" style={{ color: ACCENT }}>
            {selectedArchiveTrack.title}
          </h1>
          <p className="movie-meta">
            {[selectedArchiveTrack.creator, selectedArchiveTrack.year, selectedArchiveTrack.language]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <button className={`fav-btn${archiveFav ? ' active' : ''}`} style={{ '--accent': ACCENT }} onClick={toggleArchiveFavorite}>
            {archiveFav ? '★ Favorited' : '☆ Favorite this recording'}
          </button>
          {selectedArchiveTrack.description && <p className="movie-desc">{selectedArchiveTrack.description}</p>}
        </div>
      )}

      {tab === 'film' && (
        <>
          <p className="status-text" style={{ marginBottom: 16 }}>
            Film songs are commercially licensed, so we don't host or catalog them — this searches
            YouTube's official catalog and plays the rights holder's own video, embedded directly.
          </p>

          {ytNeedsApiKey && (
            <p className="status-text warn">
              This needs a free YouTube Data API key. Get one from{' '}
              <a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noreferrer">
                Google Cloud Console
              </a>{' '}
              (enable "YouTube Data API v3", create an API key), then add it to <code>.env</code> as{' '}
              <code>YOUTUBE_API_KEY</code> and restart <code>netlify dev</code>.
            </p>
          )}

          <form className="film-form" onSubmit={runFilmSearch}>
            <label>
              Movie
              <input value={movie} onChange={(e) => setMovie(e.target.value)} placeholder="e.g. Roja" />
            </label>
            <label>
              Music Director
              <input value={director} onChange={(e) => setDirector(e.target.value)} placeholder="e.g. A.R. Rahman" />
            </label>
            <label>
              Singer
              <input value={singer} onChange={(e) => setSinger(e.target.value)} placeholder="e.g. S.P. Balasubrahmanyam" />
            </label>
            <div className="film-btn-row">
              <button className="search-btn" style={{ background: ACCENT }} type="submit">
                Search
              </button>
              <button className="link-btn" type="button" style={{ color: ACCENT }} onClick={openYoutubeDirectly}>
                or open full YouTube search ↗
              </button>
            </div>
          </form>

          {ytLoading && <p className="status-text">Searching…</p>}
          {ytError && !ytLoading && !ytNeedsApiKey && <p className="status-text error">{ytError}</p>}

          {selectedVideo && (
            <div className="player-wrap" style={{ marginTop: 18 }}>
              <iframe
                src={`https://www.youtube.com/embed/${selectedVideo}`}
                title="Film song player"
                allowFullScreen
                allow="autoplay; encrypted-media"
                frameBorder="0"
              />
            </div>
          )}

          {ytSearched && !ytLoading && (
            <div className="movie-grid" style={{ marginTop: 18 }}>
              {ytVideos.map((v) => (
                <button key={v.videoId} className="movie-card" onClick={() => setSelectedVideo(v.videoId)}>
                  <img src={v.thumbnail} alt="" loading="lazy" />
                  <p className="movie-title">{v.title}</p>
                  <p className="movie-meta">{v.channelTitle}</p>
                </button>
              ))}
            </div>
          )}

          <ExternalLinks title="Looking for more film & commercial music?" sources={EXTERNAL_MUSIC_SOURCES} accentColor={ACCENT} />
        </>
      )}

      {tab === 'free' && nowPlaying && (
        <AudioPlayer track={nowPlaying} accentColor={ACCENT} onClose={() => setNowPlaying(null)} />
      )}
    </main>
  );
}
