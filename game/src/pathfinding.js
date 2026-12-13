// Grid movement: Dijkstra over terrain costs, attack rings and path previews.
import { COLS, ROWS, inBounds, manhattan, tileKey } from './config.js';
import { isBlocked, moveCost, rangeBonusOn } from './terrain.js';

export function unitAt(units, x, y) {
  return units.find((u) => u.hp > 0 && u.x === x && u.y === y) || null;
}

// Every tile the unit can end its move on, with the cheapest path to each.
// Allies can be passed through; enemies and blocked terrain cannot.
export function reachableTiles(state, unit) {
  const dist = new Map();
  const prev = new Map();
  const start = tileKey(unit.x, unit.y);
  dist.set(start, 0);
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    if (cur.cost > dist.get(tileKey(cur.x, cur.y))) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (!inBounds(nx, ny) || isBlocked(state.map, nx, ny)) continue;
      const occupant = unitAt(state.units, nx, ny);
      if (occupant && occupant.team !== unit.team) continue;
      const nextCost = cur.cost + moveCost(state.map, nx, ny);
      if (nextCost > unit.move) continue;
      const key = tileKey(nx, ny);
      if (dist.has(key) && dist.get(key) <= nextCost) continue;
      dist.set(key, nextCost);
      prev.set(key, tileKey(cur.x, cur.y));
      queue.push({ x: nx, y: ny, cost: nextCost });
    }
  }
  const tiles = [];
  for (const [key, cost] of dist) {
    const [x, y] = key.split(',').map(Number);
    const occupant = unitAt(state.units, x, y);
    if (occupant && occupant !== unit) continue; // cannot stop on another unit
    tiles.push({ x, y, cost, path: buildPath(prev, key) });
  }
  return tiles;
}

function buildPath(prev, key) {
  const path = [];
  let cur = key;
  while (cur) {
    const [x, y] = cur.split(',').map(Number);
    path.unshift({ x, y });
    cur = prev.get(cur);
  }
  return path;
}

// Tiles inside the unit's attack range band (a ring for archers: no point blank).
export function attackTiles(state, unit, fromX = unit.x, fromY = unit.y) {
  const bonus = rangeBonusOn(state.map, { ...unit, x: fromX, y: fromY });
  const tiles = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const d = manhattan(fromX, fromY, x, y);
      if (d >= unit.rangeMin && d <= unit.rangeMax + bonus) tiles.push({ x, y });
    }
  }
  return tiles;
}

export function canAttackFrom(state, attacker, defender, fromX = attacker.x, fromY = attacker.y) {
  const bonus = rangeBonusOn(state.map, { ...attacker, x: fromX, y: fromY });
  const d = manhattan(fromX, fromY, defender.x, defender.y);
  return d >= attacker.rangeMin && d <= attacker.rangeMax + bonus;
}

export function enemiesInRange(state, unit, fromX = unit.x, fromY = unit.y) {
  return state.units.filter(
    (u) => u.hp > 0 && u.team !== unit.team && canAttackFrom(state, unit, u, fromX, fromY),
  );
}

export function alliesInRange(state, unit, range, fromX = unit.x, fromY = unit.y) {
  return state.units.filter(
    (u) => u.hp > 0 && u.team === unit.team && manhattan(fromX, fromY, u.x, u.y) <= range,
  );
}
