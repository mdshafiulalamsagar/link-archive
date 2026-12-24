/* ============================================================
   The Archive — main application logic
   Step 4: Firebase init + Google Sign-In only
   ============================================================ */

/* ---------- 1. Firebase config ----------
   IMPORTANT: replace the whole object below with the one you
   copied from Firebase Console (Project settings → Your apps).
   Keep the keys exactly as in your console output.
------------------------------------------- */
const firebaseConfig = {
  apiKey: "AIzaSyAdq-jMh2OjD7UdYVJWcT_z74pYO-RWNDY",
  authDomain: "link-archive-f58e8.firebaseapp.com",
  projectId: "link-archive-f58e8",
  storageBucket: "link-archive-f58e8.firebasestorage.app",
  messagingSenderId: "505318889871",
  appId: "1:505318889871:web:40aa00c003e4cfccfb13fa"
};

/* ============================================================
   The Archive — main application logic
   Step 5: Firestore load/save + home category grid
   ============================================================ */

/* ---------- 2. Init ---------- */
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

/* ---------- 3. Inline SVG icons (thin line style) ---------- */
const ICONS = {
  /* --- existing keys (keep these — old categories depend on them) --- */
  food: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
  cloth: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>`,
  music: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  travel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="18" rx="2"/><line x1="7" y1="3" x2="7" y2="21"/><line x1="17" y1="3" x2="17" y2="21"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/><line x1="17" y1="17" x2="22" y2="17"/></svg>`,
  tech: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  art: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 1 0 0 20 4 4 0 0 0 0-8 4 4 0 0 1 0-8 4 4 0 0 1 4-4z"/></svg>`,
  fitness: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5 17.5 17.5"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>`,
  other: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,

  /* --- new icons --- */
  movie: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>`,
  camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  game: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="11" x2="10" y2="11"/><line x1="8" y1="9" x2="8" y2="13"/><line x1="15" y1="12" x2="15.01" y2="12"/><line x1="18" y1="10" x2="18.01" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>`,
  sport: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
  news: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>`,
  shopping: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  health: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  education: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
  work: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
  finance: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  garden: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
  pet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/></svg>`,
  car: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>`,
  plane: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`,
  train: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="16" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3"/><path d="m18 22-2-3"/><path d="M8 15h.01"/><path d="M16 15h.01"/></svg>`,
  gift: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>`,
  star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  map: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>`,
  flag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
  link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  bookmark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
  tag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
  message: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
  laptop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/></svg>`,
  watch: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6"/><polyline points="12 10 12 12 13 13"/><path d="m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05"/><path d="m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05"/></svg>`,
  glasses: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="15" r="4"/><circle cx="18" cy="15" r="4"/><path d="M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2"/><path d="M2.5 13 5 7c.7-1.3 1.4-2 3-2"/><path d="M21.5 13 19 7c-.7-1.3-1.5-2-3-2"/></svg>`,
  wine: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/></svg>`,
  chef: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/><line x1="6" y1="17" x2="18" y2="17"/></svg>`,
  baby: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12h.01"/><path d="M15 12h.01"/><path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2-2 2c-.8 0-1.5-.4-1.5-1"/></svg>`,
  headphones: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>`,
  mic: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`,
  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  pen: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
  rocket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`,
  bike: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>`,
  mountain: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`,
  droplet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  flame: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
  cloud: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  wallet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>`,
  'book-open': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  'shopping-cart': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`
};

/* ---------- 4. Elements ---------- */
const loginView = document.getElementById('login-view');
const mainView = document.getElementById('main-view');
const googleBtn = document.getElementById('google-login-btn');
const logoutBtn = document.getElementById('logout-btn');
const authError = document.getElementById('auth-error');
const categoryGrid = document.getElementById('category-grid');

/* ---------- 5. State ---------- */
let currentUser = null;
let userData = { categories: [], links: [] };
let currentCategoryId = null;
let selectedIconKey = 'other';

/* ---------- 6. Default categories for first-time users ---------- */
function getDefaultCategories() {
  return [
    { id: 'food',  name: 'Food',  icon: 'food'  },
    { id: 'cloth', name: 'Cloth', icon: 'cloth' },
    { id: 'music', name: 'Music', icon: 'music' },
    { id: 'video', name: 'Video', icon: 'video' },
    { id: 'other', name: 'Other', icon: 'other' }
  ];
}

/* ---------- 7. Helpers ---------- */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : String(str);
  return div.innerHTML;
}

/* ---------- 8. Auth state observer ---------- */
auth.onAuthStateChanged((user) => {
  const homeSec = document.getElementById('home-section');
  const catSec = document.getElementById('category-section');

  if (user) {
    currentUser = user;
    // Always land on the home grid after sign-in
    currentCategoryId = null;
    if (homeSec) homeSec.classList.remove('hidden');
    if (catSec) catSec.classList.add('hidden');
    loginView.classList.add('hidden');
    mainView.classList.remove('hidden');
    loadUserData();
  } else {
    currentUser = null;
    currentCategoryId = null;
    userData = { categories: [], links: [] };
    // Reset view state so the next sign-in starts clean on home
    if (homeSec) homeSec.classList.remove('hidden');
    if (catSec) catSec.classList.add('hidden');
    mainView.classList.add('hidden');
    loginView.classList.remove('hidden');
  }
});

/* ---------- 9. Google Sign-In ---------- */
const googleProvider = new firebase.auth.GoogleAuthProvider();

googleBtn.addEventListener('click', async () => {
  authError.textContent = '';
  try {
    await auth.signInWithPopup(googleProvider);
  } catch (err) {
    if (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment') {
      await auth.signInWithRedirect(googleProvider);
      return;
    }
    authError.textContent = prettyAuthError(err.code);
    console.error('Sign-in error:', err);
  }
});

auth.getRedirectResult().catch((err) => {
  authError.textContent = prettyAuthError(err.code);
});

logoutBtn.addEventListener('click', () => auth.signOut());

function prettyAuthError(code) {
  const map = {
    'auth/popup-closed-by-user': 'Sign-in was cancelled.',
    'auth/unauthorized-domain': 'This domain is not authorized. Add it in Firebase Console.',
    'auth/network-request-failed': 'Network error. Check your connection.'
  };
  return map[code] || 'Sign-in failed. Please try again.';
}

/* ---------- 10. Data layer ----------
   All user data lives in ONE Firestore document:
   users/{uid} = { categories: [...], links: [...] }
   This keeps reads/writes cheap and simple.
-------------------------------------- */
async function loadUserData() {
  if (!currentUser) return;
  const ref = db.collection('users').doc(currentUser.uid);

  try {
    const doc = await ref.get();
    if (doc.exists) {
      const data = doc.data() || {};
      userData = {
        categories: Array.isArray(data.categories) ? data.categories : [],
        links: Array.isArray(data.links) ? data.links : []
      };
    } else {
      // First time this user signs in: seed default categories
      userData = { categories: getDefaultCategories(), links: [] };
      await saveUserData();
    }
    renderHome();
  } catch (err) {
    console.error('Failed to load user data:', err);
  }
}

async function saveUserData() {
  if (!currentUser) return;
  await db.collection('users').doc(currentUser.uid).set(userData);
}

/* ---------- 11. Render home: category grid ---------- */
function renderHome() {
  categoryGrid.innerHTML = '';

  if (userData.categories.length === 0) {
    categoryGrid.innerHTML =
      '<p style="grid-column:1/-1;text-align:center;color:var(--muted);font-style:italic">No categories yet.</p>';
    return;
  }

  userData.categories.forEach((cat) => {
    const count = userData.links.filter((l) => l.categoryId === cat.id).length;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'category-card';
    card.innerHTML = `
      <div class="category-icon">${ICONS[cat.icon] || ICONS.other}</div>
      <div class="category-name">${escapeHtml(cat.name)}</div>
      <div class="category-count">${count} ${count === 1 ? 'entry' : 'entries'}</div>
    `;
    card.addEventListener('click', () => openCategory(cat.id));
    categoryGrid.appendChild(card);
  });
}

/* ---------- 12. Category view + link management ---------- */
const homeSection = document.getElementById('home-section');
const categorySection = document.getElementById('category-section');
const categoryTitleEl = document.getElementById('category-title');
const linksListEl = document.getElementById('links-list');
const backBtn = document.getElementById('back-btn');
const deleteCategoryBtn = document.getElementById('delete-category-btn');
const addLinkForm = document.getElementById('add-link-form');
const linkUrlInput = document.getElementById('link-url');
const linkTitleInput = document.getElementById('link-title');

/* Short unique id for new links */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/* Try to auto-fetch a title for YouTube links (oEmbed, no CORS issue) */
async function tryFetchTitle(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com') || u.hostname.includes('youtu.be')) {
      const res = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`
      );
      if (res.ok) {
        const data = await res.json();
        return data.title || '';
      }
    }
  } catch (_) { /* ignore */ }
  return '';
}

