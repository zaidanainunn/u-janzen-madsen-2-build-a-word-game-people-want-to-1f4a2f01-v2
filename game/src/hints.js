// hints.js — the hint bar: the best words your rack can spell, with their numbers.
// One job: search the lexicon for formable words and rank them by cast value.
import { castValue, formable } from './state.js';

// Score a word the way the duel scores it, then prefer longer words on ties.
function scoreWord(word, duel, campaign) {
  const v = castValue(word, duel, campaign);
  return { word, ...v, score: v.value * 10 + word.length };
}

// Top `n` words formable from the rack (wild runes included), best first.
// The lexicon is a Set; we iterate its insertion order, which is alphabetical
// within each length group, so ties resolve deterministically.
export function topWords(rack, wilds, lexicon, duel, campaign, n) {
  const rackLetters = rack.join('');
  const byLen = {};
  const best = [];
  for (const w of lexicon) {
    if (w.length < 3 || w.length > rack.length + wilds) continue;
    // Cheap pre-filter: every letter of the word must be in the rack or wild.
    const counts = {};
    for (const ch of rackLetters) counts[ch] = (counts[ch] || 0) + 1;
    let wildLeft = wilds;
    let ok = true;
    for (const ch of w) {
      if (counts[ch] > 0) counts[ch]--;
      else if (wildLeft > 0) wildLeft--;
      else { ok = false; break; }
    }
    if (!ok) continue;
    if (!formable(w, rack, wilds)) continue;
    const s = scoreWord(w, duel, campaign);
    const slot = byLen[w.length] || (byLen[w.length] = []);
    slot.push(s);
  }
  // Keep the best few of each length, then merge and sort.
  for (const len of Object.keys(byLen)) {
    byLen[len].sort((a, b) => b.score - a.score || (a.word < b.word ? -1 : 1));
    best.push(...byLen[len].slice(0, 3));
  }
  best.sort((a, b) => b.score - a.score || (a.word < b.word ? -1 : 1));
  return best.slice(0, n);
}
