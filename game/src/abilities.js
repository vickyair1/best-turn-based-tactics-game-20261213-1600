// Signature abilities: one per class, each on a cooldown, each changing the plan.
// Targeting shapes (single, cross splash, ring, self aura) are previewed on the grid.
import { inBounds, manhattan } from './config.js';
import { applyDamage, applyHeal } from './combat.js';

export const ABILITIES = {
  shieldwall: {
    name: 'Shieldwall', icon: '⛨', cooldown: 3, range: 0, shape: 'aura',
    text: 'Serra and adjacent allies gain 8 shield.',
  },
  volley: {
    name: 'Arrow Volley', icon: '➶', cooldown: 3, range: 3, shape: 'cross',
    text: 'Rain arrows on a tile and its neighbours: 7 damage, ignores cover.',
  },
  fireball: {
    name: 'Fireball', icon: '✹', cooldown: 3, range: 3, shape: 'cross',
    text: 'Explode a tile and its neighbours: 9 damage and Burning.',
  },
  mend: {
    name: 'Mend', icon: '✚', cooldown: 2, range: 3, shape: 'ally',
    text: 'Heal an ally for 14 HP and cleanse Burning and Poison.',
  },
  venom: {
    name: 'Venom Strike', icon: '☠', cooldown: 3, range: 1, shape: 'single',
    text: 'Strike for weapon damage and Poison (4 HP at each round start).',
  },
  quake: {
    name: 'Ember Quake', icon: '≋', cooldown: 4, range: 0, shape: 'ring',
    text: 'Slam the ground: 8 damage to every adjacent enemy.',
  },
  cleave: {
    name: 'Cleave', icon: '⚔', cooldown: 3, range: 1, shape: 'single',
    text: 'A heavy swing for +5 damage.',
  },
};

export function abilityOf(unit) {
  return ABILITIES[unit.ability];
}

export function abilityReady(unit) {
  return unit.cooldown <= 0;
}

// Tiles an ability would touch if aimed at (tx, ty) — used for the red/green preview.
export function abilityTiles(unit, tx, ty) {
  const ability = abilityOf(unit);
  if (ability.shape === 'cross') {
    return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]
      .map(([dx, dy]) => ({ x: tx + dx, y: ty + dy }))
      .filter((t) => inBounds(t.x, t.y));
  }
  if (ability.shape === 'ring' || ability.shape === 'aura') {
    const tiles = [{ x: unit.x, y: unit.y }];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      if (inBounds(unit.x + dx, unit.y + dy)) tiles.push({ x: unit.x + dx, y: unit.y + dy });
    }
    return tiles;
  }
  return [{ x: tx, y: ty }];
}

export function abilityTargets(state, unit) {
  const ability = abilityOf(unit);
  if (ability.shape === 'ally') {
    return state.units.filter(
      (u) => u.hp > 0 && u.team === unit.team && manhattan(unit.x, unit.y, u.x, u.y) <= ability.range,
    );
  }
  if (ability.range === 0) return [unit];
  return state.units.filter(
    (u) => u.hp > 0 && u.team !== unit.team && manhattan(unit.x, unit.y, u.x, u.y) <= ability.range,
  );
}

export function applyAbility(state, unit, tx, ty) {
  const ability = abilityOf(unit);
  const events = [];
  unit.cooldown = ability.cooldown;
  const touched = abilityTiles(unit, tx, ty);
  const hitUnits = state.units.filter(
    (u) => u.hp > 0 && touched.some((t) => t.x === u.x && t.y === u.y),
  );

  if (unit.ability === 'shieldwall') {
    for (const ally of hitUnits.filter((u) => u.team === unit.team)) ally.shield += 8;
    events.push({ kind: 'shield', attacker: unit, defender: unit, text: unit.name + ' raises Shieldwall — adjacent allies shielded' });
  } else if (unit.ability === 'mend') {
    const target = hitUnits.find((u) => u.team === unit.team) || unit;
    const healed = applyHeal(target, 14);
    events.push({ kind: 'heal', attacker: unit, defender: target, amount: healed, text: unit.name + ' mends ' + target.name + ' for ' + healed + ' HP' });
  } else if (unit.ability === 'quake') {
    for (const foe of hitUnits.filter((u) => u.team !== unit.team)) {
      const dealt = applyDamage(state, unit, foe, 8);
      events.push({ kind: 'hit', attacker: unit, defender: foe, amount: dealt, text: unit.name + ' quakes ' + foe.name + ' for ' + dealt });
    }
    if (!events.length) events.push({ kind: 'info', attacker: unit, defender: unit, text: unit.name + ' quakes empty ground' });
  } else {
    const power = unit.ability === 'fireball' ? 9 : unit.ability === 'volley' ? 7
      : unit.ability === 'cleave' ? unit.atk + 5 : unit.atk;
    for (const foe of hitUnits.filter((u) => u.team !== unit.team)) {
      const dealt = applyDamage(state, unit, foe, Math.max(1, power - (unit.ability === 'volley' ? 0 : foe.def)));
      if (unit.ability === 'fireball') foe.burn = 2;
      if (unit.ability === 'venom') foe.poison = 3;
      events.push({
        kind: 'hit', attacker: unit, defender: foe, amount: dealt,
        text: unit.name + ' uses ' + ability.name + ' on ' + foe.name + ' for ' + dealt
          + (unit.ability === 'fireball' ? ' — Burning!' : unit.ability === 'venom' ? ' — Poisoned!' : '')
          + (foe.hp <= 0 ? ' — ' + foe.name + ' falls!' : ''),
      });
    }
    if (!events.length) events.push({ kind: 'info', attacker: unit, defender: unit, text: unit.name + ' uses ' + ability.name + ' — no foe caught' });
  }
  return events;
}
