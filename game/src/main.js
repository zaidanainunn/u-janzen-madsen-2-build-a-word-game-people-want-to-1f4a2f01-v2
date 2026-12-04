// main.js — boot and the render loop. One job: own the game object, wire the
// callbacks, compute the live preview + hints, and draw every frame.
import { WORDS, isWord } from './words.js';
import { newCampaign, newDuel, castWord, rivalCast, draftRelics, takeRelic, endStats, castValue, formable } from './state.js';
import { topWords } from './hints.js';
import { drawScreen, ctx2d } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = ctx2d(canvas);

const game = {
  screen: 'title',
  campaign: newCampaign(),
  duel: null,
  draft: null,
  beatenName: '',
  endStats: null,
  hints: [],
  preview: null,
  rng: Math.random,
  message: '',
};

function startDuel() {
  game.duel = newDuel(game.campaign, game.campaign.rivalIndex, game.rng);
  game.hints = [];
  game.preview = null;
  game.screen = 'play';
}

game.onStart = () => {
  game.campaign = newCampaign();
  startDuel();
};

game.onCast = (word) => {
  const duel = game.duel;
  const res = castWord(game, word, WORDS);
  if (!res.ok) {
    duel.log.push(res.why);
    if (duel.log.length > 6) duel.log.shift();
    // A rejected word must not stay selected: the runes it holds would block
    // every next letter (already-selected indices are skipped, so typing
    // falls through to the wild path or is ignored) and the player would be
    // stuck until they discover Backspace or Escape. Clear it; the reason
    // is in the event log.
    duel.selected = [];
    duel.wildLetters = [];
    duel.currentWord = '';
    game.preview = null;
    return;
  }
  game.hints = [];
  game.preview = null;
  if (duel.rivalHp <= 0) {
    game.campaign.rivalIndex++;
    if (game.campaign.rivalIndex >= 3) {
      game.endStats = endStats(game);
      game.screen = 'end';
    } else {
      game.beatenName = duel.rival.name;
      game.draft = draftRelics(game);
      game.screen = 'draft';
    }
    return;
  }
  const rc = rivalCast(game, WORDS, [...WORDS]);
  if (rc.won) {
    game.campaign.rivalIndex++;
    if (game.campaign.rivalIndex >= 3) {
      game.endStats = endStats(game);
      game.screen = 'end';
    } else {
      game.beatenName = duel.rival.name;
      game.draft = draftRelics(game);
      game.screen = 'draft';
    }
    return;
  }
  if (rc.lost) {
    game.endStats = { ...endStats(game), grade: '—', duelsWon: game.campaign.rivalIndex };
    game.screen = 'end';
  }
};

game.onHint = () => {
  const duel = game.duel;
  if (!duel) return;
  const n = game.campaign.relics.some((r) => r.id === 'sharp-eye') ? 5 : 3;
  game.hints = topWords(duel.rack, duel.wildsLeft, WORDS, duel, game.campaign, n);
};

game.onDraft = (i) => {
  if (!game.draft || !game.draft[i]) return;
  takeRelic(game, game.draft[i]);
  game.draft = null;
  startDuel();
};

game.onAgain = () => {
  game.campaign = newCampaign();
  game.duel = null;
  game.endStats = null;
  game.screen = 'title';
};

attachInput(canvas, game);

// Staged screenshots: ?shot=title|play|draft|end (seed fixed for determinism).
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(game, shot);

function frame() {
  // Live preview + hints for the play screen.
  if (game.screen === 'play' && game.duel) {
    const duel = game.duel;
    const w = duel.currentWord;
    if (w.length >= 3 && isWord(w) && formable(w, duel.rack, duel.wildsLeft)) {
      game.preview = castValue(w, duel, game.campaign);
    } else {
      game.preview = null;
    }
    if (!game.hints.length) {
      game.hints = topWords(duel.rack, duel.wildsLeft, WORDS, duel, game.campaign, 3);
    }
  }
  drawScreen(ctx, game);
  requestAnimationFrame(frame);
}
frame();

// Exposed for debugging and automated play tests (read-only handle).
window.__game = game;