/* Open a category: hide home, show category section, render its links */
function openCategory(id) {
  currentCategoryId = id;
  const cat = userData.categories.find((c) => c.id === id);
  if (!cat) return;

  categoryTitleEl.textContent = cat.name;
  homeSection.classList.add('hidden');
  categorySection.classList.remove('hidden');
  renderLinks();
}

/* Go back to home */
function backToHome() {
  currentCategoryId = null;
  categorySection.classList.add('hidden');
  homeSection.classList.remove('hidden');
  renderHome();
}

backBtn.addEventListener('click', backToHome);

/* Delete entire category (with all its links) */
deleteCategoryBtn.addEventListener('click', async () => {
  if (!currentCategoryId) return;
  const cat = userData.categories.find((c) => c.id === currentCategoryId);
  if (!cat) return;
  if (!confirm(`Remove category "${cat.name}" and all its links?`)) return;

  userData.categories = userData.categories.filter((c) => c.id !== currentCategoryId);
  userData.links = userData.links.filter((l) => l.categoryId !== currentCategoryId);
  await saveUserData();
  backToHome();
});

/* Render links belonging to the current category */
function renderLinks() {
  linksListEl.innerHTML = '';

  const links = userData.links
    .filter((l) => l.categoryId === currentCategoryId)
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  if (links.length === 0) {
    linksListEl.innerHTML =
      '<p style="text-align:center;color:var(--muted);font-style:italic">No links here yet.</p>';
    return;
  }

  links.forEach((link) => {
    const item = document.createElement('div');
    item.className = 'link-item';

    const anchor = document.createElement('a');
    anchor.className = 'link-anchor';
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener';
    anchor.innerHTML = `
      <span class="link-title">${escapeHtml(link.title || link.url)}</span>
      <span class="link-url">${escapeHtml(link.url)}</span>
    `;
        // Intercept click: try native app on mobile, fall back to web.
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      openInApp(link.url);
    });

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'link-delete';
    del.setAttribute('aria-label', 'Delete link');
    del.textContent = '×';
    del.addEventListener('click', async () => {
      userData.links = userData.links.filter((l) => l.id !== link.id);
      await saveUserData();
      renderLinks();
    });

    item.appendChild(anchor);
    item.appendChild(del);
    linksListEl.appendChild(item);
  });
}

