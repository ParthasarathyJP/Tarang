import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllFavorites, getRecentlyPlayed, removeFavorite } from '../db';
import AudioPlayer from '../components/AudioPlayer';
import './Library.css';

const TYPE_META = {
  podcast: { label: 'Podcast', color: 'var(--signal-podcast)' },
  podcastEpisode: { label: 'Podcast', color: 'var(--signal-podcast)' },
  radioStation: { label: 'Radio', color: 'var(--signal-live)' },
  movie: { label: 'Movie', color: 'var(--signal-movie)' },
  song: { label: 'Song', color: 'var(--signal-song)' },
  archiveAudio: { label: 'Archive Audio', color: 'var(--signal-song)' },
};

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'podcast', label: 'Podcasts' },
  { key: 'radioStation', label: 'Radio' },
  { key: 'movie', label: 'Movies' },
  { key: 'song', label: 'Songs' },
  { key: 'archiveAudio', label: 'Archive' },
];

function formatAgo(ts) {
  const mins = Math.floor((Date.now() - ts) / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function Library() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [continueItems, setContinueItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [nowPlaying, setNowPlaying] = useState(null);
  const [embed, setEmbed] = useState(null);

  async function refresh() {
    setFavorites(await getAllFavorites());
    setContinueItems(await getRecentlyPlayed(10));
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, []);

  async function unfavorite(id) {
    await removeFavorite(id);
    refresh();
  }

  function resumeContinueItem(item) {
    setEmbed(null);
    setNowPlaying({
      contentType: item.contentType,
      contentId: item.contentId,
      title: item.title,
      subtitle: item.subtitle,
      artwork: item.artwork,
      src: item.src,
    });
  }

  function openFavorite(fav) {
    setEmbed(null);
    setNowPlaying(null);

    if (fav.contentType === 'radioStation') {
      setNowPlaying({
        contentType: 'radioStation',
        contentId: fav.contentId,
        title: fav.title,
        subtitle: (fav.meta && fav.meta.country) || '',
        artwork: fav.thumbnail,
        src: fav.meta && fav.meta.streamUrl,
        live: true,
      });
    } else if (fav.contentType === 'song') {
      setNowPlaying({
        contentType: 'song',
        contentId: fav.contentId,
        title: fav.title,
        subtitle: (fav.meta && fav.meta.artist) || '',
        artwork: fav.thumbnail,
        src: fav.meta && fav.meta.audioUrl,
      });
    } else if (fav.contentType === 'movie' || fav.contentType === 'archiveAudio') {
      setEmbed({ embedUrl: `https://archive.org/embed/${fav.contentId}`, title: fav.title });
    } else if (fav.contentType === 'podcast') {
      navigate('/podcasts', {
        state: {
          openShow: {
            collectionId: Number(fav.contentId),
            title: fav.title,
            artist: (fav.meta && fav.meta.artist) || '',
            artwork: fav.thumbnail,
            feedUrl: fav.meta && fav.meta.feedUrl,
          },
        },
      });
    }
  }

  const filteredFavorites = filter === 'all' ? favorites : favorites.filter((f) => f.contentType === filter);

  return (
    <main className="library-page" style={{ paddingBottom: nowPlaying ? 86 : 24 }}>
      <button className="back-link" onClick={() => navigate('/')}>
        ← Tarang
      </button>

      <h1 className="page-title">My Library</h1>
      <p className="status-text" style={{ marginBottom: 20 }}>
        Everything you've favorited or recently played, across all four channels — saved only on
        this device.
      </p>

      {continueItems.length > 0 && (
        <section style={{ marginBottom: 28 }}>
          <h2 className="section-title">Continue</h2>
          <div className="continue-row">
            {continueItems.map((item) => {
              const meta = TYPE_META[item.contentType] || {};
              const resumable = !!item.src;
              return (
                <button
                  key={item.id}
                  className="continue-card"
                  style={{ '--accent': meta.color || 'var(--text-muted)' }}
                  onClick={() => resumable && resumeContinueItem(item)}
                  disabled={!resumable}
                >
                  {item.artwork ? (
                    <img src={item.artwork} alt="" />
                  ) : (
                    <div className="continue-art placeholder" />
                  )}
                  <p className="continue-title">{item.title}</p>
                  <p className="continue-meta">
                    {meta.label} · {formatAgo(item.lastPlayedAt)}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <h2 className="section-title">Favorites</h2>
        <div className="chip-row">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`filter-chip${filter === f.key ? ' active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filteredFavorites.length === 0 && (
          <p className="status-text">
            Nothing here yet — favorite something with the ☆ button in any channel and it'll show up
            here.
          </p>
        )}

        <ul className="fav-list">
          {filteredFavorites.map((fav) => {
            const meta = TYPE_META[fav.contentType] || {};
            return (
              <li key={fav.id} className="fav-row">
                <button className="fav-row-main" onClick={() => openFavorite(fav)}>
                  {fav.thumbnail ? (
                    <img className="fav-art" src={fav.thumbnail} alt="" />
                  ) : (
                    <div className="fav-art placeholder" />
                  )}
                  <div className="fav-info">
                    <p className="fav-title">{fav.title}</p>
                    <p className="fav-meta" style={{ color: meta.color }}>
                      {meta.label}
                    </p>
                  </div>
                </button>
                <button className="unfav-btn" onClick={() => unfavorite(fav.id)} aria-label="Remove favorite">
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {embed && (
        <div className="embed-overlay" onClick={() => setEmbed(null)}>
          <div className="embed-box" onClick={(e) => e.stopPropagation()}>
            <button className="embed-close" onClick={() => setEmbed(null)}>
              ✕ Close
            </button>
            <div className="player-wrap">
              <iframe src={embed.embedUrl} title={embed.title} allowFullScreen frameBorder="0" />
            </div>
          </div>
        </div>
      )}

      {nowPlaying && (
        <AudioPlayer track={nowPlaying} accentColor={(TYPE_META[nowPlaying.contentType] || {}).color} onClose={() => setNowPlaying(null)} />
      )}
    </main>
  );
}
