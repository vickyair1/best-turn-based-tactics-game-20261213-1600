// Screenshot setups (?shot=cover|ability|enemy|victory&seed=1): deterministic
// mid-battle states rendered by the game's own code, so the four screenshots
// show real play — move and attack ranges, an ability splash, the enemy phase
// with the boss, and the campaign victory screen.
import { createBattle, pushLog } from './state.js';
import { reachableTiles, attackTiles } from './pathfinding.js';
import { forecastAttack } from './combat.js';
import { abilityTiles } from './abilities.js';

function place(state, name, x, y, hp) {
  const unit = state.units.find((u) => u.name === name)
    || state.units.filter((u) => u.classId === name && !u.placed)[0];
  if (!unit) return null;
  unit.x = x; unit.y = y; unit.drawX = x; unit.drawY = y; unit.placed = true;
  if (hp) unit.hp = hp;
  return unit;
}

function activate(state, unit, round) {
  state.round = round;
  state.activeId = unit.id;
  state.orderIndex = state.order.indexOf(unit.id);
  for (const u of state.units) {
    u.acted = state.order.indexOf(u.id) < state.orderIndex && u.hp > 0;
    u.moved = false;
  }
  unit.acted = false;
}

// Cover: Wren the Archer on a hill on the Throne map, blue move tiles and the
// red attack ring both up, damage forecast against Warlord Vex himself.
function coverShot() {
  const state = createBattle(2, 11);
  place(state, 'Serra', 5, 5, 29);
  const wren = place(state, 'Wren', 4, 3, 22);
  place(state, 'Ignis', 6, 7, 18);
  place(state, 'Lumen', 5, 6, 24);
  place(state, 'Pip', 3, 5, 20);
  place(state, 'Forge', 7, 5, 38);
  place(state, 'Warlord Vex', 6, 2, 47);
  place(state, 'brute', 8, 3, 26);
  place(state, 'brute', 4, 4, 32);
  state.log = [];
  pushLog(state, 'Pip flanks the Brute — CRIT for 14!', 'hit');
  pushLog(state, 'Lumen mends Serra for 14 HP', 'heal');
  pushLog(state, 'Warlord Vex quakes Serra and Forge for 8', 'hit');
  pushLog(state, '— Round 3 —', 'round');
  pushLog(state, 'Wren takes the hill: range 2–4, +10 hit', 'info');
  activate(state, wren, 3);
  const vex = state.units.find((u) => u.boss);
  return {
    state, mode: 'select', selected: wren, target: vex,
    moveTiles: reachableTiles(state, wren),
    attackTiles: attackTiles(state, wren),
    forecast: forecastAttack(state, wren, vex),
    phase: '🩵 Wren’s turn — hilltop shot at the Warlord',
    cursor: { x: vex.x, y: vex.y },
  };
}

// Ability: Ignis aims a Fireball cross at Cinderborn crowded on the bridge.
function abilityShot() {
  const state = createBattle(0, 5);
  place(state, 'Serra', 6, 4, 31);
  place(state, 'Wren', 5, 2, 22);
  const ignis = place(state, 'Ignis', 6, 6, 20);
  place(state, 'Lumen', 4, 6, 24);
  place(state, 'Pip', 7, 3, 24);
  place(state, 'Forge', 5, 4, 44);
  place(state, 'brute', 8, 4, 32);
  place(state, 'imp', 9, 4, 16);
  place(state, 'stalker', 7, 4, 22);
  place(state, 'hexer', 10, 2, 20);
  state.log = [];
  pushLog(state, 'Serra holds the bridgehead (Shieldwall ready)', 'info');
  pushLog(state, 'Wren hits the Hexer for 9 from the hill', 'hit');
  pushLog(state, '— Round 2 —', 'round');
  pushLog(state, 'Ignis channels Fireball — splash catches 3 foes', 'info');
  activate(state, ignis, 2);
  const brute = state.units.find((u) => u.classId === 'brute' && u.x === 8);
  return {
    state, mode: 'ability', selected: ignis, target: brute,
    abilityTiles: abilityTiles(ignis, 8, 4),
    phase: '✹ Ignis aims Fireball at the bridge — 3 foes in the splash',
    cursor: { x: 8, y: 4 },
  };
}

// Enemy phase: Warlord Vex activates, his attack ring up, Serra just took a hit.
function enemyShot() {
  const state = createBattle(2, 23);
  const serra = place(state, 'Serra', 5, 4, 17);
  place(state, 'Wren', 3, 6, 14);
  place(state, 'Ignis', 7, 7, 20);
  place(state, 'Lumen', 6, 6, 21);
  place(state, 'Pip', 4, 4, 19);
  place(state, 'Forge', 7, 4, 30);
  const vex = place(state, 'Warlord Vex', 6, 3, 39);
  place(state, 'brute', 8, 3, 18);
  place(state, 'hexer', 9, 1, 20);
  serra.flash = 0.9;
  state.log = [];
  pushLog(state, 'Forge quakes the Brute for 8', 'hit');
  pushLog(state, 'Ignis Fireball burns Vex — Burning!', 'hit');
  pushLog(state, 'Warlord Vex hits Serra for 12 (counter 4)', 'hit');
  pushLog(state, '— Round 4 —', 'round');
  activate(state, vex, 4);
  return {
    state, mode: 'enemy', selected: vex, target: serra,
    attackTiles: attackTiles(state, vex),
    moveTiles: reachableTiles(state, vex),
    forecast: forecastAttack(state, vex, serra),
    phase: '❤️ Cinderborn turn — Warlord Vex advances',
    banner: '❤️ CINDERBORN TURN',
    floaters: [{ text: '-12', x: 5 * 70 + 35, y: 4 * 70 + 18, color: '#ff8fa3', age: 120, big: true }],
    cursor: { x: serra.x, y: serra.y },
  };
}

// Victory: the final map cleared, rank and score over the throne board.
function victoryShot() {
  const state = createBattle(2, 31);
  place(state, 'Serra', 5, 4, 26);
  place(state, 'Wren', 4, 3, 22);
  place(state, 'Ignis', 6, 6, 15);
  place(state, 'Lumen', 5, 6, 24);
  place(state, 'Pip', 7, 3, 18);
  place(state, 'Forge', 7, 5, 33);
  for (const u of state.units) {
    if (u.team === 'cinder') u.hp = 0;
    if (u.team === 'ember') { u.level = 3; u.kills = 2; u.atk += 2; u.def += 1; u.maxHp += 8; }
  }
  state.round = 6;
  state.phase = 'victory';
  state.log = [];
  pushLog(state, 'Wren crits Warlord Vex for 15 — Vex falls!', 'victory');
  pushLog(state, 'The Cinderborn guard breaks and flees', 'victory');
  return { state, mode: 'over', selected: state.units.find((u) => u.name === 'Serra'), phase: '🏆 Campaign complete — the Ashen Vale is free', overlay: 'victory' };
}

export function shotSetup(name) {
  if (name === 'cover') return coverShot();
  if (name === 'ability') return abilityShot();
  if (name === 'enemy') return enemyShot();
  if (name === 'victory') return victoryShot();
  return null;
}
