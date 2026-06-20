import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FrequencyDial from '../components/FrequencyDial';
import { AntennaIcon, MicIcon, FilmIcon, NoteIcon } from '../components/icons';
import { getPreference, setPreference } from '../db';
import './Home.css';

const LANGUAGES = [
  'All',
  'Tamil',
  'Hindi',
  'Telugu',
  'Malayalam',
  'Kannada',
  'Bengali',
  'Marathi',
  'English',
  'Spanish',
  'French',
  'Arabic',
];

const MODULES = [
  {
    id: 'live',
    ch: 'CH 01',
    name: 'Live TV & Radio',
    desc: 'Official public broadcasts, tuned in from around the world.',
    color: 'var(--signal-live)',
    Icon: AntennaIcon,
    path: '/live',
  },
  {
    id: 'podcasts',
    ch: 'CH 02',
    name: 'Podcasts',
    desc: 'Shows and conversations, open and free by design.',
    color: 'var(--signal-podcast)',
    Icon: MicIcon,
    path: '/podcasts',
  },
  {
    id: 'movies',
    ch: 'CH 03',
    name: 'Movies & OTT',
    desc: 'Public-domain films and free legal streams.',
    color: 'var(--signal-movie)',
    Icon: FilmIcon,
    path: '/movies',
  },
  {
    id: 'songs',
    ch: 'CH 04',
    name: 'Songs',
    desc: 'Free and openly licensed music.',
    color: 'var(--signal-song)',
    Icon: NoteIcon,
    path: '/songs',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState('All');

  useEffect(() => {
    getPreference('language', 'All').then(setLanguage);
  }, []);

  function chooseLanguage(lang) {
    setLanguage(lang);
    setPreference('language', lang);
  }

  return (
    <main className="home">
      <header className="home-header">
        <div className="home-header-top">
          <div>
            <h1 className="brand">Tarang</h1>
            <p className="tagline">Free OTT, podcasts, live TV &amp; radio, songs — every language, no login.</p>
          </div>
          <div className="header-actions">
            <button className="library-link" onClick={() => navigate('/library')}>
              ★ My Library
            </button>
            <button className="library-link" onClick={() => navigate('/settings')}>
              ⚙ Settings
            </button>
          </div>
        </div>
      </header>

      <nav className="lang-row" aria-label="Filter by language">
        {LANGUAGES.map((lang) => (
          <button
            key={lang}
            className={`lang-chip${lang === language ? ' active' : ''}`}
            onClick={() => chooseLanguage(lang)}
            aria-pressed={lang === language}
          >
            {lang}
          </button>
        ))}
      </nav>

      <FrequencyDial />

      <div className="module-grid">
        {MODULES.map(({ id, ch, name, desc, color, Icon, path }) => (
          <button
            key={id}
            className="module-tile"
            style={{ '--tile-color': color }}
            onClick={() => navigate(path)}
          >
            <Icon className="module-icon" color={color} />
            <span className="module-ch">{ch}</span>
            <div>
              <p className="module-name">{name}</p>
              <p className="module-desc">{desc}</p>
            </div>
          </button>
        ))}
      </div>

      <footer className="home-footer">
        Free &amp; open source · No login required · Your data stays on your device
      </footer>
    </main>
  );
}
