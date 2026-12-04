// state.js — the duel: state, casting, rival AI, surge, counter, burn, relics, mastery.
// One job: the rules. It knows nothing about pixels or the mouse.
import {
  RIVALS, PLAYER_MAX_HP, RACK_SIZE, RACK_WEIGHTS, RELICS,
  elementOf, lengthBonus, masteryLevel, gradeFor,
} from './config.js';

// Seeded RNG (mulberry32) so staged screenshots are deterministic.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted(rng, table) {
  let total = 0;
  for (const [, w] of table) total += w;
  let r = rng() * total;
  for (const [letter, w] of table) { r -= w; if (r <= 0) return letter; }
  return table[0][0];
}

export function drawRack(rng, size) {
  const rack = [];
  for (let i = 0; i < size; i++) rack.push(pickWeighted(rng, RACK_WEIGHTS));
  // A rack with no vowel is a dead rack: force one vowel in.
  if (!rack.some((l) => 'AEIOU'.includes(l))) rack[0] = 'AEIOU'[Math.floor(rng() * 5)];
  return rack;
}

// Can `word` be spelled from `rack` letters, spending at most `wilds` wild runes?
// Returns the rack indices used, or null.
export function formable(word, rack, wilds) {
  const pool = rack.map((l, i) => ({ l, i }));
  const used = [];
  let wildLeft = wilds;
  for (const ch of word) {
    const at = pool.findIndex((p) => p.l === ch);
    if (at >= 0) { used.push(pool[at].i); pool.splice(at, 1); continue; }
    if (wildLeft > 0) { wildLeft--; used.push(-1); continue; }
    return null;
  }
  return used;
}

export function newCampaign() {
  return {
    rivalIndex: 0,
    relics: [],
    stats: {
      turns: 0, wordsCast: 0, bestWord: '', bestValue: 0,
      damageDealt: 0, healed: 0, surges: 0, wildsUsed: 0, burns: 0,
    },
  };
}

export function newDuel(campaign, rivalIndex, rng) {
  const rival = RIVALS[rivalIndex];
  const rackSize = campaign.relics.some((r) => r.id === 'quick-draw') ? 8 : RACK_SIZE;
  const wilds = 1 + (campaign.relics.some((r) => r.id === 'wild-seed') ? 1 : 0);
  return {
    rival: { ...rival },
    playerHp: PLAYER_MAX_HP + (campaign.relics.some((r) => r.id === 'thick-skin') ? 6 : 0),
    playerMaxHp: PLAYER_MAX_HP + (campaign.relics.some((r) => r.id === 'thick-skin') ? 6 : 0),
    rivalHp: rival.hp,
    rack: drawRack(rng, rackSize),
    wildsLeft: wilds,
    surge: { element: null, count: 0 },
    emberRow: [],
    burnOnRival: { turns: 0, dmg: 0 },
    burnOnPlayer: { turns: 0, dmg: 0 },
    mastery: { WATER: 0, STONE: 0, EMBER: 0 },
    log: [`${rival.name} steps in — ${rival.counters} is COUNTERED here.`],
    currentWord: '',
    selected: [],
    wildLetters: [],
    lastCast: null,
    lastRivalCast: null,
    turn: 1,
    secondWindUsed: false,
  };
}

// Value of casting `word` in this duel (before the counter is applied).
// Returns { element, base, surgeMult, countered, value, burn, heal }.
export function castValue(word, duel, campaign) {
  const element = elementOf(word[0]);
  const base = word.length + lengthBonus(word.length);
  const surgeMult = duel.surge.element === element
    ? (campaign.relics.some((r) => r.id === 'surge-charm') ? duel.surge.count + 2 : duel.surge.count + 1)
    : 1;
  const countered = duel.rival.counters === element;
  let value = base * surgeMult;
  // Relic bonuses.
  if (element === 'EMBER' && campaign.relics.some((r) => r.id === 'ember-heart')) value += 2;
  if (element === 'WATER' && campaign.relics.some((r) => r.id === 'tide-charm')) value += 2;
  if (element === 'STONE' && campaign.relics.some((r) => r.id === 'stone-fist')) value += 2;
  if (word.length === 7 && campaign.relics.some((r) => r.id === 'long-word')) value += 4;
  // Mastery: +1 per mastery level of that element.
  value += masteryLevel(duel.mastery[element]);
  // Ember row: +1 (or +2 with EMBER ROW+) per burning letter reused.
  let emberBonus = 0;
  for (const ch of word) if (duel.emberRow.includes(ch)) emberBonus += 1;
  if (emberBonus > 0 && campaign.relics.some((r) => r.id === 'ember-row')) emberBonus *= 2;
  value += emberBonus;
  if (countered) value = Math.max(1, Math.floor(value / 2));
  const burnTurns = element === 'EMBER'
    ? (campaign.relics.some((r) => r.id === 'burn-oil') ? 3 : 2) : 0;
  return {
    element, base, surgeMult, countered, value,
    burn: burnTurns > 0 ? { turns: burnTurns, dmg: 2 } : null,
    heal: element === 'WATER',
    emberBonus,
  };
}

