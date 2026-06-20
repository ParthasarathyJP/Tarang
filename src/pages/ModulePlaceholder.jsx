import { useNavigate } from 'react-router-dom';
import './ModulePlaceholder.css';

export default function ModulePlaceholder({ title, color }) {
  const navigate = useNavigate();
  return (
    <main className="module-placeholder" style={{ '--tile-color': color }}>
      <button className="back-link" onClick={() => navigate('/')}>
        ← Tarang
      </button>
      <h1>{title}</h1>
      <p>This channel is being tuned. Content sourcing for {title.toLowerCase()} comes next.</p>
    </main>
  );
}
