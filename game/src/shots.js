// shots.js — staged screenshot states. One job: build a fixed, deterministic
// game state for each ?shot= value, so the four screenshots always show the
// same four systems at their most readable. No live play, no randomness here
// beyond the seeded rack draw (which the staged states then override).
import { newCampaign, newDuel, mulberry32 } from './state.js';
import { RELICS } from './config.js';

function relicById(id) {
  return RELICS.find((r) => r.id === id);
}

// The play shot: mid-duel vs MIRA, the big SURGE EMBER moment.
// Rack spells QUARTZ (Q = EMBER), surge chain already at x2, ember row lit,
// MIRA telegraphs that she counters WATER (so EMBER is the right call).
function stagePlay(game) {
  game.campaign = newCampaign();
  game.campaign.rivalIndex = 1;
  game.campaign.relics = [relicById('tide-charm')];
  game.campaign.stats.wordsCast = 9;
  game.campaign.stats.turns = 9;
  game.duel = newDuel(game.campaign, 1, game.rng);
  const d = game.duel;
  d.playerHp = 31;
  d.rivalHp = 24;
  d.rack = ['Q', 'U', 'A', 'R', 'T', 'Z', 'E'];
  d.selected = [0, 1, 2, 3, 4, 5];
  d.wildLetters = [];
  d.currentWord = 'QUARTZ';
  d.surge = { element: 'EMBER', count: 1 };
  d.emberRow = ['Q', 'A'];
  d.mastery = { WATER: 2, STONE: 4, EMBER: 3 };
  d.burnOnRival = { turns: 1, dmg: 2 };
  d.wildsLeft = 1;
  d.turn = 4;
  d.lastRivalCast = { word: 'OCEAN', element: 'WATER', value: 6, heal: true };
  d.log = [
    'MIRA steps in — WATER is COUNTERED here.',
    'You cast FLAME — EMBER deals 7. SURGE x1.',
    'MIRA casts OCEAN — WATER heals 6.',
    'BURN ticks 2 on MIRA.',
  ];
  game.screen = 'play';
}

function stageDraft(game) {
  game.campaign = newCampaign();
  game.campaign.rivalIndex = 1;
  game.campaign.relics = [relicById('tide-charm')];
  game.beatenName = 'MIRA';
  game.draft = [relicById('ember-heart'), relicById('surge-charm'), relicById('wild-seed')];
  game.screen = 'draft';
}

function stageEnd(game) {
  game.campaign = newCampaign();
  game.campaign.rivalIndex = 3;
  game.campaign.relics = [relicById('ember-heart'), relicById('surge-charm')];
  game.endStats = {
    turns: 17, wordsCast: 24, bestWord: 'QUARTZ', bestValue: 21,
    damageDealt: 128, healed: 41, surges: 6, burns: 5, wildsUsed: 2,
    relics: 2, grade: 'S', duelsWon: 3,
  };
  game.screen = 'end';
}

export function stageShot(game, shot) {
  game.rng = mulberry32(1);
  if (shot === 'play') stagePlay(game);
  else if (shot === 'draft') stageDraft(game);
  else if (shot === 'end') stageEnd(game);
  else {
    game.campaign = newCampaign();
    game.screen = 'title';
  }
}
