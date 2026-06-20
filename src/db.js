import Dexie from 'dexie';

// Local-first database — everything lives in the browser via IndexedDB.
// No login, no server, no user data ever leaves the device.
export const db = new Dexie('tarangDB');

db.version(1).stores({
  // contentType: 'movie' | 'podcast' | 'song' | 'station'
  favorites: '++id, contentType, contentId, language, addedAt',
  playlists: '++id, name, contentType, createdAt',
  playlistItems: '++id, playlistId, contentId, contentType, position',
  watchHistory: '++id, contentType, contentId, lastPlayedAt',
  preferences: 'key',
});

// --- Favorites ---
export async function addFavorite(item) {
  return db.favorites.add({ ...item, addedAt: Date.now() });
}

export async function removeFavorite(id) {
  return db.favorites.delete(id);
}

export async function getAllFavorites() {
  const all = await db.favorites.toArray();
  return all.sort((a, b) => b.addedAt - a.addedAt);
}

export async function getFavoritesByType(contentType) {
  return db.favorites.where('contentType').equals(contentType).toArray();
}

export async function getFavorite(contentType, contentId) {
  return db.favorites.where({ contentType, contentId }).first();
}

export async function isFavorite(contentType, contentId) {
  const match = await db.favorites
    .where({ contentType, contentId })
    .first();
  return !!match;
}

// --- Watch / listen history (for "resume where you left off") ---
export async function recordProgress(contentType, contentId, title, progressSeconds, extra = {}) {
  const existing = await db.watchHistory
    .where({ contentType, contentId })
    .first();
  if (existing) {
    return db.watchHistory.update(existing.id, {
      progressSeconds,
      lastPlayedAt: Date.now(),
      ...extra,
    });
  }
  return db.watchHistory.add({
    contentType,
    contentId,
    title,
    progressSeconds,
    lastPlayedAt: Date.now(),
    ...extra,
  });
}

export async function getProgressFor(contentType, contentId) {
  const row = await db.watchHistory.where({ contentType, contentId }).first();
  return row ? row.progressSeconds : 0;
}

export async function getRecentlyPlayed(limit = 10) {
  return db.watchHistory.orderBy('lastPlayedAt').reverse().limit(limit).toArray();
}

// --- Preferences (single key/value rows, e.g. preferred languages, theme) ---
export async function setPreference(key, value) {
  return db.preferences.put({ key, value });
}

export async function getPreference(key, fallback = null) {
  const row = await db.preferences.get(key);
  return row ? row.value : fallback;
}

// --- Data management (Settings page) ---
export async function exportAllData() {
  const [favorites, playlists, playlistItems, watchHistory, preferences] = await Promise.all([
    db.favorites.toArray(),
    db.playlists.toArray(),
    db.playlistItems.toArray(),
    db.watchHistory.toArray(),
    db.preferences.toArray(),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    app: 'Tarang',
    favorites,
    playlists,
    playlistItems,
    watchHistory,
    preferences,
  };
}

export async function clearAllData() {
  await Promise.all([
    db.favorites.clear(),
    db.playlists.clear(),
    db.playlistItems.clear(),
    db.watchHistory.clear(),
    db.preferences.clear(),
  ]);
}
