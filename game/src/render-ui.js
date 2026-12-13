// DOM side panel: turn-order strip, unit card, damage forecast, action
// buttons, terrain readout and the battle log. The canvas draws the board;
// everything a player reads as text lives here for crisp screenshots.
import { TEAM_PLAYER } from './config.js';
import { CLASSES } from './units.js';
import { abilityOf, abilityReady } from './abilities.js';
import { activeUnit, battleScore, livingUnits } from './state.js';
import { describeTerrain } from './terrain.js';

const el = (id) => document.getElementById(id);

export function renderTurnOrder(state) {
  const wrap = el('turn-order');
  wrap.innerHTML = '';
  for (const id of state.order) {
    const unit = state.units.find((u) => u.id === id);
    if (!unit) continue;
    const chip = document.createElement('div');
    chip.className = 'chip ' + (unit.team === TEAM_PLAYER ? 'ally' : 'foe')
      + (unit.id === state.activeId ? ' active' : '')
      + (unit.hp <= 0 ? ' dead' : unit.acted ? ' done' : '');
    const short = { knight: 'Serr', archer: 'Wren', mage: 'Igni', cleric: 'Lume', rogue: 'Pip', golem: 'Forg', brute: 'Brut', stalker: 'Stal', hexer: 'Hex', imp: 'Imp', warlord: '★Vex' }[unit.classId] || unit.name;
    chip.title = unit.name + ' — ' + CLASSES[unit.classId].name;
    chip.innerHTML = '<div class="chip-name">' + short + '</div>'
      + '<div class="chip-sub">' + Math.max(0, unit.hp) + ' HP</div>';
    wrap.appendChild(chip);
  }
}

export function renderHeader(state) {
  el('map-line').textContent = state.map.name + ' — ' + state.map.intro;
  el('round-label').textContent = 'ROUND ' + state.round + ' / 30';
  const foes = livingUnits(state, 'cinder').length;
  el('objective-line').textContent = '🎯 ' + state.map.objective + ' (' + foes + ' left)';
}

export function renderUnitCard(unit) {
  const card = el('unit-card');
  if (!unit) {
    card.innerHTML = '<div class="u-name">—</div>';
    return;
  }
  const cls = CLASSES[unit.classId];
  const ability = abilityOf(unit);
  const frac = Math.max(0, unit.hp / unit.maxHp) * 100;
  const status = [
    unit.shield > 0 ? '⛨ shield ' + unit.shield : '',
    unit.burn > 0 ? '🔥 burning' : '',
    unit.poison > 0 ? '☠ poisoned' : '',
    unit.acted ? '✓ acted' : '',
  ].filter(Boolean).join(' · ');
  card.innerHTML =
    '<div class="u-name">' + (unit.team === TEAM_PLAYER ? '🩵 ' : '❤️ ') + unit.name
    + ' <span style="font-size:14px;color:#b8a888">Lv' + unit.level + ' ' + cls.name + '</span></div>'
    + '<div class="u-title">' + unit.title + ' — ' + cls.blurb + '</div>'
    + '<div class="u-hpbar"><div class="u-hpfill" style="width:' + frac + '%"></div></div>'
    + '<div class="u-stats">'
    + '<span>HP <b>' + Math.max(0, unit.hp) + '/' + unit.maxHp + '</b></span>'
    + '<span>ATK <b>' + unit.atk + '</b></span>'
    + '<span>DEF <b>' + unit.def + '</b></span>'
    + '<span>SPD <b>' + unit.spd + '</b></span>'
    + '<span>MOVE <b>' + unit.move + '</b></span>'
    + '<span>RANGE <b>' + unit.rangeMin + '–' + unit.rangeMax + '</b></span>'
    + '<span>HIT <b>' + unit.hit + '%</b></span>'
    + '<span>CRIT <b>' + unit.crit + '%</b></span>'
    + '</div>'
    + '<div class="u-ability">' + ability.icon + ' <b>' + ability.name + '</b> — ' + ability.text
    + (abilityReady(unit) ? ' <b style="color:#9dffc4">READY</b>' : ' <span style="color:#ffb3c2">cooldown ' + unit.cooldown + '</span>')
    + (status ? '<br>' + status : '') + '</div>';
}

