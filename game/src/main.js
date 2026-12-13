// Emberfall Tactics — game controller. Owns the battle state, the player's
// selection/mode, move and attack animation, enemy activations and campaign flow.
import { BOARD_W, BOARD_H, TILE, TEAM_ENEMY, TEAM_PLAYER, clamp, manhattan } from './config.js';
import { MAPS } from './campaign.js';
import { createBattle, activeUnit, endActivation, checkBattleEnd, pushLog, livingUnits } from './state.js';
import { reachableTiles, attackTiles, canAttackFrom, unitAt } from './pathfinding.js';
import { forecastAttack, resolveAttack } from './combat.js';
import { abilityOf, abilityReady, abilityTiles, applyAbility } from './abilities.js';
import { planEnemyActivation } from './ai.js';
import { levelUpParty } from './units.js';
import { drawTerrain, drawOverlays } from './render-board.js';
import { drawUnits, drawFloatingTexts, drawParticles } from './render-units.js';
import {
  refreshPanel, renderActions, renderForecast, renderPhase, renderTerrainLine,
  renderUnitCard, showBanner, hideBanner, showOverlay, hideOverlay, overlayButton,
  victoryHtml, defeatHtml, titleHtml,
} from './render-ui.js';
import { attachInput } from './input.js';
import { playSound, setMuted, isMuted } from './audio.js';
import { shotSetup } from './shots.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 7);

const game = {
  state: null,
  mode: 'title', // title | select | attack | ability | animating | enemy | over
  selected: null,
  hover: null,
  cursor: { x: 1, y: 4 },
  moveTiles: null,
  attackTiles: null,
  abilityTiles: null,
  healTiles: null,
  path: null,
  target: null,
  forecast: null,
  undo: null,
  floaters: [],
  particles: [],
  frozen: false,
  bannerText: null,
  carriedParty: null,
  mapIndex: 0,
};

function isPlayerTurn() {
  const active = activeUnit(game.state);
  return game.state.phase === 'battle' && active && active.team === TEAM_PLAYER;
}

function clearOverlays() {
  game.moveTiles = null;
  game.attackTiles = null;
  game.abilityTiles = null;
  game.healTiles = null;
  game.path = null;
  game.target = null;
  game.forecast = null;
  renderForecast(null, null, null);
}

function refresh(phaseText) {
  refreshPanel(game.state, game.selected || activeUnit(game.state));
  if (phaseText) renderPhase(phaseText);
  renderTerrainLine(game.state, game.hover || game.cursor);
  updateActionButtons();
}

function updateActionButtons() {
  const active = activeUnit(game.state);
  const mine = isPlayerTurn() && game.mode !== 'animating';
  const ability = active ? abilityOf(active) : null;
  const buttons = [];
  if (game.mode === 'title' || game.mode === 'over') {
    renderActions([]);
    return;
  }
  buttons.push({
    label: '⚔ Attack (1)', primary: game.mode === 'attack',
    disabled: !mine || !livingUnits(game.state, TEAM_ENEMY).some((f) => canAttackFrom(game.state, active, f)),
    title: 'Attack a foe inside the red range',
    onClick: () => enterAttackMode(),
  });
  buttons.push({
    label: ability ? ability.icon + ' ' + ability.name + ' (2)' : 'Ability',
    primary: game.mode === 'ability',
    disabled: !mine || !active || !abilityReady(active),
    title: ability ? ability.text : '',
    onClick: () => enterAbilityMode(),
  });
  buttons.push({
    label: '↩ Undo move (U)', disabled: !mine || !game.undo,
    onClick: () => undoMove(),
  });
  buttons.push({
    label: '⏳ Wait (Space)', disabled: !mine,
    onClick: () => finishActivation('waits'),
  });
  buttons.push({
    label: isMuted() ? '🔇 Sound off' : '🔊 Sound on',
    onClick: () => { setMuted(!isMuted()); updateActionButtons(); },
  });
  renderActions(buttons);
}

function selectActive() {
  const active = activeUnit(game.state);
  game.selected = active;
  clearOverlays();
  game.undo = null;
  if (!active) return;
  game.cursor = { x: active.x, y: active.y };
  if (active.team === TEAM_PLAYER) {
    game.mode = 'select';
    game.moveTiles = reachableTiles(game.state, active);
    game.attackTiles = attackTiles(game.state, active);
    refresh('🩵 ' + active.name + '’s turn — click a blue tile to move, a red foe to attack');
  } else {
    game.mode = 'enemy';
    refresh('❤️ Cinderborn turn — ' + active.name + ' acts');
  }
}

