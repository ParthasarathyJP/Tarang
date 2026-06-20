import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearAllData, exportAllData, getPreference, setPreference } from '../db';
import './Settings.css';

const LANGUAGES = [
  'All', 'Tamil', 'Hindi', 'Telugu', 'Malayalam', 'Kannada',
  'Bengali', 'Marathi', 'English', 'Spanish', 'French', 'Arabic',
];

const SOURCES = [
  {
    channel: 'CH 01 — Live TV & Radio',
    color: 'var(--signal-live)',
    items: [
      { name: 'Radio Browser', url: 'https://www.radio-browser.info', note: 'Free, open-source, community-maintained directory of official internet radio streams.' },
      { name: 'Official broadcaster YouTube channels', note: 'TV links open each broadcaster\'s own verified channel directly — nothing is hosted by Tarang.' },
    ],
  },
  {
    channel: 'CH 02 — Podcasts',
    color: 'var(--signal-podcast)',
    items: [
      { name: 'iTunes Search API', url: 'https://itunes.apple.com', note: 'Show discovery — free, no key required.' },
      { name: 'Each show\'s own public RSS feed', note: 'Episode audio streams directly from the podcast\'s own host.' },
    ],
  },
  {
    channel: 'CH 03 — Movies & OTT',
    color: 'var(--signal-movie)',
    items: [
      { name: 'Internet Archive', url: 'https://archive.org', note: 'Public-domain films, played via Internet Archive\'s own official embedded player.' },
      { name: 'MX Player, Sun NXT (external links)', note: 'Commercially licensed platforms — Tarang links out to their own homepage, doesn\'t host or catalog their content.' },
    ],
  },
  {
    channel: 'CH 04 — Songs',
    color: 'var(--signal-song)',
    items: [
      { name: 'Jamendo', url: 'https://www.jamendo.com', note: 'Free, Creative Commons-licensed independent music.' },
      { name: 'Internet Archive (audio)', url: 'https://archive.org', note: 'Public-domain and openly-licensed classical, folk, and devotional recordings.' },
      { name: 'YouTube Data API', url: 'https://www.youtube.com', note: 'Film song search — plays the rights holder\'s own official video, embedded directly. Tarang doesn\'t host or catalog commercial music.' },
      { name: 'Gaana, Wynk Music (external links)', note: 'Commercially licensed platforms — Tarang links out to their own homepage, doesn\'t host or catalog their content.' },
    ],
  },
];

export default function Settings() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState('All');
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    getPreference('language', 'All').then(setLanguage);
  }, []);

  function chooseLanguage(lang) {
    setLanguage(lang);
    setPreference('language', lang);
  }

  async function handleClearData() {
    await clearAllData();
    setConfirmingClear(false);
    setCleared(true);
    setLanguage('All');
  }

  async function handleExportData() {
    const data = await exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tarang-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="settings-page">
      <button className="back-link" onClick={() => navigate('/')}>
        ← Tarang
      </button>

      <h1 className="page-title">Settings</h1>

      <section className="settings-section">
        <h2 className="section-title">Active Language</h2>
        <p className="status-text">
          Used as the default filter across Live TV/Radio, Movies, and the Classical &amp; Folk
          archive. (Jamendo's free music doesn't support this — see Sources below.)
        </p>
        <div className="chip-row">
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
        </div>
      </section>

      <section className="settings-section">
        <h2 className="section-title">Your Data</h2>
        <p className="status-text">
          Everything — favorites, listening history, this language setting — is stored only in this
          browser via IndexedDB. Nothing is ever sent anywhere. Clearing it here is permanent and
          can't be undone.
        </p>

        <div className="data-btn-row">
          <button className="secondary-btn" onClick={handleExportData}>
            Export my data (JSON)
          </button>
        </div>

        {!confirmingClear && !cleared && (
          <button className="danger-btn" onClick={() => setConfirmingClear(true)}>
            Clear all local data
          </button>
        )}

        {confirmingClear && (
          <div className="confirm-box">
            <p>This removes all favorites, listening history, and your language setting. Are you sure?</p>
            <div className="confirm-actions">
              <button className="danger-btn" onClick={handleClearData}>
                Yes, clear everything
              </button>
              <button className="cancel-btn" onClick={() => setConfirmingClear(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {cleared && <p className="status-text success">Done — all local data has been cleared.</p>}
      </section>

      <section className="settings-section">
        <h2 className="section-title">About &amp; Sources</h2>
        <p className="status-text" style={{ marginBottom: 16 }}>
          Tarang is free and open source — no login, no ads, no tracking. Each channel is built on
          top of legitimate free or openly-licensed sources, credited here:
        </p>

        {SOURCES.map((group) => (
          <div key={group.channel} className="source-group">
            <h3 className="source-channel" style={{ color: group.color }}>
              {group.channel}
            </h3>
            <ul className="source-list">
              {group.items.map((item) => (
                <li key={item.name}>
                  <strong>{item.url ? <a href={item.url} target="_blank" rel="noreferrer">{item.name}</a> : item.name}</strong>
                  {' — '}
                  {item.note}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </main>
  );
}
