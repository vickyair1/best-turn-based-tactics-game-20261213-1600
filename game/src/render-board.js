// Board rendering: terrain tiles with height and texture, movement and attack
// overlays that never hide the board, path preview and the keyboard cursor.
import { COLS, ROWS, TILE, COLORS, tileKey } from './config.js';
import { terrainAt } from './terrain.js';

function tileXY(x, y) {
  return [x * TILE, y * TILE];
}

function seededJitter(x, y, salt) {
  const n = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function roundedTile(ctx, x, y, inset, radius) {
  const [px, py] = tileXY(x, y);
  ctx.beginPath();
  ctx.roundRect(px + inset, py + inset, TILE - inset * 2, TILE - inset * 2, radius);
}

function drawPlains(ctx, x, y) {
  const [px, py] = tileXY(x, y);
  ctx.fillStyle = (x + y) % 2 ? '#8fae5d' : '#9cbb67';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.strokeStyle = 'rgba(70, 96, 44, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const gx = px + 10 + seededJitter(x, y, i) * 48;
    const gy = py + 14 + seededJitter(y, x, i + 5) * 42;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 3, gy - 7);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 6, gy - 8);
    ctx.stroke();
  }
}

function drawForest(ctx, x, y) {
  drawPlains(ctx, x, y);
  const [px, py] = tileXY(x, y);
  ctx.fillStyle = 'rgba(28, 74, 44, 0.30)';
  ctx.fillRect(px, py, TILE, TILE);
  const trees = [[20, 24, 15], [46, 18, 12], [34, 44, 17], [14, 50, 11], [54, 48, 12]];
  for (const [tx, ty, r] of trees) {
    ctx.fillStyle = '#5a3d22';
    ctx.fillRect(px + tx - 2, py + ty + r - 4, 4, 8);
    ctx.fillStyle = '#1f5c38';
    ctx.beginPath();
    ctx.moveTo(px + tx, py + ty - r);
    ctx.lineTo(px + tx - r * 0.72, py + ty + r);
    ctx.lineTo(px + tx + r * 0.72, py + ty + r);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2e7d4f';
    ctx.beginPath();
    ctx.moveTo(px + tx, py + ty - r);
    ctx.lineTo(px + tx - r * 0.4, py + ty + r * 0.45);
    ctx.lineTo(px + tx + r * 0.4, py + ty + r * 0.45);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHill(ctx, x, y) {
  const [px, py] = tileXY(x, y);
  ctx.fillStyle = '#b5a06b';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = '#c9b47e';
  ctx.beginPath();
  ctx.ellipse(px + 35, py + 44, 30, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dcc48f';
  ctx.beginPath();
  ctx.ellipse(px + 35, py + 36, 22, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9d8a6';
  ctx.beginPath();
  ctx.ellipse(px + 35, py + 29, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 92, 46, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px + 12, py + 56);
  ctx.quadraticCurveTo(px + 35, py + 46, px + 58, py + 56);
  ctx.stroke();
  ctx.fillStyle = '#8a6d3b';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('▲', px + 35, py + 18);
}

function drawRiver(ctx, x, y, time) {
  const [px, py] = tileXY(x, y);
  const grad = ctx.createLinearGradient(px, py, px + TILE, py + TILE);
  grad.addColorStop(0, '#2b7fb8');
  grad.addColorStop(0.55, '#3fa7d6');
  grad.addColorStop(1, '#256f9e');
  ctx.fillStyle = grad;
  ctx.fillRect(px, py, TILE, TILE);
  ctx.strokeStyle = 'rgba(220, 245, 255, 0.75)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const wy = py + 16 + i * 20;
    const drift = Math.sin(time / 700 + x + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(px + 8 + drift, wy);
    ctx.quadraticCurveTo(px + 24 + drift, wy - 6, px + 40 + drift, wy);
    ctx.quadraticCurveTo(px + 52 + drift, wy + 5, px + 64 + drift, wy - 2);
    ctx.stroke();
  }
}

function drawBridge(ctx, x, y) {
  drawRiver(ctx, x, y, 0);
  const [px, py] = tileXY(x, y);
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(px + 4, py + 12, TILE - 8, TILE - 24);
  ctx.fillStyle = '#a06a3c';
  for (let i = 0; i < 5; i++) ctx.fillRect(px + 8 + i * 12, py + 14, 9, TILE - 28);
  ctx.strokeStyle = '#5f3c1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(px + 4, py + 12); ctx.lineTo(px + TILE - 4, py + 12);
  ctx.moveTo(px + 4, py + TILE - 12); ctx.lineTo(px + TILE - 4, py + TILE - 12);
  ctx.stroke();
}

function drawFort(ctx, x, y) {
  const [px, py] = tileXY(x, y);
  ctx.fillStyle = '#a8a29a';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = '#c4beb2';
  ctx.fillRect(px + 6, py + 10, TILE - 12, TILE - 16);
  ctx.fillStyle = '#8f897e';
  for (let i = 0; i < 4; i++) ctx.fillRect(px + 8 + i * 15, py + 4, 9, 12);
  ctx.strokeStyle = 'rgba(90, 84, 72, 0.6)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(px + 6, py + 10 + i * 13); ctx.lineTo(px + TILE - 6, py + 10 + i * 13); ctx.stroke();
  }
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(px + 35, py + 16); ctx.lineTo(px + 52, py + 22); ctx.lineTo(px + 35, py + 28);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5f3c1e';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(px + 35, py + 14); ctx.lineTo(px + 35, py + 42); ctx.stroke();
}

function drawRuins(ctx, x, y) {
  const [px, py] = tileXY(x, y);
  ctx.fillStyle = '#b8ab8d';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = '#d6c9a8';
  ctx.fillRect(px + 12, py + 14, 9, 40);
  ctx.fillRect(px + 48, py + 22, 9, 32);
  ctx.fillRect(px + 8, py + 8, 17, 8);
  ctx.fillRect(px + 44, py + 16, 17, 8);
  ctx.fillStyle = '#9a8a68';
  ctx.beginPath();
  ctx.ellipse(px + 35, py + 56, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110, 94, 60, 0.7)';
  ctx.strokeRect(px + 28, py + 40, 14, 10);
}

function drawLava(ctx, x, y, time) {
  const [px, py] = tileXY(x, y);
  ctx.fillStyle = '#3a2320';
  ctx.fillRect(px, py, TILE, TILE);
  const pulse = 0.75 + Math.sin(time / 500 + x * 2 + y) * 0.25;
  ctx.fillStyle = 'rgba(255, 92, 28,' + pulse + ')';
  ctx.beginPath();
  ctx.ellipse(px + 35, py + 38, 24, 15, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.ellipse(px + 35, py + 38, 13, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(px + 32, py + 36, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawWall(ctx, x, y) {
  const [px, py] = tileXY(x, y);
  ctx.fillStyle = '#4a4458';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = '#5d5670';
  ctx.fillRect(px + 4, py + 6, TILE - 8, TILE - 14);
  ctx.fillStyle = '#6e6684';
  ctx.beginPath();
  ctx.moveTo(px + 8, py + 58); ctx.lineTo(px + 24, py + 16); ctx.lineTo(px + 40, py + 58);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px + 34, py + 58); ctx.lineTo(px + 50, py + 24); ctx.lineTo(px + 64, py + 58);
  ctx.closePath(); ctx.fill();
}

const PAINTERS = {
  plains: drawPlains, forest: drawForest, hill: drawHill, river: drawRiver,
  bridge: drawBridge, fort: drawFort, ruins: drawRuins, lava: drawLava, wall: drawWall,
};

export function drawTerrain(ctx, state, time) {
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const t = terrainAt(state.map, x, y);
      (PAINTERS[t.id] || drawPlains)(ctx, x, y, time);
      ctx.strokeStyle = 'rgba(38, 30, 18, 0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x * TILE + 0.5, y * TILE + 0.5, TILE - 1, TILE - 1);
    }
  }
}

export function drawOverlays(ctx, state, view, time) {
  const pulse = view.frozen ? 0.85 : 0.72 + Math.sin(time / 280) * 0.28;
  if (view.moveTiles) {
    for (const tile of view.moveTiles) {
      ctx.fillStyle = COLORS.move;
      roundedTile(ctx, tile.x, tile.y, 3, 9);
      ctx.fill();
      ctx.strokeStyle = COLORS.moveEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      if (tile.cost > 0) {
        ctx.fillStyle = '#eaf9ff';
        ctx.beginPath();
        ctx.arc(tile.x * TILE + 58, tile.y * TILE + 13, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#14506e';
        ctx.font = 'bold 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(tile.cost), tile.x * TILE + 58, tile.y * TILE + 16.5);
      }
    }
  }
  const paintDanger = (tiles, fill, edge) => {
    if (!tiles) return;
    for (const tile of tiles) {
      ctx.fillStyle = fill;
      roundedTile(ctx, tile.x, tile.y, 3, 9);
      ctx.fill();
      ctx.strokeStyle = edge;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };
  paintDanger(view.attackTiles, COLORS.attack, COLORS.attackEdge);
  paintDanger(view.abilityTiles, 'rgba(255, 150, 20, 0.55)', '#ffd166');
  paintDanger(view.healTiles, COLORS.heal, '#7dffb0');

  if (view.path && view.path.length > 1) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.setLineDash([1, 10]);
    ctx.beginPath();
    view.path.forEach((p, i) => {
      const cx = p.x * TILE + TILE / 2;
      const cy = p.y * TILE + TILE / 2;
      if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    const end = view.path[view.path.length - 1];
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(end.x * TILE + 35, end.y * TILE + 35, 13 + pulse * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  const ring = (tile, color, width) => {
    if (!tile) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    roundedTile(ctx, tile.x, tile.y, 2, 10);
    ctx.stroke();
  };
  ring(view.hover, 'rgba(255,255,255,0.9)', 3);
  ring(view.cursor, COLORS.gold, 3);
  if (view.selected) {
    ctx.strokeStyle = 'rgba(255, 209, 102,' + pulse + ')';
    ctx.lineWidth = 4;
    roundedTile(ctx, view.selected.x, view.selected.y, 1, 11);
    ctx.stroke();
  }
  if (view.target) {
    const [px, py] = tileXY(view.target.x, view.target.y);
    ctx.strokeStyle = '#ff3355';
    ctx.lineWidth = 4;
    const c = 16;
    for (const [cx, cy, sx, sy] of [[px + 4, py + 4, 1, 1], [px + TILE - 4, py + 4, -1, 1], [px + 4, py + TILE - 4, 1, -1], [px + TILE - 4, py + TILE - 4, -1, -1]]) {
      ctx.beginPath();
      ctx.moveTo(cx + sx * c, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * c);
      ctx.stroke();
    }
  }
}

export function tileFromPixel(px, py) {
  const x = Math.floor(px / TILE);
  const y = Math.floor(py / TILE);
  return x >= 0 && x < COLS && y >= 0 && y < ROWS ? { x, y, key: tileKey(x, y) } : null;
}