function enterAttackMode() {
  const active = activeUnit(game.state);
  if (!isPlayerTurn()) return;
  game.mode = 'attack';
  game.moveTiles = null;
  game.abilityTiles = null;
  game.attackTiles = attackTiles(game.state, active);
  playSound('select');
  refresh('⚔ ' + active.name + ' — click a foe in the red range (forecast shows first)');
}

function enterAbilityMode() {
  const active = activeUnit(game.state);
  if (!isPlayerTurn() || !abilityReady(active)) return;
  const ability = abilityOf(active);
  if (ability.range === 0) {
    useAbilityAt(active.x, active.y);
    return;
  }
  game.mode = 'ability';
  game.moveTiles = null;
  game.attackTiles = null;
  game.abilityTiles = [];
  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < 12; x++) {
      if (manhattan(active.x, active.y, x, y) <= ability.range) game.abilityTiles.push({ x, y });
    }
  }
  playSound('select');
  refresh(ability.icon + ' ' + ability.name + ' — ' + ability.text + ' Click a target tile.');
}

function undoMove() {
  const active = activeUnit(game.state);
  if (!game.undo || !active) return;
  active.x = game.undo.x;
  active.y = game.undo.y;
  active.drawX = active.x;
  active.drawY = active.y;
  active.moved = false;
  game.undo = null;
  selectActiveKeepUndo();
}

function selectActiveKeepUndo() {
  const active = activeUnit(game.state);
  game.selected = active;
  game.mode = 'select';
  clearOverlays();
  game.moveTiles = reachableTiles(game.state, active);
  game.attackTiles = attackTiles(game.state, active);
  refresh('🩵 ' + active.name + '’s turn — move undone, choose again');
}

function spawnFloater(unit, text, color, big = false) {
  game.floaters.push({
    text, color, big, age: 0,
    x: unit.drawX * TILE + TILE / 2,
    y: unit.drawY * TILE + 16,
  });
}

function spawnParticles(unit, color, count = 16) {
  for (let i = 0; i < count; i++) {
    game.particles.push({
      x: unit.drawX * TILE + TILE / 2,
      y: unit.drawY * TILE + TILE / 2,
      vx: (Math.random() - 0.5) * 5,
      vy: -Math.random() * 4 - 1,
      size: 2 + Math.random() * 3.5,
      color, age: 0, life: 550 + Math.random() * 450,
    });
  }
}

function showEvents(events) {
  for (const event of events) {
    pushLog(game.state, event.text, event.kind === 'heal' ? 'heal' : event.kind === 'miss' ? 'info' : 'hit');
    if (event.kind === 'miss') {
      spawnFloater(event.defender, 'MISS', '#d8c9a3');
      playSound('miss');
    } else if (event.amount) {
      const color = event.kind === 'heal' ? '#7dffb0' : event.kind === 'crit' ? '#ffd166' : '#ff8fa3';
      spawnFloater(event.defender, (event.kind === 'heal' ? '+' : '-') + event.amount, color, event.kind === 'crit');
      spawnParticles(event.defender, event.kind === 'heal' ? '#7dffb0' : '#ffb347', event.kind === 'crit' ? 26 : 14);
      playSound(event.kind === 'heal' ? 'heal' : event.kind === 'crit' ? 'crit' : 'hit');
    }
    if (event.defender && event.defender.hp <= 0) {
      spawnFloater(event.defender, 'FALLEN', '#ffffff', true);
      playSound('death');
    }
  }
}

function animatePath(unit, path, done) {
  if (!path || path.length < 2) { done(); return; }
  game.mode = 'animating';
  let step = 1;
  const tick = () => {
    const from = path[step - 1];
    const to = path[step];
    const start = performance.now();
    const glide = (now) => {
      const t = clamp((now - start) / 130, 0, 1);
      unit.drawX = from.x + (to.x - from.x) * t;
      unit.drawY = from.y + (to.y - from.y) * t;
      if (t < 1) requestAnimationFrame(glide);
      else {
        step += 1;
        if (step < path.length) tick();
        else { unit.drawX = unit.x; unit.drawY = unit.y; done(); }
      }
    };
    requestAnimationFrame(glide);
  };
  tick();
}