export function renderForecast(attacker, defender, fc) {
  const box = el('forecast');
  if (!attacker || !defender || !fc) {
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }
  box.classList.remove('hidden');
  box.innerHTML =
    '<div class="f-title">⚔ ' + attacker.name + ' → ' + defender.name + '</div>'
    + 'Damage <b>' + fc.damage + '</b> (crit <b>' + fc.critDamage + '</b> at ' + fc.crit + '%)'
    + ' · Hit <b>' + fc.hit + '%</b>'
    + (fc.flanked ? ' · <b>FLANKED +3</b>' : '')
    + (fc.highGround ? ' · high ground +10 hit' : '')
    + (fc.coverName ? '<br>' + defender.name + ' has ' + fc.coverName + ' cover' : '')
    + (fc.lethal ? '<br><b style="color:#ffd166">☠ LETHAL — this strike kills</b>' : '')
    + (fc.counter
      ? '<br>Counter: <b>' + fc.counter.damage + '</b> damage at ' + fc.counter.hit + '% if ' + defender.name + ' survives'
      : '<br>No counterattack — out of ' + defender.name + '’s range');
}

export function renderActions(buttons) {
  const wrap = el('actions');
  wrap.innerHTML = '';
  for (const btn of buttons) {
    const b = document.createElement('button');
    b.className = 'action' + (btn.primary ? ' primary' : '');
    b.textContent = btn.label;
    b.disabled = Boolean(btn.disabled);
    b.title = btn.title || '';
    b.addEventListener('click', btn.onClick);
    wrap.appendChild(b);
  }
}

export function renderTerrainLine(state, tile) {
  el('terrain-line').textContent = tile
    ? '⌖ ' + describeTerrain(state.map, tile.x, tile.y)
    : '';
}

export function renderLog(state) {
  const log = el('log');
  log.innerHTML = '';
  for (const entry of state.log.slice(0, 7)) {
    const li = document.createElement('li');
    li.className = entry.kind;
    li.textContent = entry.text;
    log.appendChild(li);
  }
}

export function renderPhase(text) {
  el('phase-line').textContent = text;
}

export function showBanner(text, ms = 1400) {
  const banner = el('banner');
  banner.textContent = text;
  banner.classList.remove('hidden');
  if (ms > 0) setTimeout(() => banner.classList.add('hidden'), ms);
}

export function hideBanner() {
  el('banner').classList.add('hidden');
}

export function showOverlay(html) {
  const overlay = el('overlay');
  overlay.innerHTML = html;
  overlay.classList.remove('hidden');
  return overlay;
}

export function hideOverlay() {
  el('overlay').classList.add('hidden');
}

export function overlayButton(label, onClick) {
  const b = document.createElement('button');
  b.className = 'big';
  b.textContent = label;
  b.addEventListener('click', onClick);
  el('overlay').appendChild(b);
  return b;
}

export function victoryHtml(state, isFinalMap) {
  const s = battleScore(state);
  return '<h1>' + (isFinalMap ? 'THE VALE IS FREE' : 'VICTORY') + '</h1>'
    + '<h2>' + state.map.name + ' cleared in round ' + state.round + '. '
    + s.heroesAlive + ' of 6 heroes stand, ' + s.kills + ' Cinderborn fell to their blades.</h2>'
    + '<div class="rank">Rank ' + s.rank + ' · Score ' + s.score + '</div>'
    + '<div class="stats">Heroes level up and recover before the next map.<br>'
    + 'Faster clears, more survivors and more kills raise the rank.</div>';
}

export function defeatHtml(state) {
  return '<h1 style="color:#ff8fa3">DEFEAT</h1>'
    + '<h2>The Cinderborn hold ' + state.map.name.replace(/^Map \d+ · /, '') + '. '
    + 'Use forest cover, hill range, flanking and the fort — then try again.</h2>'
    + '<div class="stats">Reached round ' + state.round + ' · '
    + livingUnits(state, 'cinder').length + ' Cinderborn remained</div>';
}

export function titleHtml() {
  return '<h1>EMBERFALL TACTICS</h1>'
    + '<h2>Six heroes. Three maps. One Tyrant. Move on blue, strike on red, '
    + 'flank for crits, hold hills and forts — and watch the turn order: '
    + 'the fastest blade acts first, whichever side it serves.</h2>'
    + '<div class="stats">🩵 Serra the Knight · Wren the Archer · Ignis the Pyromancer<br>'
    + 'Lumen the Cleric · Pip the Rogue · Forge the Ember Golem<br>'
    + '❤️ Against the Cinderborn — and Warlord Vex on the Throne of Cinders</div>';
}

export function refreshPanel(state, viewUnit) {
  renderHeader(state);
  renderTurnOrder(state);
  renderUnitCard(viewUnit || activeUnit(state));
  renderLog(state);
}
