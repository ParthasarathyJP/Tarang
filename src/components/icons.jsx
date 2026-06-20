// Minimal line-art icons, hand-drawn to keep zero external dependencies.
// Each takes a `color` and renders at currentColor by default.

export function AntennaIcon({ size = 28, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round">
      <path d="M12 3c3 2 4.5 5 4.5 8.5" />
      <path d="M12 3c-3 2-4.5 5-4.5 8.5" />
      <path d="M12 6.5c1.6 1.2 2.4 2.9 2.4 5" />
      <path d="M12 6.5c-1.6 1.2-2.4 2.9-2.4 5" />
      <circle cx="12" cy="11.5" r="1.4" fill={color} stroke="none" />
      <path d="M12 13v8" />
      <path d="M8 21h8" />
    </svg>
  );
}

export function MicIcon({ size = 28, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <path d="M12 18v3" />
      <path d="M8.5 21h7" />
    </svg>
  );
}

export function FilmIcon({ size = 28, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18" />
      <path d="M3 15h18" />
      <path d="M8 4v5" />
      <path d="M8 15v5" />
      <path d="M16 4v5" />
      <path d="M16 15v5" />
    </svg>
  );
}

export function NoteIcon({ size = 28, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l11-2v13" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </svg>
  );
}
