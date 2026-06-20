import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchMovies } from '../api/archiveApi';
import { addFavorite, getFavorite, getPreference, removeFavorite } from '../db';
import ExternalLinks from '../components/ExternalLinks';
import { EXTERNAL_VIDEO_SOURCES } from '../data/externalSources';
import './Movies.css';

const ACCENT = 'var(--signal-movie)';

const GENRES = [
  'Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Western',
  'Film Noir', 'Documentary', 'Thriller', 'Musical', 'Animation',
  'Romance', 'Mystery', 'Crime', 'Adventure', 'Fantasy', 'War',
];

export default function Movies() {
  const navigate = useNavigate();
  const [genre, setGenre] = useState('');
  const [term, setTerm] = useState('');
  const [language, setLanguage] = useState('All');
  const [languageActive, setLanguageActive] = useState(true);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [selected, setSelected] = useState(null);
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    getPreference('language', 'All').then((lang) => {
      setLanguage(lang);
      runSearch(genre, term, lang !== 'All' && languageActive ? lang : '');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runSearch(nextGenre = genre, nextTerm = term, nextLanguage) {
    const langParam = nextLanguage !== undefined ? nextLanguage : (languageActive && language !== 'All' ? language : '');
    setLoading(true);
    setError('');
    setSelected(null);
    try {
      const r = await searchMovies({ genre: nextGenre, term: nextTerm, language: langParam });
      setMovies(r);
      if (r.length === 0) {
        setError(
          langParam
            ? `No ${language} movies found for this filter. Internet Archive's public-domain catalog is mostly English — try "Show all languages" below.`
            : 'No movies found. Try a different genre or search.'
        );
      }
    } catch (e) {
      setError(e.message || 'Could not load movies. Check your connection.');
    } finally {
      setLoading(false);
    }
  }

  function clearLanguageFilter() {
    setLanguageActive(false);
    runSearch(genre, term, '');
  }

  function chooseGenre(g) {
    const next = g === genre ? '' : g;
    setGenre(next);
    runSearch(next, term);
  }

  async function openMovie(movie) {
    setSelected(movie);
    const fav = await getFavorite('movie', movie.identifier);
    setIsFav(!!fav);
  }

  async function toggleFavorite() {
    const existing = await getFavorite('movie', selected.identifier);
    if (existing) {
      await removeFavorite(existing.id);
      setIsFav(false);
    } else {
      await addFavorite({
        contentType: 'movie',
        contentId: selected.identifier,
        title: selected.title,
        thumbnail: selected.thumbnail,
        language: '',
        meta: { creator: selected.creator, year: selected.year },
      });
      setIsFav(true);
    }
  }

  return (
    <main className="movies-page">
      <button className="back-link" onClick={() => (selected ? setSelected(null) : navigate('/'))}>
        {selected ? '← Browse' : '← Tarang'}
      </button>

      {!selected && (
        <>
          <h1 className="page-title" style={{ color: ACCENT }}>
            CH 03 — Movies &amp; OTT
          </h1>
          <p className="status-text" style={{ marginBottom: 14 }}>
            Public-domain films from{' '}
            <a href="https://archive.org" target="_blank" rel="noreferrer" style={{ color: ACCENT }}>
              Internet Archive
            </a>
            . Search matches title, director, and description text — actor/cast search is best-effort,
            since not every film has structured cast data.
          </p>

          {languageActive && language !== 'All' && (
            <p className="status-text lang-status">
              Showing {language} films (from your home screen language filter) ·{' '}
              <button className="link-btn" style={{ color: ACCENT }} onClick={clearLanguageFilter}>
                Show all languages
              </button>
            </p>
          )}

          <form
            className="search-row"
            onSubmit={(e) => {
              e.preventDefault();
              runSearch(genre, term);
            }}
          >
            <input
              className="search-input"
              placeholder="Search by title, director, or actor name..."
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
            <button className="search-btn" type="submit" style={{ background: ACCENT }}>
              Search
            </button>
          </form>

          <div className="chip-row">
            {GENRES.map((g) => (
              <button
                key={g}
                className={`genre-chip${g === genre ? ' active' : ''}`}
                style={{ '--accent': ACCENT }}
                onClick={() => chooseGenre(g)}
              >
                {g}
              </button>
            ))}
          </div>

          {loading && <p className="status-text">Loading movies…</p>}
          {error && !loading && <p className="status-text error">{error}</p>}

          <div className="movie-grid">
            {movies.map((m) => (
              <button key={m.identifier} className="movie-card" onClick={() => openMovie(m)}>
                <img src={m.thumbnail} alt="" loading="lazy" />
                <p className="movie-title">{m.title}</p>
                <p className="movie-meta">
                  {[m.creator, m.year].filter(Boolean).join(' · ')}
                </p>
              </button>
            ))}
          </div>

          <ExternalLinks title="Looking for current movies & shows?" sources={EXTERNAL_VIDEO_SOURCES} accentColor={ACCENT} />
        </>
      )}

      {selected && (
        <div className="movie-detail">
          <div className="player-wrap">
            <iframe
              src={selected.embedUrl}
              title={selected.title}
              allowFullScreen
              frameBorder="0"
            />
          </div>
          <h1 className="page-title" style={{ color: ACCENT }}>
            {selected.title}
          </h1>
          <p className="movie-meta">
            {[selected.creator, selected.year].filter(Boolean).join(' · ')}
          </p>
          {selected.subject.length > 0 && (
            <div className="tag-row">
              {selected.subject.slice(0, 6).map((s) => (
                <span key={s} className="tag-pill">
                  {s}
                </span>
              ))}
            </div>
          )}
          <button
            className={`fav-btn${isFav ? ' active' : ''}`}
            style={{ '--accent': ACCENT }}
            onClick={toggleFavorite}
          >
            {isFav ? '★ Favorited' : '☆ Favorite this movie'}
          </button>
          {selected.description && <p className="movie-desc">{selected.description}</p>}
        </div>
      )}
    </main>
  );
}
