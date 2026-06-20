import { useEffect, useRef, useState } from 'react';
import { getProgressFor, recordProgress } from '../db';
import './AudioPlayer.css';

function formatTime(sec = 0) {
  if (!isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function AudioPlayer({ track, accentColor, onClose }) {
  // track = { contentType, contentId, title, subtitle, artwork, src }
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const lastSaveRef = useRef(0);

  useEffect(() => {
    if (!track || track.live) return;
    let cancelled = false;
    getProgressFor(track.contentType, track.contentId).then((saved) => {
      if (!cancelled && audioRef.current && saved > 0) {
        audioRef.current.currentTime = saved;
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track && track.contentId]);

  if (!track) return null;

  function handleTimeUpdate() {
    const t = audioRef.current.currentTime;
    setCurrent(t);
    if (!track.live && t - lastSaveRef.current > 5) {
      lastSaveRef.current = t;
      recordProgress(track.contentType, track.contentId, track.title, t, {
        subtitle: track.subtitle || '',
        artwork: track.artwork || '',
        src: track.src,
      });
    }
  }

  function togglePlay() {
    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  }

  function handleSeek(e) {
    const t = Number(e.target.value);
    audioRef.current.currentTime = t;
    setCurrent(t);
  }

  function handlePause() {
    setPlaying(false);
    if (!track.live) {
      recordProgress(track.contentType, track.contentId, track.title, audioRef.current.currentTime, {
        subtitle: track.subtitle || '',
        artwork: track.artwork || '',
        src: track.src,
      });
    }
  }

  return (
    <div className="audio-player" style={{ '--accent': accentColor }}>
      <audio
        ref={audioRef}
        src={track.src}
        onPlay={() => setPlaying(true)}
        onPause={handlePause}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={(e) => setDuration(e.target.duration)}
        onEnded={() => setPlaying(false)}
        autoPlay
      />
      {track.artwork && <img className="ap-art" src={track.artwork} alt="" />}
      <div className="ap-info">
        <p className="ap-title">{track.title}</p>
        {track.subtitle && <p className="ap-subtitle">{track.subtitle}</p>}
        {track.live ? (
          <span className="ap-live-badge">● LIVE</span>
        ) : (
          <div className="ap-seek-row">
            <span>{formatTime(current)}</span>
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={current}
              onChange={handleSeek}
              className="ap-seek"
            />
            <span>{formatTime(duration)}</span>
          </div>
        )}
      </div>
      <button className="ap-play" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
        {playing ? '⏸' : '▶'}
      </button>
      <button className="ap-close" onClick={onClose} aria-label="Close player">
        ✕
      </button>
    </div>
  );
}
