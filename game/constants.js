export const WIDTH = 480;
export const HEIGHT = 640;
export const STEP = 1 / 60;
export const MAX_ENERGY = 100;
export const WAVES = [
  { name: 'FIRST CONTACT', seconds: 18, interval: 1.55, mix: ['scout', 'scout', 'fan'] },
  { name: 'CROSS THE STATIC', seconds: 20, interval: 1.30, mix: ['scout', 'fan', 'weaver'] },
  { name: 'GLASS CATHEDRAL', seconds: 22, interval: 1.15, mix: ['fan', 'weaver', 'lancer'] },
  { name: 'DEEP FREQUENCY', seconds: 23, interval: 1.05, mix: ['weaver', 'lancer', 'fan'] },
  { name: 'EVENT HORIZON', seconds: 24, interval: 0.96, mix: ['lancer', 'fan', 'weaver'] },
  { name: 'THE LAST SIGNAL', seconds: 25, interval: 0.90, mix: ['lancer', 'weaver', 'fan'] },
];
export const ENEMIES = {
  scout: { hp: 3, radius: 14, speed: 79, points: 120, cooldown: 1.5 },
  fan: { hp: 7, radius: 19, speed: 47, points: 240, cooldown: 1.9 },
  weaver: { hp: 5, radius: 16, speed: 62, points: 180, cooldown: 1.3 },
  lancer: { hp: 12, radius: 21, speed: 37, points: 360, cooldown: 2.2 },
};
export const COLORS = {
  ice: '#80f6ff', cyan: '#32e5f4', pink: '#ff5a9c', gold: '#ffd68a',
  violet: '#a789ff', muted: '#8192b7', ink: '#070d20', white: '#eef8ff',
};
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export const distance2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
export const scoreText = n => Math.floor(n).toString().padStart(8, '0');

// The simulation owns its PRNG; drawing never advances it.
export function random(state) {
  let x = state.rng | 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  state.rng = x >>> 0;
  return state.rng / 4294967296;
}
