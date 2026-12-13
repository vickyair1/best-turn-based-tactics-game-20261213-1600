// The three-map campaign. Each map ends: clear every Cinderborn (or the boss on
// the last map) before round 30. Terrain glyphs are defined in terrain.js.
export const MAPS = [
  {
    id: 'crossing',
    name: 'Map 1 · The Glass Crossing',
    objective: 'Defeat all 7 Cinderborn raiders',
    intro: 'Raiders hold the bridge over the Glass River. Take the hill, use the forest, and cross.',
    rows: [
      '..FF....RR..',
      '.F..HH..RRF.',
      '....HH..RR..',
      '..S...F.RR..',
      '.....F..BB..',
      '.FF.....RR..',
      '.F..T...RRF.',
      '....F...RR..',
      '..FF....RR..',
    ],
    party: [
      ['knight', 1, 4, 'Serra'], ['archer', 0, 3, 'Wren'], ['mage', 0, 5, 'Ignis'],
      ['cleric', 1, 6, 'Lumen'], ['rogue', 2, 4, 'Pip'], ['golem', 1, 2, 'Forge'],
    ],
    foes: [
      ['brute', 10, 3], ['stalker', 11, 5], ['hexer', 10, 1], ['imp', 11, 2],
      ['brute', 10, 6], ['stalker', 11, 7], ['imp', 10, 4],
    ],
  },
  {
    id: 'ruins',
    name: 'Map 2 · Sunken Ruins',
    objective: 'Defeat all 8 Cinderborn in the ruins',
    intro: 'Ember vents split the old city. Ruins give cover; the fort heals whoever holds it.',
    rows: [
      '.SS..LL..SS.',
      '.S.F.LL.F.S.',
      '...F....F...',
      'HH..WWWW..HH',
      'H...WTTW...H',
      '....WTTW....',
      '.F...BB...F.',
      '.FF..BB..FF.',
      '..S......S..',
    ],
    party: [
      ['knight', 4, 7, 'Serra'], ['archer', 3, 8, 'Wren'], ['mage', 7, 8, 'Ignis'],
      ['cleric', 6, 7, 'Lumen'], ['rogue', 5, 8, 'Pip'], ['golem', 8, 7, 'Forge'],
    ],
    foes: [
      ['brute', 5, 2], ['hexer', 2, 1], ['hexer', 9, 1], ['stalker', 1, 4],
      ['stalker', 10, 4], ['imp', 5, 0], ['imp', 6, 0], ['brute', 6, 2],
    ],
  },
  {
    id: 'throne',
    name: 'Map 3 · Throne of Cinders',
    objective: 'Defeat Warlord Vex, Tyrant of the Ashen Vale',
    intro: 'Vex waits on the throne hill ringed by lava vents. His guard will not let you pass quietly.',
    rows: [
      'FF...LL...FF',
      '.F..LHHL..F.',
      '....HHHH....',
      '..S.HHHH.S..',
      '....B..B....',
      '.FF.B..B.FF.',
      '.F..BTTB..F.',
      '....F..F....',
      '..FF....FF..',
    ],
    party: [
      ['knight', 5, 7, 'Serra'], ['archer', 4, 8, 'Wren'], ['mage', 7, 8, 'Ignis'],
      ['cleric', 6, 7, 'Lumen'], ['rogue', 3, 7, 'Pip'], ['golem', 8, 7, 'Forge'],
    ],
    foes: [
      ['warlord', 6, 2], ['brute', 4, 3], ['brute', 8, 3], ['hexer', 3, 1],
      ['hexer', 9, 1], ['stalker', 2, 4], ['stalker', 10, 4], ['imp', 5, 1], ['imp', 7, 1],
    ],
    bossOnly: true,
  },
];

export function mapByIndex(index) {
  return MAPS[Math.max(0, Math.min(MAPS.length - 1, index))];
}