function lunge(unit, toward, done) {
  const dx = Math.sign(toward.x - unit.x) * 14;
  const dy = Math.sign(toward.y - unit.y) * 14;
  const start = performance.now();
  const anim = (now) => {
    const t = clamp((now - start) / 260, 0, 1);
    const k = Math.sin(t * Math.PI);
    unit.lungeX = dx * k;
    unit.lungeY = dy * k;
    if (t < 1) requestAnimationFrame(anim);
    else { unit.lungeX = 0; unit.lungeY = 0; done(); }
  };
  requestAnimationFrame(anim);
}

function moveActiveTo(tile) {
  const active = activeUnit(game.state);
  const dest = game.moveTiles.find((t) => t.x === tile.x && t.y === tile.y);
  if (!dest) return false;
  game.undo = { x: active.x, y: active.y };
  active.x = dest.x;
  active.y = dest.y;
  active.moved = true;
  playSound('move');
  clearOverlays();
  animatePath(active, dest.path, () => {
    game.mode = 'select';
    game.attackTiles = attackTiles(game.state, active);
    const foes = livingUnits(game.state, TEAM_ENEMY).filter((f) => canAttackFrom(game.state, active, f));
    refresh(foes.length
      ? '⚔ ' + active.name + ' moved — ' + foes.length + ' foe(s) in range: click one to strike, or Wait'
      : '🩵 ' + active.name + ' moved — no foe in range: Ability, Undo, or Wait');
  });
  return true;
}

function attackTarget(defender) {
  const active = activeUnit(game.state);
  game.mode = 'animating';
  clearOverlays();
  lunge(active, defender, () => {
    showEvents(resolveAttack(game.state, active, defender));
    setTimeout(() => finishActivation(null), 420);
  });
}

function useAbilityAt(tx, ty) {
  const active = activeUnit(game.state);
  game.mode = 'animating';
  clearOverlays();
  playSound('ability');
  spawnParticles(active, '#ffd166', 22);
  setTimeout(() => {
    showEvents(applyAbility(game.state, active, tx, ty));
    setTimeout(() => finishActivation(null), 420);
  }, 220);
}

function finishActivation(verb) {
  const active = activeUnit(game.state);
  if (verb && active) pushLog(game.state, active.name + ' ' + verb, 'info');
  game.undo = null;
  checkBattleEnd(game.state);
  if (game.state.phase !== 'battle') {
    endBattle();
    return;
  }
  endActivation(game.state);
  checkBattleEnd(game.state);
  if (game.state.phase !== 'battle') {
    endBattle();
    return;
  }
  const next = activeUnit(game.state);
  selectActive();
  if (next && next.team === TEAM_ENEMY) {
    showBanner('❤️ CINDERBORN TURN', 750);
    setTimeout(runEnemyActivation, 780);
  } else if (next) {
    playSound('turn');
  }
}

function runEnemyActivation() {
  const unit = activeUnit(game.state);
  if (!unit || unit.team !== TEAM_ENEMY || game.state.phase !== 'battle') return;
  game.selected = unit;
  const plan = planEnemyActivation(game.state, unit);
  game.moveTiles = reachableTiles(game.state, unit);
  game.attackTiles = attackTiles(game.state, unit);
  refresh('❤️ ' + unit.name + ' is moving…');
  setTimeout(() => {
    clearOverlays();
    const path = plan.path && plan.path.length ? plan.path : [{ x: unit.x, y: unit.y }];
    const dest = path[path.length - 1];
    unit.x = dest.x;
    unit.y = dest.y;
    unit.moved = true;
    animatePath(unit, path, () => {
      if (plan.useAbility) {
        playSound('ability');
        showEvents(applyAbility(game.state, unit, plan.aimX, plan.aimY));
        setTimeout(() => finishActivation(null), 520);
        return;
      }
      const target = game.state.units.find((u) => u.id === plan.targetId && u.hp > 0);
      if (target && canAttackFrom(game.state, unit, target)) {
        game.target = target;
        game.forecast = forecastAttack(game.state, unit, target);
        renderForecast(unit, target, game.forecast);
        refresh('❤️ ' + unit.name + ' strikes ' + target.name + '!');
        setTimeout(() => {
          clearOverlays();
          lunge(unit, target, () => {
            showEvents(resolveAttack(game.state, unit, target));
            setTimeout(() => finishActivation(null), 480);
          });
        }, 560);
      } else {
        finishActivation('advances');
      }
    });
  }, 620);
}

