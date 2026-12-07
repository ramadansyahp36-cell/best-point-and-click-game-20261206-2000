// Seeded randomness for The Lantern Keeper's Last Light. Every decorative
// random choice (stars, fireflies, wave crests, embers) comes from here, so a
// screenshot taken with ?seed=1 always paints the same sky. The game logic
// itself never calls Math.random or Date.now.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Read ?seed= from the page URL; fall back to 1 when it is missing or invalid.
export function seedFromUrl() {
  const raw = new URLSearchParams(window.location.search).get('seed');
  const n = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}
