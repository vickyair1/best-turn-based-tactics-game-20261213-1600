// Emberfall Tactics — shared constants for the board, teams and pacing.
export const COLS = 12;
export const ROWS = 9;
export const TILE = 70;
export const BOARD_W = COLS * TILE;
export const BOARD_H = ROWS * TILE;
export const TEAM_PLAYER = 'ember';
export const TEAM_ENEMY = 'cinder';
export const MAX_ROUNDS = 30;

export const COLORS = {
  ink: '#171126',
  parchment: '#f4e3c2',
  ember: '#ffb347',
  emberDeep: '#e4572e',
  ally: '#37d6c4',
  foe: '#ff5470',
  move: 'rgba(64, 190, 255, 0.30)',
  moveEdge: '#7fe3ff',
  attack: 'rgba(255, 72, 96, 0.24)',
  attackEdge: '#ff8fa3',
  heal: 'rgba(92, 255, 168, 0.38)',
  gold: '#ffd166',
};

export function clamp(value, lo, hi) {
  return Math.max(lo, Math.min(hi, value));
}

export function manhattan(ax, ay, bx, by) {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

export function tileKey(x, y) {
  return x + ',' + y;
}

export function inBounds(x, y) {
  return x >= 0 && y >= 0 && x < COLS && y < ROWS;
}

// Deterministic PRNG so a seeded battle (and every screenshot) replays exactly.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function nextRandom() {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function rollPercent(rng, chance) {
  return rng() * 100 < chance;
}
