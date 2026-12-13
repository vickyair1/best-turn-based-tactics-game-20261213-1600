// Combat maths: damage forecast, flanking, terrain cover, crits and counters.
// The forecast panel and the enemy AI both read forecastAttack, so what the
// player is shown is exactly what the game resolves.
import { clamp, rollPercent } from './config.js';
import { terrainAt } from './terrain.js';
import { canAttackFrom } from './pathfinding.js';

// An ally standing on the far side of the defender pins them: +15 hit, +3 damage.
export function isFlanked(state, attacker, defender) {
  const dx = Math.sign(defender.x - attacker.x);
  const dy = Math.sign(defender.y - attacker.y);
  if (dx === 0 && dy === 0) return false;
  return state.units.some(
    (u) => u.hp > 0 && u.team === attacker.team && u !== attacker
      && u.x === defender.x + dx && u.y === defender.y + dy,
  );
}

export function forecastAttack(state, attacker, defender) {
  const cover = terrainAt(state.map, defender.x, defender.y);
  const highGround = terrainAt(state.map, attacker.x, attacker.y).highGround && attacker.rangeMax > 1;
  const flanked = isFlanked(state, attacker, defender);
  const hit = clamp(
    attacker.hit - cover.evade - Math.max(0, defender.spd - attacker.spd)
      + (highGround ? 10 : 0) + (flanked ? 15 : 0),
    35, 100,
  );
  const baseDamage = Math.max(1, attacker.atk - defender.def - cover.defense + (flanked ? 3 : 0));
  const crit = clamp(attacker.crit + (flanked ? 15 : 0), 0, 75);
  const critDamage = Math.round(baseDamage * 1.6);
  const counter = defender.hp > 0 && canAttackFrom(state, defender, attacker)
    ? forecastCounter(state, defender, attacker)
    : null;
  return {
    hit, damage: baseDamage, crit, critDamage, flanked, highGround,
    coverName: cover.evade || cover.defense ? cover.name : null,
    lethal: baseDamage >= defender.hp + defender.shield,
    counter,
    expected: (hit / 100) * (baseDamage + (crit / 100) * (critDamage - baseDamage)),
  };
}

function forecastCounter(state, defender, attacker) {
  const cover = terrainAt(state.map, attacker.x, attacker.y);
  const hit = clamp(defender.hit - cover.evade - 10, 30, 100);
  const damage = Math.max(1, Math.round((defender.atk - attacker.def - cover.defense) * 0.7));
  return { hit, damage };
}

// Resolves one strike. Returns an event list the renderer turns into lunges,
// damage numbers and log lines; state is mutated only through applyDamage.
export function resolveAttack(state, attacker, defender) {
  const fc = forecastAttack(state, attacker, defender);
  const events = [];
  if (!rollPercent(state.rng, fc.hit)) {
    events.push({
      kind: 'miss', attacker, defender,
      text: attacker.name + ' misses ' + defender.name
        + (fc.coverName ? ' — ' + fc.coverName + ' cover (' + fc.hit + '% to hit)' : ' (' + fc.hit + '% to hit)'),
    });
  } else {
    const isCrit = rollPercent(state.rng, fc.crit);
    const dealt = applyDamage(state, attacker, defender, isCrit ? fc.critDamage : fc.damage);
    events.push({
      kind: isCrit ? 'crit' : 'hit', attacker, defender, amount: dealt,
      text: attacker.name + (isCrit ? ' CRITS ' : ' hits ') + defender.name + ' for ' + dealt
        + (fc.flanked ? ' (flanked!)' : '') + (defender.hp <= 0 ? ' — ' + defender.name + ' falls!' : ''),
    });
  }
  if (defender.hp > 0 && fc.counter && attacker.hp > 0) {
    if (rollPercent(state.rng, fc.counter.hit)) {
      const dealt = applyDamage(state, defender, attacker, fc.counter.damage);
      events.push({
        kind: 'counter', attacker: defender, defender: attacker, amount: dealt,
        text: defender.name + ' counters ' + attacker.name + ' for ' + dealt,
      });
    } else {
      events.push({
        kind: 'miss', attacker: defender, defender: attacker,
        text: defender.name + ' counter misses ' + attacker.name,
      });
    }
  }
  return events;
}

export function applyDamage(state, source, target, amount) {
  let remaining = amount;
  if (target.shield > 0) {
    const absorbed = Math.min(target.shield, remaining);
    target.shield -= absorbed;
    remaining -= absorbed;
  }
  target.hp = Math.max(0, target.hp - remaining);
  target.flash = 1;
  if (source) {
    source.damageDealt += amount;
    if (target.hp <= 0 && source.team !== target.team) source.kills += 1;
  }
  return amount;
}

export function applyHeal(target, amount) {
  const healed = Math.min(amount, target.maxHp - target.hp);
  target.hp += healed;
  target.burn = 0;
  target.poison = 0;
  return healed;
}
