// Unit rendering: every class reads by silhouette first (plumed knight, hooded
// archer, tall-hat mage, haloed cleric, cloaked rogue, bulky golem; horned
// brute, eight-legged stalker, antlered hexer, winged imp, caped warlord).
import { TILE, COLORS, TEAM_PLAYER } from './config.js';
import { CLASSES, hpFraction } from './units.js';

function shadow(ctx, cx, cy, rx) {
  ctx.fillStyle = 'rgba(20, 16, 8, 0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, rx * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
}

function body(ctx, cx, cy, w, h, fill, trim) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy + h / 2);
  ctx.quadraticCurveTo(cx - w / 2, cy - h / 2, cx, cy - h / 2);
  ctx.quadraticCurveTo(cx + w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function head(ctx, cx, cy, r, skin = '#f2c79b') {
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#26202e';
  ctx.beginPath();
  ctx.arc(cx - r * 0.36, cy, 1.6, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.36, cy, 1.6, 0, Math.PI * 2);
  ctx.fill();
}

function sword(ctx, x, y, angle, length, blade = '#e8eef7') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = blade;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -length); ctx.stroke();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(6, -4); ctx.stroke();
  ctx.restore();
}

const DRAWERS = {
  knight(ctx, cx, cy, c) {
    body(ctx, cx, cy + 8, 30, 34, c.body, c.trim);
    ctx.fillStyle = c.trim;
    ctx.fillRect(cx - 15, cy + 12, 30, 6);
    head(ctx, cx, cy - 14, 10, '#cfd8e6');
    ctx.fillStyle = '#e4572e';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 24);
    ctx.quadraticCurveTo(cx + 16, cy - 30, cx + 18, cy - 14);
    ctx.quadraticCurveTo(cx + 8, cy - 18, cx, cy - 16);
    ctx.fill();
    ctx.fillStyle = '#3f7fbf';
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy - 4);
    ctx.lineTo(cx - 8, cy - 8);
    ctx.lineTo(cx - 8, cy + 16);
    ctx.quadraticCurveTo(cx - 16, cy + 24, cx - 24, cy + 16);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(cx - 16, cy + 4, 4, 0, Math.PI * 2); ctx.fill();
    sword(ctx, cx + 18, cy + 6, 0.5, 26);
  },
  archer(ctx, cx, cy, c) {
    body(ctx, cx, cy + 9, 26, 32, c.body, c.trim);
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 26);
    ctx.quadraticCurveTo(cx + 15, cy - 16, cx + 11, cy - 2);
    ctx.lineTo(cx - 11, cy - 2);
    ctx.quadraticCurveTo(cx - 15, cy - 16, cx, cy - 26);
    ctx.fill();
    head(ctx, cx, cy - 11, 8.5);
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx + 17, cy + 2, 19, -1.25, 1.25);
    ctx.stroke();
    ctx.strokeStyle = '#f4e3c2';
    ctx.lineWidth = 1.4;
    const topX = cx + 17 + Math.cos(-1.25) * 19;
    const topY = cy + 2 + Math.sin(-1.25) * 19;
    const botX = cx + 17 + Math.cos(1.25) * 19;
    const botY = cy + 2 + Math.sin(1.25) * 19;
    ctx.beginPath(); ctx.moveTo(topX, topY); ctx.lineTo(botX, botY); ctx.stroke();
    ctx.strokeStyle = '#e8eef7';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + 8, cy + 2); ctx.lineTo(cx + 34, cy + 2); ctx.stroke();
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(cx - 19, cy - 6, 6, 18);
  },
  mage(ctx, cx, cy, c) {
    body(ctx, cx, cy + 11, 28, 36, c.body, c.trim);
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.moveTo(cx - 3, cy - 38);
    ctx.quadraticCurveTo(cx + 12, cy - 26, cx + 15, cy - 15);
    ctx.lineTo(cx - 15, cy - 15);
    ctx.quadraticCurveTo(cx - 10, cy - 27, cx - 3, cy - 38);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(cx - 3, cy - 38, 3.4, 0, Math.PI * 2); ctx.fill();
    head(ctx, cx, cy - 9, 8.5);
    ctx.fillStyle = '#f4e3c2';
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 4); ctx.lineTo(cx + 6, cy - 4); ctx.lineTo(cx, cy + 14);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx + 19, cy + 24); ctx.lineTo(cx + 19, cy - 18); ctx.stroke();
    const glow = ctx.createRadialGradient(cx + 19, cy - 23, 1, cx + 19, cy - 23, 13);
    glow.addColorStop(0, '#fff3c9');
    glow.addColorStop(0.45, '#ffb347');
    glow.addColorStop(1, 'rgba(255, 92, 28, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx + 19, cy - 23, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff7b33';
    ctx.beginPath(); ctx.arc(cx + 19, cy - 23, 5.5, 0, Math.PI * 2); ctx.fill();
  },
  cleric(ctx, cx, cy, c) {
    body(ctx, cx, cy + 10, 28, 34, c.body, c.trim);
    ctx.fillStyle = c.trim;
    ctx.fillRect(cx - 3, cy + 2, 6, 20);
    ctx.fillRect(cx - 9, cy + 8, 18, 6);
    head(ctx, cx, cy - 12, 9);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy - 25, 11, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx + 18, cy + 18); ctx.lineTo(cx + 18, cy - 8); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(cx + 18, cy - 13, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 2; ctx.stroke();
  },
  rogue(ctx, cx, cy, c) {
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 24);
    ctx.quadraticCurveTo(cx + 20, cy - 4, cx + 15, cy + 26);
    ctx.lineTo(cx - 15, cy + 26);
    ctx.quadraticCurveTo(cx - 20, cy - 4, cx, cy - 24);
    ctx.fill();
    body(ctx, cx, cy + 10, 24, 30, c.body, c.trim);
    head(ctx, cx, cy - 12, 8.5);
    ctx.fillStyle = '#33244d';
    ctx.fillRect(cx - 9, cy - 16, 18, 6);
    sword(ctx, cx - 17, cy + 10, -0.9, 17);
    sword(ctx, cx + 17, cy + 10, 0.9, 17);
  },
  golem(ctx, cx, cy, c) {
    ctx.fillStyle = '#93a5b1';
    ctx.fillRect(cx - 24, cy - 2, 11, 26);
    ctx.fillRect(cx + 13, cy - 2, 11, 26);
    body(ctx, cx, cy + 6, 38, 40, c.body, '#5d6d78');
    ctx.fillStyle = '#93a5b1';
    ctx.fillRect(cx - 13, cy - 26, 26, 18);
    ctx.strokeStyle = '#5d6d78'; ctx.lineWidth = 2;
    ctx.strokeRect(cx - 13, cy - 26, 26, 18);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(cx - 6, cy - 17, 2.6, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy - 17, 2.6, 0, Math.PI * 2);
    ctx.fill();
    const core = ctx.createRadialGradient(cx, cy + 6, 1, cx, cy + 6, 14);
    core.addColorStop(0, '#fff3c9');
    core.addColorStop(0.5, '#ff7b33');
    core.addColorStop(1, 'rgba(255, 92, 28, 0)');
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(cx, cy + 6, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff7b33';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 4); ctx.lineTo(cx + 7, cy + 6); ctx.lineTo(cx, cy + 17); ctx.lineTo(cx - 7, cy + 6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d6d78';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy - 8); ctx.lineTo(cx - 6, cy + 2); ctx.lineTo(cx - 14, cy + 14);
    ctx.moveTo(cx + 18, cy - 6); ctx.lineTo(cx + 8, cy + 4);
    ctx.stroke();
  },
  brute(ctx, cx, cy, c) {
    body(ctx, cx, cy + 9, 34, 36, c.body, c.trim);
    ctx.fillStyle = c.trim;
    ctx.fillRect(cx - 17, cy + 14, 34, 7);
    head(ctx, cx, cy - 13, 10, '#c98a5a');
    ctx.strokeStyle = '#f4e3c2';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 19); ctx.quadraticCurveTo(cx - 22, cy - 26, cx - 20, cy - 36);
    ctx.moveTo(cx + 9, cy - 19); ctx.quadraticCurveTo(cx + 22, cy - 26, cx + 20, cy - 36);
    ctx.stroke();
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx + 20, cy + 22); ctx.lineTo(cx + 24, cy - 16); ctx.stroke();
    ctx.fillStyle = '#cfd8e6';
    ctx.beginPath();
    ctx.moveTo(cx + 24, cy - 22);
    ctx.quadraticCurveTo(cx + 40, cy - 12, cx + 36, cy + 4);
    ctx.quadraticCurveTo(cx + 29, cy - 4, cx + 24, cy - 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8fa3b8'; ctx.lineWidth = 1.6; ctx.stroke();
  },
  stalker(ctx, cx, cy, c) {
    ctx.strokeStyle = '#33244d';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const ly = cy - 6 + i * 9;
      ctx.beginPath();
      ctx.moveTo(cx - 12, ly); ctx.lineTo(cx - 26, ly - 8); ctx.lineTo(cx - 30, ly + 8);
      ctx.moveTo(cx + 12, ly); ctx.lineTo(cx + 26, ly - 8); ctx.lineTo(cx + 30, ly + 8);
      ctx.stroke();
    }
    ctx.fillStyle = c.body;
    ctx.beginPath(); ctx.ellipse(cx, cy + 8, 17, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.trim; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#5b3a9e';
    ctx.beginPath(); ctx.ellipse(cx, cy - 9, 12, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff5470';
    for (const [ex, ey] of [[-6, -11], [0, -13], [6, -11], [-3, -7], [3, -7]]) {
      ctx.beginPath(); ctx.arc(cx + ex, cy + ey, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#f4e3c2';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 2); ctx.lineTo(cx - 9, cy + 6);
    ctx.moveTo(cx + 6, cy - 2); ctx.lineTo(cx + 9, cy + 6);
    ctx.stroke();
  },
  hexer(ctx, cx, cy, c) {
    body(ctx, cx, cy + 11, 27, 36, c.body, c.trim);
    head(ctx, cx, cy - 10, 8.5, '#d8e6c9');
    ctx.strokeStyle = '#5a3d22';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 6, cy - 17);
      ctx.quadraticCurveTo(cx + side * 18, cy - 30, cx + side * 15, cy - 40);
      ctx.moveTo(cx + side * 12, cy - 27);
      ctx.lineTo(cx + side * 22, cy - 32);
      ctx.stroke();
    }
    ctx.strokeStyle = '#5a3d22';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx + 19, cy + 24); ctx.lineTo(cx + 19, cy - 16); ctx.stroke();
    ctx.fillStyle = '#7dffb0';
    ctx.beginPath(); ctx.arc(cx + 19, cy - 21, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#14532d'; ctx.lineWidth = 2; ctx.stroke();
  },
  imp(ctx, cx, cy, c) {
    ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 8, cy - 4);
      ctx.quadraticCurveTo(cx + side * 30, cy - 22, cx + side * 28, cy - 2);
      ctx.quadraticCurveTo(cx + side * 18, cy + 2, cx + side * 8, cy + 6);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#b3541e'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    body(ctx, cx, cy + 8, 22, 26, c.body, c.trim);
    head(ctx, cx, cy - 10, 8, '#ffd9a0');
    ctx.fillStyle = '#b3541e';
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 16); ctx.lineTo(cx - 12, cy - 26); ctx.lineTo(cx - 2, cy - 18);
    ctx.moveTo(cx + 7, cy - 16); ctx.lineTo(cx + 12, cy - 26); ctx.lineTo(cx + 2, cy - 18);
    ctx.fill();
    ctx.strokeStyle = '#e4572e';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx + 12, cy + 14);
    ctx.quadraticCurveTo(cx + 26, cy + 18, cx + 22, cy + 6);
    ctx.stroke();
    ctx.fillStyle = '#ff7b33';
    ctx.beginPath(); ctx.arc(cx + 22, cy + 4, 4, 0, Math.PI * 2); ctx.fill();
  },
  warlord(ctx, cx, cy, c) {
    ctx.fillStyle = '#8e1f3c';
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 14);
    ctx.quadraticCurveTo(cx - 30, cy + 12, cx - 24, cy + 30);
    ctx.lineTo(cx + 24, cy + 30);
    ctx.quadraticCurveTo(cx + 30, cy + 12, cx + 14, cy - 14);
    ctx.closePath(); ctx.fill();
    body(ctx, cx, cy + 8, 34, 38, c.body, c.trim);
    ctx.fillStyle = '#3a3348';
    ctx.fillRect(cx - 17, cy + 2, 34, 9);
    head(ctx, cx, cy - 15, 10, '#e6d7c9');
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 22);
    ctx.lineTo(cx - 13, cy - 34); ctx.lineTo(cx - 6, cy - 26);
    ctx.lineTo(cx, cy - 38); ctx.lineTo(cx + 6, cy - 26);
    ctx.lineTo(cx + 13, cy - 34); ctx.lineTo(cx + 13, cy - 22);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#ff5470';
    ctx.beginPath(); ctx.arc(cx, cy - 25, 3, 0, Math.PI * 2); ctx.fill();
    sword(ctx, cx + 22, cy + 8, 0.45, 34, '#f2e9ff');
    ctx.fillStyle = '#8e1f3c';
    ctx.beginPath(); ctx.arc(cx - 18, cy + 2, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
  },
};

