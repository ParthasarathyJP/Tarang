// Deep-links to each platform's plain homepage. Modern apps register
// Android App Links / iOS Universal Links against their own domain, so a
// standard https:// link opens the installed app automatically if present,
// and falls back to the browser otherwise — no need to know any app's
// custom URL scheme (e.g. "mxplayer://").
//
// These are commercially licensed platforms — Tarang doesn't catalog or
// stream their content, just points outward to the real source. Domains
// are believed accurate but unverified at time of writing; please confirm
// before relying on this, and feel free to add more entries once verified.

export const EXTERNAL_VIDEO_SOURCES = [
  {
    name: 'MX Player',
    url: 'https://www.mxplayer.in',
    note: 'Free, ad-supported movies & shows across many Indian languages.',
  },
  {
    name: 'Sun NXT',
    url: 'https://www.sunnxt.com',
    note: 'Free tier with Tamil, Telugu, Kannada, and Malayalam content.',
  },
];

export const EXTERNAL_MUSIC_SOURCES = [
  {
    name: 'Gaana',
    url: 'https://gaana.com',
    note: 'Free, ad-supported Indian film and independent music.',
  },
  {
    name: 'Wynk Music',
    url: 'https://wynk.in',
    note: 'Free, ad-supported Indian music streaming.',
  },
];
