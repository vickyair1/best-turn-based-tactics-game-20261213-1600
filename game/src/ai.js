// Enemy AI: each Cinderborn scores every reachable tile by the best strike it
// enables (expected damage, kills, focus on the weak) minus the danger of
// standing there, then moves and attacks. Bosses open with their quake.
import { TEAM_PLAYER, manhattan } from './config.js';
import { reachableTiles, enemiesInRange } from './pathfinding.js';
import { forecastAttack } from './combat.js';
import { abilityReady, abilityTiles } from './abilities.js';
import { terrainAt } from './terrain.js';

function dangerAt(state, unit, x, y) {
  let danger = 0;
  for (const hero of state.units) {
    if (hero.hp <= 0 || hero.team !== TEAM_PLAYER) continue;
    const reach = hero.move + hero.rangeMax;
    if (manhattan(x, y, hero.x, hero.y) <= reach) danger += hero.atk * 0.35;
  }
  const cover = terrainAt(state.map, x, y);
  return danger - cover.evade * 0.06 - cover.defense * 1.2;
}

function strikeValue(state, unit, target) {
  const fc = forecastAttack(state, unit, target);
  let value = fc.expected * 10;
  if (fc.lethal) value += 90;
  value += (1 - target.hp / target.maxHp) * 26; // focus the wounded
  if (target.classId === 'cleric') value += 14; // hunt the healer
  if (target.classId === 'mage') value += 8;
  if (fc.counter) value -= fc.counter.damage * (fc.counter.hit / 100) * 4;
  return value;
}

// Returns { path, targetId, useAbility, aimX, aimY } for the active enemy.
export function planEnemyActivation(state, unit) {
  const heroes = state.units.filter((u) => u.hp > 0 && u.team === TEAM_PLAYER);
  if (!heroes.length) return { path: [], targetId: null };

  // Boss / golem-style ring ability when heroes crowd in.
  if (abilityReady(unit) && (unit.ability === 'quake')) {
    const adjacent = heroes.filter((h) => manhattan(unit.x, unit.y, h.x, h.y) <= 1);
    if (adjacent.length >= 2) return { path: [], useAbility: true, aimX: unit.x, aimY: unit.y };
  }
  // Area ability on the densest hero cluster in range.
  if (abilityReady(unit) && (unit.ability === 'fireball' || unit.ability === 'volley')) {
    let bestAim = null;
    for (const hero of heroes) {
      if (manhattan(unit.x, unit.y, hero.x, hero.y) > 3) continue;
      const caught = abilityTiles(unit, hero.x, hero.y)
        .filter((t) => heroes.some((h) => h.x === t.x && h.y === t.y)).length;
      if (caught >= 2 && (!bestAim || caught > bestAim.caught)) bestAim = { x: hero.x, y: hero.y, caught };
    }
    if (bestAim) return { path: [], useAbility: true, aimX: bestAim.x, aimY: bestAim.y };
  }

  let best = null;
  for (const tile of reachableTiles(state, unit)) {
    const ghost = { ...unit, x: tile.x, y: tile.y };
    const targets = enemiesInRange(state, ghost, tile.x, tile.y);
    let value = -dangerAt(state, unit, tile.x, tile.y) - tile.cost * 0.4;
    let target = null;
    for (const candidate of targets) {
      const v = strikeValue(state, ghost, candidate);
      if (!target || v > target.value) target = { unit: candidate, value: v };
    }
    if (target) value += target.value;
    else {
      // No strike from here: close on the nearest hero, prefer cover.
      const nearest = Math.min(...heroes.map((h) => manhattan(tile.x, tile.y, h.x, h.y)));
      value += Math.max(0, 26 - nearest * 3);
    }
    if (!best || value > best.value) {
      best = { value, path: tile.path, targetId: target ? target.unit.id : null, x: tile.x, y: tile.y };
    }
  }
  return best || { path: [], targetId: null };
}
