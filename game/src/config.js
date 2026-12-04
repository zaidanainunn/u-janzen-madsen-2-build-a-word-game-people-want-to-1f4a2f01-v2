// config.js — every number and name the duel runs on. One job: constants.
// Palette: ink navy/indigo + parchment. Ember orange ONLY for fire/damage.
// Water blue ONLY for vowels/healing. Gold ONLY for relics/grades.
export const PALETTE = {
  ink: '#141428', ink2: '#1e1e3a', inkSoft: '#2a2a4d',
  parchment: '#f2e8cf', parchmentDark: '#e3d5ae', parchmentLine: '#c9b98a',
  ember: '#e8590c', emberDeep: '#c2410c', emberGlow: '#ff8c42',
  water: '#2b7fb8', waterDeep: '#1d5f8a', waterGlow: '#7ec8e3',
  stone: '#8a8f98', stoneDeep: '#5c6068',
  gold: '#b8860b', goldBright: '#e0a92e',
  good: '#2e7d32', bad: '#b3261e', text: '#141428', muted: '#5a5470',
};

export const W = 1280, H = 720;

// Letters by element. Vowels heal (WATER), rare letters burn (EMBER),
// other consonants hit (STONE). The word's element is its FIRST letter.
export const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
export const RARE = new Set(['J', 'Q', 'X', 'Z', 'K']);
export function elementOf(letter) {
  if (VOWELS.has(letter)) return 'WATER';
  if (RARE.has(letter)) return 'EMBER';
  return 'STONE';
}
export const ELEMENT_COLOR = { WATER: PALETTE.water, EMBER: PALETTE.ember, STONE: PALETTE.stoneDeep };
export const ELEMENT_VERB = {
  WATER: 'HEALS YOU',
  EMBER: 'BURNS THE RIVAL',
  STONE: 'HITS THE RIVAL',
};

// Word-length bonus, added to the word's base (its length).
export const LENGTH_BONUS = { 3: 0, 4: 1, 5: 2, 6: 3, 7: 5 };
export function lengthBonus(n) {
  if (n <= 3) return 0;
  if (n === 4) return 1;
  if (n === 5) return 2;
  if (n === 6) return 3;
  return 5;
}

// The campaign: three rivals in order. Each counters ONE element —
// casting it against them deals half (rounded down) and flashes COUNTERED.
export const RIVALS = [
  {
    id: 'pip', name: 'PIP', title: 'Hooded Apprentice', hp: 30, maxHp: 30,
    counters: 'STONE', minWord: 3, maxWord: 4, dmgMin: 3, dmgMax: 5,
    blurb: 'Counts every stone you throw. Cast WATER or EMBER here.',
    portrait: 'hood',
  },
  {
    id: 'mira', name: 'MIRA', title: 'Masked Adept', hp: 38, maxHp: 38,
    counters: 'WATER', minWord: 3, maxWord: 5, dmgMin: 4, dmgMax: 7,
    blurb: 'Drowns your healing. Cast STONE or EMBER here.',
    portrait: 'mask',
  },
  {
    id: 'voss', name: 'VOSS', title: 'Horned Archmage', hp: 46, maxHp: 46,
    counters: 'EMBER', minWord: 4, maxWord: 6, dmgMin: 5, dmgMax: 9,
    blurb: 'Eats fire for breakfast. Cast STONE or WATER here.',
    portrait: 'horns',
  },
];

export const PLAYER_MAX_HP = 40;
export const RACK_SIZE = 7;

// Rack letter weights (common letters show up more; rare letters are the spice).
export const RACK_WEIGHTS = [
  ['E', 12], ['A', 9], ['I', 9], ['O', 8], ['N', 8], ['R', 8], ['T', 8],
  ['L', 7], ['S', 7], ['U', 6], ['D', 6], ['G', 5], ['B', 4], ['C', 4],
  ['M', 4], ['P', 4], ['F', 3], ['H', 3], ['V', 2], ['W', 2], ['Y', 2],
  ['K', 2], ['J', 1], ['X', 1], ['Q', 1], ['Z', 1],
];

// Twelve relics, drafted 1-of-3 after each duel won.
export const RELICS = [
  { id: 'ember-heart', name: 'EMBER HEART', text: 'EMBER damage +2', element: 'EMBER' },
  { id: 'tide-charm', name: 'TIDE CHARM', text: 'WATER heals +2', element: 'WATER' },
  { id: 'stone-fist', name: 'STONE FIST', text: 'STONE damage +2', element: 'STONE' },
  { id: 'wild-seed', name: 'WILD SEED', text: '+1 WILD RUNE each duel', element: null },
  { id: 'long-word', name: 'LONG WORD', text: '7-letter words +4', element: null },
  { id: 'surge-charm', name: 'SURGE CHARM', text: 'SURGE starts at x2', element: null },
  { id: 'burn-oil', name: 'BURN OIL', text: 'Burn lasts 3 turns, not 2', element: 'EMBER' },
  { id: 'thick-skin', name: 'THICK SKIN', text: '+6 max HP, heal 6 now', element: null },
  { id: 'sharp-eye', name: 'SHARP EYE', text: 'Hint shows the top 5 words', element: null },
  { id: 'ember-row', name: 'EMBER ROW+', text: 'Burning letters give +2 each', element: 'EMBER' },
  { id: 'second-wind', name: 'SECOND WIND', text: 'Once per duel, survive lethal at 1 HP', element: null },
  { id: 'quick-draw', name: 'QUICK DRAW', text: 'Rack holds 8 runes', element: null },
];

export const MASTERY_LEVELS = [0, 3, 7, 12]; // casts of an element to reach Lv 0..3
export function masteryLevel(casts) {
  let lv = 0;
  for (let i = 0; i < MASTERY_LEVELS.length; i++) if (casts >= MASTERY_LEVELS[i]) lv = i;
  return lv;
}

// Grade from turns taken to clear the campaign.
export function gradeFor(turns) {
  if (turns <= 18) return 'S';
  if (turns <= 24) return 'A';
  if (turns <= 32) return 'B';
  return 'C';
}