export function drawUnit(ctx, unit, view, time) {
  if (unit.hp <= 0) return;
  const cx = unit.drawX * TILE + TILE / 2 + unit.lungeX;
  const bob = view.frozen ? 0 : Math.sin(time / 420 + unit.id * 1.7) * 1.6;
  const cy = unit.drawY * TILE + TILE / 2 + bob + unit.lungeY;
  const c = CLASSES[unit.classId];
  const isPlayer = unit.team === TEAM_PLAYER;
  const isActive = view.activeId === unit.id;

  shadow(ctx, cx, unit.drawY * TILE + TILE - 9, unit.boss || unit.classId === 'golem' ? 26 : 20);
  // Team ring: teal heroes, red Cinderborn; gold pulse on the active unit.
  ctx.strokeStyle = isActive ? COLORS.gold : isPlayer ? COLORS.ally : COLORS.foe;
  ctx.lineWidth = isActive ? 4 : 3;
  ctx.beginPath();
  ctx.ellipse(cx, unit.drawY * TILE + TILE - 9, 24, 8.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (isActive) {
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.moveTo(cx - 8, unit.drawY * TILE + 2);
    ctx.lineTo(cx + 8, unit.drawY * TILE + 2);
    ctx.lineTo(cx, unit.drawY * TILE + 13);
    ctx.closePath(); ctx.fill();
  }

  ctx.save();
  if (unit.acted && !isActive) ctx.globalAlpha = 0.62;
  (DRAWERS[unit.classId] || DRAWERS.knight)(ctx, cx, cy, c);
  ctx.restore();

  if (unit.flash > 0) {
    ctx.fillStyle = 'rgba(255, 60, 80,' + (unit.flash * 0.45) + ')';
    ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
  }
  if (unit.shield > 0) {
    ctx.strokeStyle = 'rgba(127, 227, 255, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.arc(cx, cy + 2, 29, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  // Status pips: burning flame, poison drop.
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  if (unit.burn > 0) ctx.fillText('🔥', cx - 22, cy - 24);
  if (unit.poison > 0) ctx.fillText('☠', cx + 22, cy - 24);
  if (unit.boss) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('★ BOSS', cx, unit.drawY * TILE + 12);
  }

  // HP bar with numeric HP — readable even on the shrunk contact sheet.
  const barW = 46;
  const barX = cx - barW / 2;
  const barY = unit.drawY * TILE + TILE - 19;
  ctx.fillStyle = 'rgba(18, 12, 26, 0.85)';
  ctx.beginPath(); ctx.roundRect(barX - 1, barY - 1, barW + 2, 9, 4); ctx.fill();
  const frac = hpFraction(unit);
  ctx.fillStyle = frac > 0.5 ? '#57d977' : frac > 0.28 ? '#ffd166' : '#ff5470';
  if (frac > 0) {
    ctx.beginPath(); ctx.roundRect(barX, barY, barW * frac, 7, 3.5); ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 9.5px system-ui, sans-serif';
  ctx.fillText(unit.hp + '/' + unit.maxHp, cx, barY + 6.5);
}

export function drawUnits(ctx, state, view, time) {
  const sorted = state.units.slice().sort((a, b) => a.drawY - b.drawY);
  for (const unit of sorted) drawUnit(ctx, unit, view, time);
}

export function drawFloatingTexts(ctx, floaters) {
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1100);
    ctx.font = 'bold ' + (f.big ? 30 : 22) + 'px Georgia, serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(20, 12, 26, 0.9)';
    ctx.strokeText(f.text, f.x, f.y - f.age / 22);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - f.age / 22);
  }
  ctx.globalAlpha = 1;
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * p.age / 16, p.y + p.vy * p.age / 16 + p.age * p.age / 9000, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
