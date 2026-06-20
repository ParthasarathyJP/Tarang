import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import LiveTV from './pages/LiveTV';
import Podcasts from './pages/Podcasts';
import Movies from './pages/Movies';
import Songs from './pages/Songs';
import Library from './pages/Library';
import Settings from './pages/Settings';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/live" element={<LiveTV />} />
      <Route path="/podcasts" element={<Podcasts />} />
      <Route path="/movies" element={<Movies />} />
      <Route path="/songs" element={<Songs />} />
      <Route path="/library" element={<Library />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  );
}
