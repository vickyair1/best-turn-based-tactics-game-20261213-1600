// Unit classes for both armies. Every class has a distinct silhouette, weapon,
// movement, attack range and one signature ability (see abilities.js).
export const CLASSES = {
  knight: {
    name: 'Knight', title: 'Oathblade of the Vale', hp: 34, atk: 11, def: 5, spd: 6,
    move: 4, rangeMin: 1, rangeMax: 1, hit: 92, crit: 8, ability: 'shieldwall',
    body: '#dfe9ff', trim: '#3f7fbf', weapon: 'sword', blurb: 'Front line. Holds ground, shields allies.',
  },
  archer: {
    name: 'Archer', title: 'Longbow of the Ashwood', hp: 22, atk: 11, def: 2, spd: 9,
    move: 5, rangeMin: 2, rangeMax: 3, hit: 88, crit: 15, ability: 'volley',
    body: '#b7e4a8', trim: '#2e7d4f', weapon: 'bow', blurb: 'Strikes from 2–3 tiles. Deadly on hills.',
  },
  mage: {
    name: 'Pyromancer', title: 'Keeper of the Ember', hp: 20, atk: 13, def: 1, spd: 7,
    move: 4, rangeMin: 1, rangeMax: 2, hit: 85, crit: 10, ability: 'fireball',
    body: '#ffc4a3', trim: '#c1440e', weapon: 'staff', blurb: 'Burns clustered foes with splash fire.',
  },
  cleric: {
    name: 'Cleric', title: 'Dawn Sister', hp: 24, atk: 7, def: 3, spd: 8,
    move: 5, rangeMin: 1, rangeMax: 2, hit: 90, crit: 5, ability: 'mend',
    body: '#fff3c9', trim: '#d9a441', weapon: 'mace', blurb: 'Heals allies and cleanses burning.',
  },
  rogue: {
    name: 'Rogue', title: 'Knife of the Crossing', hp: 24, atk: 10, def: 2, spd: 12,
    move: 6, rangeMin: 1, rangeMax: 1, hit: 95, crit: 25, ability: 'venom',
    body: '#cdbcf2', trim: '#5b3a9e', weapon: 'daggers', blurb: 'Fastest blade. Flanks for huge crits.',
  },
  golem: {
    name: 'Ember Golem', title: 'The Walking Forge', hp: 44, atk: 12, def: 7, spd: 4,
    move: 3, rangeMin: 1, rangeMax: 1, hit: 85, crit: 5, ability: 'quake',
    body: '#b8c4ce', trim: '#ff7b33', weapon: 'fists', blurb: 'Slow wall of stone. Shakes the ground.',
  },
  brute: {
    name: 'Cinder Brute', title: 'Horned Raider', hp: 32, atk: 12, def: 3, spd: 5,
    move: 4, rangeMin: 1, rangeMax: 1, hit: 86, crit: 10, ability: 'cleave',
    body: '#f2a65a', trim: '#7a2e1d', weapon: 'axe', blurb: 'Charges the nearest hero.',
  },
  stalker: {
    name: 'Ash Stalker', title: 'Eight-Legged Hunter', hp: 22, atk: 10, def: 2, spd: 11,
    move: 6, rangeMin: 1, rangeMax: 1, hit: 92, crit: 18, ability: 'venom',
    body: '#8d7bb8', trim: '#33244d', weapon: 'fangs', blurb: 'Hunts the weakest hero.',
  },
  hexer: {
    name: 'Hexer', title: 'Antler Witch', hp: 20, atk: 11, def: 1, spd: 8,
    move: 4, rangeMin: 2, rangeMax: 3, hit: 84, crit: 8, ability: 'fireball',
    body: '#a8d8c8', trim: '#14532d', weapon: 'antler', blurb: 'Curses heroes from range.',
  },
  imp: {
    name: 'Ember Imp', title: 'Sparkwing Pest', hp: 16, atk: 8, def: 1, spd: 13,
    move: 6, rangeMin: 1, rangeMax: 2, hit: 88, crit: 12, ability: 'volley',
    body: '#ffd166', trim: '#b3541e', weapon: 'sparks', blurb: 'Fast, fragile, everywhere.',
  },
  warlord: {
    name: 'Warlord Vex', title: 'Tyrant of the Ashen Vale', hp: 52, atk: 14, def: 5, spd: 7,
    move: 4, rangeMin: 1, rangeMax: 2, hit: 90, crit: 15, ability: 'quake', boss: true,
    body: '#e8e3ff', trim: '#8e1f3c', weapon: 'greatsword', blurb: 'Boss. Defeat him to end the war.',
  },
};

let nextUnitId = 1;

export function createUnit(classId, team, x, y, displayName) {
  const c = CLASSES[classId];
  return {
    id: nextUnitId++,
    classId,
    name: displayName || c.name,
    title: c.title,
    team,
    x, y,
    hp: c.hp, maxHp: c.hp,
    atk: c.atk, def: c.def, spd: c.spd,
    move: c.move, rangeMin: c.rangeMin, rangeMax: c.rangeMax,
    hit: c.hit, crit: c.crit,
    ability: c.ability,
    boss: Boolean(c.boss),
    level: 1,
    acted: false,
    moved: false,
    shield: 0,
    burn: 0,
    poison: 0,
    cooldown: 0,
    kills: 0,
    damageDealt: 0,
    drawX: x, drawY: y,
    flash: 0,
    lungeX: 0, lungeY: 0,
  };
}

export function isAlive(unit) {
  return unit.hp > 0;
}

export function hpFraction(unit) {
  return Math.max(0, unit.hp / unit.maxHp);
}

export function levelUpParty(units) {
  for (const u of units) {
    if (u.team !== 'ember' || !isAlive(u)) continue;
    u.level += 1;
    u.maxHp += 4;
    u.hp = Math.min(u.maxHp, u.hp + 14);
    u.atk += 1;
    if (u.level % 2 === 0) u.def += 1;
  }
}
