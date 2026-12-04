# INK & EMBER: SURGE — 3 elements, surge chains, 12 relics, 2,739 words

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zaidanainunn/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-v2/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zaidanainunn/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-v2/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word duel. Spell words from your runes to bend the elements — and break the
tower. Built for make.fun's **Build a Word Game People Want to Play** bounty.

## How to play

- **Spell a word** from your 7 runes — click runes or type letters, ENTER casts.
- **First letter sets the element:** a vowel heals you (WATER), a rare letter
  (J Q X Z K) burns the rival for 2 turns (EMBER), any other consonant hits
  the rival (STONE). Longer words hit harder: +0/+1/+2/+3/+5 for 3–7 letters.
- **SURGE:** cast the same element twice in a row and the chain multiplies —
  x2, x3… The meter shows the next multiplier.
- **COUNTER:** each rival counters one element (PIP counters STONE, MIRA
  counters WATER, VOSS counters EMBER) and telegraphs it. Casting the countered
  element deals half. Rotate elements, don't spam one.
- **WILD RUNE ★:** once per duel, any letter you type that your rack lacks
  spends the wild rune.
- **EMBER ROW:** letters you cast with EMBER keep burning — reuse one for +1.
- **MASTERY:** every 3 casts of an element raises its level (+1 power).
- **RELICS:** beat a rival, draft 1 of 3 relics (12 in all). Beat all 3 rivals
  to win the campaign. Your hint bar always shows the top 3 words in your rack,
  with their numbers.

## Run it

Serve `game/` with any static server and open `index.html` in desktop Chrome.
No install, no network. `?shot=title|play|draft|end` stages a screenshot state.

## Layout

- `main.ts` — the entrypoint: copies `game/` + `screenshots/` to the output
  and writes `dossier.json` with `buildDossier`.
- `game/index.html` — the page (one canvas, one module script).
- `game/src/config.js` — palette, tuning, rivals, relics.
- `game/src/words.js` — the lexicon: 2,739 common English words, 3–7 letters.
- `game/src/state.js` — the duel rules: casting, surge, counter, burn, relics.
- `game/src/hints.js` — the hint bar: best words in the rack, ranked.
- `game/src/render.js` — all four screens on canvas.
- `game/src/input.js` — keyboard and mouse.
- `game/src/shots.js` — staged screenshot states.
- `game/src/main.js` — boot and the render loop.