function endBattle() {
  game.mode = 'over';
  clearOverlays();
  const won = game.state.phase === 'victory';
  playSound(won ? 'victory' : 'defeat');
  refresh(won ? '🏆 Victory!' : '💀 Defeat');
  const isFinal = game.mapIndex >= MAPS.length - 1;
  showOverlay(won ? victoryHtml(game.state, isFinal) : defeatHtml(game.state));
  if (won && !isFinal) {
    overlayButton('▶ Next map: ' + MAPS[game.mapIndex + 1].name, () => {
      levelUpParty(game.state.units);
      game.carriedParty = game.state.units.filter((u) => u.team === TEAM_PLAYER);
      startBattle(game.mapIndex + 1);
    });
  } else if (won) {
    overlayButton('▶ Play the campaign again', () => { game.carriedParty = null; startBattle(0); });
  } else {
    overlayButton('↻ Retry this map', () => startBattle(game.mapIndex));
  }
}

function startBattle(mapIndex) {
  game.mapIndex = mapIndex;
  game.state = createBattle(mapIndex, seed + mapIndex * 101, game.carriedParty);
  game.floaters = [];
  game.particles = [];
  hideOverlay();
  hideBanner();
  showBanner(game.state.map.name.toUpperCase(), 1500);
  selectActive();
  const active = activeUnit(game.state);
  if (active && active.team === TEAM_ENEMY) setTimeout(runEnemyActivation, 900);
}

function onTile(tile) {
  game.cursor = { x: tile.x, y: tile.y };
  if (game.mode === 'title' || game.mode === 'over' || game.mode === 'animating' || game.mode === 'enemy') return;
  const active = activeUnit(game.state);
  if (!active || active.team !== TEAM_PLAYER) return;
  const clicked = unitAt(game.state.units, tile.x, tile.y);

  if (game.mode === 'ability') {
    const ability = abilityOf(active);
    if (manhattan(active.x, active.y, tile.x, tile.y) <= ability.range) {
      useAbilityAt(tile.x, tile.y);
    }
    return;
  }
  // Attacking a foe in range works from select mode too — no extra click.
  if (clicked && clicked.team === TEAM_ENEMY && canAttackFrom(game.state, active, clicked)) {
    attackTarget(clicked);
    return;
  }
  if (game.mode === 'attack') return;
  if (!active.moved && game.moveTiles && moveActiveTo(tile)) return;
  if (clicked) {
    game.selected = clicked;
    renderUnitCard(clicked);
    playSound('select');
  }
}

function onHover(tile) {
  game.hover = tile;
  if (!game.state) return;
  renderTerrainLine(game.state, tile || game.cursor);
  const active = activeUnit(game.state);
  game.path = null;
  if (tile && active && active.team === TEAM_PLAYER && game.mode === 'select' && game.moveTiles) {
    const dest = game.moveTiles.find((t) => t.x === tile.x && t.y === tile.y);
    if (dest) game.path = dest.path;
  }
  // Live damage forecast when hovering a foe the active hero can strike,
  // and the ability splash preview while aiming an ability.
  if (tile && active && game.mode === 'ability') {
    game.abilityTiles = abilityTiles(active, tile.x, tile.y);
    const ability = abilityOf(active);
    if (ability.shape === 'ally') {
      game.healTiles = game.abilityTiles;
      game.abilityTiles = null;
    } else game.healTiles = null;
  }
  const hovered = tile ? unitAt(game.state.units, tile.x, tile.y) : null;
  if (hovered && active && hovered.team !== active.team && canAttackFrom(game.state, active, hovered)
    && (game.mode === 'select' || game.mode === 'attack')) {
    game.target = hovered;
    game.forecast = forecastAttack(game.state, active, hovered);
    renderForecast(active, hovered, game.forecast);
    renderUnitCard(hovered);
  } else if (game.mode !== 'enemy') {
    game.target = null;
    game.forecast = null;
    renderForecast(null, null, null);
    renderUnitCard(hovered || game.selected || active);
  }
}