/* Add new link */
addLinkForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  let url = linkUrlInput.value.trim();
  if (!url) return;

  // Auto prefix https:// if user forgot
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

  // If no title given, try to fetch one (currently only YouTube)
  let title = linkTitleInput.value.trim();
  if (!title) title = await tryFetchTitle(url);

  userData.links.push({
    id: uid(),
    url,
    title: title || '',
    categoryId: currentCategoryId,
    createdAt: Date.now()
  });

  await saveUserData();
  linkUrlInput.value = '';
  linkTitleInput.value = '';
  renderLinks();
});

/* ---------- 13. Add Category modal ---------- */
const categoryModal = document.getElementById('category-modal');
const addCategoryBtn = document.getElementById('add-category-btn');
const catNameInput = document.getElementById('cat-name');
const iconPickerEl = document.getElementById('icon-picker');
const cancelCategoryBtn = document.getElementById('cancel-category-btn');
const saveCategoryBtn = document.getElementById('save-category-btn');

/* Open modal with a fresh form */
function openCategoryModal() {
  selectedIconKey = 'other';
  catNameInput.value = '';
  renderIconPicker();
  categoryModal.classList.remove('hidden');
  // Focus the name field so the user can start typing immediately
  setTimeout(() => catNameInput.focus(), 50);
}

/* Close modal without saving */
function closeCategoryModal() {
  categoryModal.classList.add('hidden');
}

/* Draw the icon grid. The selected icon gets the .selected class. */
function renderIconPicker() {
  iconPickerEl.innerHTML = '';
  Object.keys(ICONS).forEach((key) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'icon-option' + (key === selectedIconKey ? ' selected' : '');
    btn.innerHTML = ICONS[key];
    btn.addEventListener('click', () => {
      selectedIconKey = key;
      renderIconPicker();
    });
    iconPickerEl.appendChild(btn);
  });
}

