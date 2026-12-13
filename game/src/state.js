// Battle state and the initiative turn order. Units activate one at a time in
// speed order (both armies interleaved), move, then attack / use an ability / wait.
import { MAX_ROUNDS, TEAM_ENEMY, TEAM_PLAYER, makeRng } from './config.js';
import { mapByIndex } from './campaign.js';
import { createUnit, isAlive } from './units.js';
import { terrainAt } from './terrain.js';

export function createBattle(mapIndex, seed = 7, carriedParty = null) {
  const map = mapByIndex(mapIndex);
  const units = [];
  for (const [classId, x, y, name] of map.party) {
    const unit = createUnit(classId, TEAM_PLAYER, x, y, name);
    const carried = carriedParty && carriedParty.find((u) => u.name === name);
    if (carried) {
      unit.level = carried.level;
      unit.maxHp = carried.maxHp;
      unit.hp = Math.min(carried.hp + 10, carried.maxHp);
      unit.atk = carried.atk;
      unit.def = carried.def;
      unit.kills = carried.kills;
    }
    units.push(unit);
  }
  for (const [classId, x, y] of map.foes) units.push(createUnit(classId, TEAM_ENEMY, x, y));
  const state = {
    map, mapIndex, units,
    rng: makeRng(seed),
    seed,
    round: 1,
    order: [],
    orderIndex: 0,
    activeId: null,
    phase: 'battle', // battle | victory | defeat
    log: [],
    stats: { damage: 0, heals: 0, turnsTaken: 0 },
    startedAtRound: 1,
  };
  beginRound(state);
  pushLog(state, map.name + ' — ' + map.objective + '.');
  pushLog(state, map.intro);
  return state;
}

export function pushLog(state, text, kind = 'info') {
  state.log.unshift({ text, kind, round: state.round });
  if (state.log.length > 40) state.log.length = 40;
}

export function livingUnits(state, team) {
  return state.units.filter((u) => isAlive(u) && (!team || u.team === team));
}

export function activeUnit(state) {
  return state.units.find((u) => u.id === state.activeId) || null;
}

// Initiative: fastest first; ties go to the heroes, then to the lighter class.
export function computeOrder(state) {
  return livingUnits(state)
    .slice()
    .sort((a, b) => b.spd - a.spd
      || (a.team === TEAM_PLAYER ? -1 : 1) - (b.team === TEAM_PLAYER ? -1 : 1)
      || a.id - b.id)
    .map((u) => u.id);
}

export function beginRound(state) {
  for (const unit of livingUnits(state)) {
    unit.acted = false;
    unit.moved = false;
    if (unit.cooldown > 0) unit.cooldown -= 1;
    const tile = terrainAt(state.map, unit.x, unit.y);
    if (tile.heals && unit.hp < unit.maxHp) {
      unit.hp = Math.min(unit.maxHp, unit.hp + tile.heals);
      pushLog(state, unit.name + ' rests in the fort (+' + tile.heals + ' HP)', 'heal');
    }
    if (unit.burn > 0) {
      unit.hp = Math.max(0, unit.hp - 4);
      unit.burn -= 1;
      pushLog(state, unit.name + ' burns for 4', 'hit');
    }
    if (unit.poison > 0 && unit.hp > 0) {
      unit.hp = Math.max(0, unit.hp - 4);
      unit.poison -= 1;
      pushLog(state, unit.name + ' suffers poison (4)', 'hit');
    }
  }
  state.order = computeOrder(state);
  state.orderIndex = 0;
  advanceToNextLiving(state);
}

function advanceToNextLiving(state) {
  while (state.orderIndex < state.order.length) {
    const unit = state.units.find((u) => u.id === state.order[state.orderIndex]);
    if (unit && isAlive(unit) && !unit.acted) {
      state.activeId = unit.id;
      return unit;
    }
    state.orderIndex += 1;
  }
  state.activeId = null;
  return null;
}

// Ends the active unit's activation and moves initiative on; wraps into a new round.
export function endActivation(state) {
  const unit = activeUnit(state);
  if (unit) unit.acted = true;
  state.stats.turnsTaken += 1;
  state.orderIndex += 1;
  const next = advanceToNextLiving(state);
  if (!next && state.phase === 'battle') {
    state.round += 1;
    if (state.round > MAX_ROUNDS) {
      state.phase = 'defeat';
      pushLog(state, 'Round ' + MAX_ROUNDS + ' passes — the Cinderborn hold the vale.', 'defeat');
      return null;
    }
    pushLog(state, '— Round ' + state.round + ' —', 'round');
    beginRound(state);
    return activeUnit(state);
  }
  return next;
}

export function checkBattleEnd(state) {
  if (state.phase !== 'battle') return state.phase;
  const heroes = livingUnits(state, TEAM_PLAYER);
  const foes = livingUnits(state, TEAM_ENEMY);
  const bossDown = state.map.bossOnly && foes.every((u) => !u.boss);
  if (heroes.length === 0) {
    state.phase = 'defeat';
    pushLog(state, 'The last hero falls. The vale goes dark.', 'defeat');
  } else if (foes.length === 0 || bossDown) {
    state.phase = 'victory';
    pushLog(state, bossDown && foes.length ? 'Warlord Vex falls — his guard breaks and flees!' : 'Every Cinderborn is defeated!', 'victory');
  }
  return state.phase;
}

export function battleScore(state) {
  const heroes = livingUnits(state, TEAM_PLAYER);
  const hpLeft = heroes.reduce((sum, u) => sum + u.hp, 0);
  const kills = state.units.filter((u) => u.team === TEAM_PLAYER).reduce((s, u) => s + u.kills, 0);
  const score = Math.max(0, 1000 - (state.round - 1) * 60 + hpLeft * 4 + kills * 40);
  const rank = score >= 1250 ? 'S' : score >= 1000 ? 'A' : score >= 750 ? 'B' : 'C';
  return { score, rank, heroesAlive: heroes.length, kills };
}
