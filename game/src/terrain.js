// Terrain table: movement cost, cover and the tactical bonus each tile grants.
// Map rows use one glyph per tile; see campaign.js for the three maps.
export const TERRAIN = {
  '.': { id: 'plains', name: 'Ember Plains', cost: 1, evade: 0, defense: 0, glyph: '' },
  F: { id: 'forest', name: 'Ashwood Forest', cost: 2, evade: 20, defense: 1, glyph: 'trees' },
  H: { id: 'hill', name: 'Cinder Hill', cost: 2, evade: 10, defense: 1, glyph: 'hill', highGround: true },
  R: { id: 'river', name: 'Glass River', cost: 99, evade: 0, defense: 0, glyph: 'river', blocked: true },
  B: { id: 'bridge', name: 'Old Bridge', cost: 1, evade: 0, defense: 0, glyph: 'bridge' },
  T: { id: 'fort', name: 'Watch Fort', cost: 1, evade: 15, defense: 2, glyph: 'fort', heals: 3 },
  S: { id: 'ruins', name: 'Sunken Ruins', cost: 1, evade: 10, defense: 1, glyph: 'ruins' },
  L: { id: 'lava', name: 'Ember Vent', cost: 99, evade: 0, defense: 0, glyph: 'lava', blocked: true },
  W: { id: 'wall', name: 'Basalt Wall', cost: 99, evade: 0, defense: 0, glyph: 'wall', blocked: true },
};

export function terrainAt(map, x, y) {
  const row = map.rows[y];
  if (!row || x < 0 || x >= row.length) return TERRAIN.W;
  return TERRAIN[row[x]] || TERRAIN['.'];
}

export function isBlocked(map, x, y) {
  return Boolean(terrainAt(map, x, y).blocked);
}

export function moveCost(map, x, y) {
  return terrainAt(map, x, y).cost;
}

// Ranged units standing on a hill reach one tile farther and aim better.
export function rangeBonusOn(map, unit) {
  const t = terrainAt(map, unit.x, unit.y);
  return t.highGround && unit.rangeMax > 1 ? 1 : 0;
}

export function describeTerrain(map, x, y) {
  const t = terrainAt(map, x, y);
  const parts = [t.name];
  if (t.blocked) parts.push('impassable');
  else parts.push('move cost ' + t.cost);
  if (t.evade) parts.push('+' + t.evade + ' evade');
  if (t.defense) parts.push('+' + t.defense + ' defense');
  if (t.highGround) parts.push('ranged +1 range');
  if (t.heals) parts.push('heals ' + t.heals + ' HP each round');
  return parts.join(' · ');
}