/* Save the new category */
async function saveNewCategory() {
  const name = catNameInput.value.trim();
  if (!name) {
    catNameInput.focus();
    return;
  }

  userData.categories.push({
    id: uid(),
    name: name,
    icon: selectedIconKey
  });

  await saveUserData();
  closeCategoryModal();
  renderHome();
}

/* Wire up buttons */
addCategoryBtn.addEventListener('click', openCategoryModal);
cancelCategoryBtn.addEventListener('click', closeCategoryModal);
saveCategoryBtn.addEventListener('click', saveNewCategory);

/* Click on the dark backdrop (outside modal card) closes the modal */
categoryModal.addEventListener('click', (e) => {
  if (e.target === categoryModal) closeCategoryModal();
});

/* Escape key also closes */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !categoryModal.classList.contains('hidden')) {
    closeCategoryModal();
  }
});

/* Enter key inside the name input saves the category */
catNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    saveNewCategory();
  }
});

/* ---------- 14. App-aware link opening ----------
   On mobile:
     - YouTube / Instagram / Facebook links try to launch the
       native app via deep links (intent:// on Android, custom
       scheme on iOS).
     - If the app is not installed, or the device is desktop,
       we simply open the web URL in a new tab.
   On desktop: just opens the link in a new tab.
------------------------------------------------ */
function openInApp(url) {
  const ua = navigator.userAgent.toLowerCase();
  const isAndroid = /android/.test(ua);
  const isIOS = /iphone|ipad|ipod/.test(ua);
  const isMobile = isAndroid || isIOS;

  // Desktop: open in a new tab, same as before
  if (!isMobile) {
    window.open(url, '_blank', 'noopener');
    return;
  }

  let deepLink = null;
  let fallbackWeb = url;

  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();

    /* ---- YouTube ---- */
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
      let videoId = null;
      if (host === 'youtu.be') {
        videoId = u.pathname.slice(1).split('/')[0];
      } else if (u.pathname.startsWith('/shorts/')) {
        videoId = u.pathname.split('/')[2];
      } else {
        videoId = u.searchParams.get('v');
      }
      if (videoId) {
        fallbackWeb = `https://www.youtube.com/watch?v=${videoId}`;
        if (isAndroid) {
          deepLink = `intent://www.youtube.com/watch?v=${videoId}#Intent;package=com.google.android.youtube;scheme=https;end`;
        } else if (isIOS) {
          deepLink = `youtube://www.youtube.com/watch?v=${videoId}`;
        }
      }
    }

    /* ---- Instagram ----
       On Android we use an intent:// with the Instagram package.
       On iOS, Instagram supports universal links — opening the
       https URL hands off to the app automatically if installed. */
    if (host === 'instagram.com' || host === 'm.instagram.com') {
      const path = u.pathname.replace(/^\/+/, '');
      if (path && isAndroid) {
        deepLink = `intent://instagram.com/${path}#Intent;package=com.instagram.android;scheme=https;end`;
      }
    }

    /* ---- Facebook ---- */
    if (
      host === 'facebook.com' ||
      host === 'm.facebook.com' ||
      host === 'fb.watch' ||
      host === 'fb.com'
    ) {
      if (isAndroid) {
        deepLink = `intent://${host}${u.pathname}${u.search}#Intent;package=com.facebook.katana;scheme=https;end`;
      } else if (isIOS) {
        deepLink = `fb://${u.pathname}${u.search}`;
      }
    }
  } catch (_) {
    // Malformed URL — just open the web link
    window.open(url, '_blank', 'noopener');
    return;
  }

  // No deep link constructed — open the web URL. On mobile, the
  // OS/browser will usually hand off to the installed app through
  // universal links / app links.
  if (!deepLink) {
    window.open(fallbackWeb, '_blank', 'noopener');
    return;
  }

  /* Attempt to launch the native app.
     If the app is not installed, the browser stays on this page,
     so we fall back to the web URL after a short delay. */
  const start = Date.now();
  window.location.href = deepLink;

  setTimeout(() => {
    // Page still visible and we're still within the window of doubt
    // → the app probably didn't open. Fall back to the web URL.
    if (document.visibilityState === 'visible' && Date.now() - start < 2500) {
      window.location.href = fallbackWeb;
    }
  }, 1500);
}

/* ---------- 15. Register the service worker (PWA) ---------- */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js').catch((err) => {
      console.warn('Service worker registration failed:', err);
    });
  });
}