function onCursor(dx, dy) {
  game.cursor = {
    x: clamp(game.cursor.x + dx, 0, 11),
    y: clamp(game.cursor.y + dy, 0, 8),
  };
  onHover(game.cursor);
}

function onCycle() {
  // Inspect the next living hero (only the active hero can act).
  const heroes = livingUnits(game.state, TEAM_PLAYER);
  if (!heroes.length) return;
  const idx = heroes.findIndex((u) => game.selected && u.id === game.selected.id);
  const next = heroes[(idx + 1) % heroes.length];
  game.selected = next;
  game.cursor = { x: next.x, y: next.y };
  renderUnitCard(next);
  playSound('select');
}

function onAction(action) {
  if (action === 'mute') { setMuted(!isMuted()); updateActionButtons(); return; }
  if (action === 'restart' && game.mode !== 'title') { startBattle(game.mapIndex); return; }
  if (!isPlayerTurn() || game.mode === 'animating') return;
  if (action === 'attack') enterAttackMode();
  else if (action === 'ability') enterAbilityMode();
  else if (action === 'undo') undoMove();
  else if (action === 'wait') finishActivation('waits');
}

function draw(now) {
  if (!game.state) return;
  ctx.clearRect(0, 0, BOARD_W, BOARD_H);
  drawTerrain(ctx, game.state, game.frozen ? 900 : now);
  drawOverlays(ctx, game.state, {
    moveTiles: game.moveTiles,
    attackTiles: game.attackTiles,
    abilityTiles: game.abilityTiles,
    healTiles: game.healTiles,
    path: game.path,
    hover: game.hover,
    cursor: game.cursor,
    selected: game.selected,
    target: game.target,
    frozen: game.frozen,
  }, now);
  drawUnits(ctx, game.state, { activeId: game.state.activeId, frozen: game.frozen }, now);
  drawParticles(ctx, game.particles);
  drawFloatingTexts(ctx, game.floaters);
  if (!game.frozen) {
    for (const f of game.floaters) f.age += 16;
    game.floaters = game.floaters.filter((f) => f.age < 1150);
    for (const p of game.particles) p.age += 16;
    game.particles = game.particles.filter((p) => p.age < p.life);
    for (const u of game.state.units) if (u.flash > 0) u.flash = Math.max(0, u.flash - 0.04);
  }
  requestAnimationFrame(draw);
}

function boot() {
  attachInput(canvas, {
    onHover,
    onTile,
    onCursor,
    onConfirm: () => onTile(game.cursor),
    onCycle,
    onCancel: () => {
      if (game.mode === 'attack' || game.mode === 'ability') {
        game.mode = 'select';
        const active = activeUnit(game.state);
        clearOverlays();
        if (active && !active.moved) game.moveTiles = reachableTiles(game.state, active);
        game.attackTiles = active ? attackTiles(game.state, active) : null;
        refresh('🩵 ' + (active ? active.name : '') + '’s turn');
      }
    },
    onAction,
  });

  const shot = shotName ? shotSetup(shotName) : null;
  if (shot) {
    game.state = shot.state;
    game.mapIndex = shot.state.mapIndex;
    game.mode = shot.mode;
    game.selected = shot.selected;
    game.moveTiles = shot.moveTiles || null;
    game.attackTiles = shot.attackTiles || null;
    game.abilityTiles = shot.abilityTiles || null;
    game.target = shot.target || null;
    game.cursor = shot.cursor || { x: 1, y: 4 };
    game.floaters = shot.floaters || [];
    game.frozen = true;
    refresh(shot.phase);
    if (shot.forecast && shot.selected && shot.target) {
      renderForecast(shot.selected, shot.target, shot.forecast);
    }
    if (shot.banner) showBanner(shot.banner, 0);
    if (shot.overlay === 'victory') {
      showOverlay(victoryHtml(game.state, true));
      overlayButton('▶ Play the campaign again', () => {});
    }
    updateActionButtons();
  } else {
    game.state = createBattle(0, seed);
    game.mode = 'title';
    game.selected = activeUnit(game.state);
    refresh('Emberfall Tactics — a turn-based tactics campaign');
    showOverlay(titleHtml());
    overlayButton('▶ Begin Map 1 · The Glass Crossing', () => startBattle(0));
    renderActions([]);
  }
  requestAnimationFrame(draw);
}

boot();