// Resolve the player's cast. Returns a result object for the log/render.
export function castWord(state, word, lexicon) {
  const duel = state.duel;
  const campaign = state.campaign;
  if (word.length < 3) return { ok: false, why: 'TOO SHORT — words need 3+ letters.' };
  if (!lexicon.has(word)) return { ok: false, why: `"${word}" IS NOT IN THE LEXICON.` };
  const used = formable(word, duel.rack, duel.wildsLeft);
  if (!used) return { ok: false, why: 'NOT IN YOUR RACK — use the runes you hold.' };
  const wildUsed = used.filter((i) => i === -1).length;
  const v = castValue(word, duel, campaign);
  // Apply.
  if (v.heal) {
    duel.playerHp = Math.min(duel.playerMaxHp, duel.playerHp + v.value);
    campaign.stats.healed += v.value;
  } else {
    duel.rivalHp -= v.value;
    campaign.stats.damageDealt += v.value;
  }
  if (v.burn) { duel.burnOnRival = { ...v.burn }; campaign.stats.burns++; }
  // Ember row: letters of an EMBER cast keep burning.
  if (v.element === 'EMBER') {
    for (const ch of word) if (!duel.emberRow.includes(ch)) duel.emberRow.push(ch);
  }
  // Surge: same element twice in a row builds the chain.
  if (duel.surge.element === v.element) duel.surge.count++;
  else duel.surge = { element: v.element, count: 1 };
  if (duel.surge.count >= 2) campaign.stats.surges++;
  duel.mastery[v.element]++;
  if (wildUsed > 0) { duel.wildsLeft -= wildUsed; campaign.stats.wildsUsed += wildUsed; }
  // Re-draw exactly the runes spent from the rack. (used also carries -1
  // sentinels for wild letters, which are not rack letters — counting them
  // would grow the rack by one per wild spent.)
  const rng = state.rng;
  const kept = duel.rack.filter((_, i) => !used.includes(i));
  const fresh = drawRack(rng, duel.rack.length - kept.length);
  duel.rack = [...kept, ...fresh];
  // Stats.
  campaign.stats.wordsCast++;
  campaign.stats.turns++;
  if (v.value > campaign.stats.bestValue) { campaign.stats.bestValue = v.value; campaign.stats.bestWord = word; }
  duel.lastCast = { word, ...v, wildUsed };
  duel.currentWord = '';
  duel.selected = [];
  duel.wildLetters = [];
  duel.log.push(`${word} — ${v.element} ${v.heal ? 'heals ' + v.value : 'deals ' + v.value}${v.countered ? ' (COUNTERED!)' : ''}${duel.surge.count >= 2 ? ' SURGE x' + (duel.surge.count) : ''}`);
  if (duel.log.length > 6) duel.log.shift();
  return { ok: true, ...v };
}

// The rival casts a word from its own hidden rack. Symmetric rules, no surge.
export function rivalCast(state, lexicon, allWords) {
  const duel = state.duel;
  const rng = state.rng;
  const rival = duel.rival;
  // Burn ticks first.
  if (duel.burnOnRival.turns > 0) {
    duel.rivalHp -= duel.burnOnRival.dmg;
    duel.burnOnRival.turns--;
    duel.log.push(`BURN ticks ${duel.burnOnRival.dmg} on ${rival.name}.`);
  }
  if (duel.rivalHp <= 0) return { won: true };
  // Rival rack: fresh draw each turn (hidden), picks a word it can spell.
  const rack = drawRack(rng, RACK_SIZE);
  const cands = [];
  for (const w of allWords) {
    if (w.length < rival.minWord || w.length > rival.maxWord) continue;
    if (formable(w, rack, 0)) cands.push(w);
  }
  const word = cands.length ? cands[Math.floor(rng() * Math.min(cands.length, 40))] : null;
  if (!word) { duel.log.push(`${rival.name} finds no word and passes.`); return { won: false }; }
  const element = elementOf(word[0]);
  let value = word.length + lengthBonus(word.length);
  if (element === 'WATER') {
    duel.rivalHp = Math.min(rival.maxHp, duel.rivalHp + value);
    duel.lastRivalCast = { word, element, value, heal: true };
    duel.log.push(`${rival.name} casts ${word} — WATER heals ${value}.`);
  } else {
    value += Math.floor(rng() * (rival.dmgMax - rival.dmgMin + 1)) + rival.dmgMin - 3;
    value = Math.max(1, value);
    duel.playerHp -= value;
    duel.lastRivalCast = { word, element, value, heal: false };
    duel.log.push(`${rival.name} casts ${word} — ${element} hits you ${value}.`);
  }
  if (duel.burnOnPlayer.turns > 0) {
    duel.playerHp -= duel.burnOnPlayer.dmg;
    duel.burnOnPlayer.turns--;
    duel.log.push(`BURN ticks ${duel.burnOnPlayer.dmg} on you.`);
  }
  if (duel.log.length > 6) duel.log.splice(0, duel.log.length - 6);
  duel.turn++;
  // Second wind: survive lethal once per duel.
  if (duel.playerHp <= 0 && !duel.secondWindUsed && state.campaign.relics.some((r) => r.id === 'second-wind')) {
    duel.playerHp = 1;
    duel.secondWindUsed = true;
    duel.log.push('SECOND WIND — you survive at 1 HP!');
  }
  return { won: false, lost: duel.playerHp <= 0 };
}

export function draftRelics(state) {
  const owned = new Set(state.campaign.relics.map((r) => r.id));
  const pool = RELICS.filter((r) => !owned.has(r.id));
  const rng = state.rng;
  const picks = [];
  while (picks.length < 3 && pool.length > 0) {
    picks.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  }
  return picks;
}

export function takeRelic(state, relic) {
  state.campaign.relics.push(relic);
  if (relic.id === 'thick-skin') {
    state.duel.playerMaxHp += 6;
    state.duel.playerHp = Math.min(state.duel.playerMaxHp, state.duel.playerHp + 6);
  }
}

export function endStats(state) {
  const s = state.campaign.stats;
  return {
    ...s,
    relics: state.campaign.relics.length,
    grade: gradeFor(s.turns),
    duelsWon: state.campaign.rivalIndex,
  };
}
