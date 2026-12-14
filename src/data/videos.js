/**
 * src/data/videos.js
 * ─────────────────────────────────────────────
 * Single source of truth for all video metadata.
 * All paths are relative to /public — Vite serves public/ at root.
 * ─────────────────────────────────────────────
 */

/** Vertical (9:16) reels for the sliding video gallery */
export const verticalVideos = [
  {
    id:          'v1',
    title:       'Maan Panu — HackJKLU 5.0',
    client:      'JK Lakshmipat University',
    category:    'Event',
    orientation: 'vertical',
    src:         '/assets/videos/maan-panu-hackjklu_5.0.mp4',
    poster:      null,
    year:        2026,
  },
  {
    id:          'v2',
    title:       "Varun Jain — Sabrang '26",
    client:      "Sabrang '26",
    category:    'Event',
    orientation: 'vertical',
    src:         "/assets/videos/varun-jain-sabrang'26.mp4",
    poster:      null,
    year:        2026,
  },
  {
    id:          'v3',
    title:       "Parichay '26 — Ramp Walk",
    client:      "Parichay '26",
    category:    'Fashion / Event',
    orientation: 'vertical',
    src:         '/assets/videos/parichay26-rampwalk.mp4',
    poster:      null,
    year:        2026,
  },
  {
    id:          'v4',
    title:       "Navjot Ahuja — Sabrang '25",
    client:      "Sabrang '25",
    category:    'Event',
    orientation: 'vertical',
    src:         "/assets/videos/Navjot-Ahuja-sabrang'25.mp4",
    poster:      null,
    year:        2025,
  },
  {
    id:          'v5',
    title:       "JKLU Aarambh '26",
    client:      'JK Lakshmipat University',
    category:    'Event',
    orientation: 'vertical',
    src:         "/assets/videos/aarambh'26-reel.mp4",
    poster:      null,
    year:        2026,
  },
  {
    id:          'v6',
    title:       'Keshuji Sweets POV',
    client:      'Keshuji Sweets',
    category:    'Food',
    orientation: 'vertical',
    src:         '/assets/videos/keshuji-sweets-pov.mp4',
    poster:      null,
    year:        2026,
  },
  {
    id:          'v7',
    title:       "Bappa's Aagman #1",
    client:      'Cultural / Utsav Committee',
    category:    'Event',
    orientation: 'vertical',
    src:         '/assets/videos/bappas-aagman-1.mp4',
    poster:      null,
    year:        2026,
  },
];

/** All videos flat (useful for lightbox prev/next) */
export const allVideos = [...verticalVideos];
