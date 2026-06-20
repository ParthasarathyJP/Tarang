import './ExternalLinks.css';

export default function ExternalLinks({ title, sources, accentColor }) {
  return (
    <section className="external-links" style={{ '--accent': accentColor }}>
      <h2 className="external-title">{title}</h2>
      <p className="external-sub">
        These are commercially licensed platforms — Tarang doesn't host or catalog their content,
        this just opens their own official app or site.
      </p>
      <ul className="external-list">
        {sources.map((s) => (
          <li key={s.name} className="external-row">
            <div className="external-info">
              <p className="external-name">{s.name}</p>
              <p className="external-note">{s.note}</p>
            </div>
            <a className="external-btn" href={s.url} target="_blank" rel="noreferrer">
              Open ↗
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
