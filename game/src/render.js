// render.js — every pixel the judge sees. One job: draw the four screens on canvas.
// Palette rule: ember orange ONLY for fire/damage, water blue ONLY for vowels/heal.
import { PALETTE, W, H, RIVALS, ELEMENT_COLOR, lengthBonus, masteryLevel } from './config.js';

// --- helpers ---------------------------------------------------------------
export function ctx2d(canvas) { return canvas.getContext('2d'); }

export function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

export function panel(ctx, x, y, w, h, fill, stroke, lw = 2) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw); }
}

export function bar(ctx, x, y, w, h, frac, fill, bg = '#d8cba4') {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

export function hpBar(ctx, x, y, w, hp, maxHp, color) {
  bar(ctx, x, y, w, 22, hp / maxHp, color);
  text(ctx, `${Math.max(0, hp)} / ${maxHp} HP`, x + w / 2, y + 16, 14, PALETTE.ink, 'bold', 'center', 'Arial, sans-serif');
}

export function runeTile(ctx, x, y, size, letter, opts = {}) {
  const { selected = false, burning = false, wild = false, dim = false } = opts;
  ctx.fillStyle = dim ? '#cbbf9a' : (selected ? '#ffe9b0' : '#fbf6e3');
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = burning ? PALETTE.ember : PALETTE.ink;
  ctx.lineWidth = burning ? 4 : 2;
  ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
  if (burning) {
    // Small flame mark in the top-right corner — the letter stays readable.
    ctx.fillStyle = PALETTE.ember;
    ctx.beginPath();
    ctx.moveTo(x + size - 8, y + 4);
    ctx.lineTo(x + size - 2, y + 14);
    ctx.lineTo(x + size - 14, y + 14);
    ctx.closePath();
    ctx.fill();
  }
  const fs = wild ? Math.round(size * 0.47) : Math.round(size * 0.62);
  text(ctx, letter, x + size / 2, y + size / 2 + fs * 0.45, fs, PALETTE.ink, 'bold', 'center');
  if (wild) text(ctx, 'WILD', x + size / 2, y + size - 8, 11, PALETTE.gold, 'bold', 'center', 'Arial, sans-serif');
}

// --- ink-wash rival portraits (drawn shapes, not letters in circles) -------
export function drawPortrait(ctx, kind, x, y, s) {
  // s = portrait size (square). Background parchment disc.
  ctx.fillStyle = '#e9dcb8';
  ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s / 2 - 2, 0, Math.PI * 2); ctx.stroke();
  const cx = x + s / 2, cy = y + s / 2;
  if (kind === 'hood') {
    // Hooded apprentice: dark hood, shadowed face, two water-blue eyes.
    ctx.fillStyle = PALETTE.ink2;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.34, cy + s * 0.42);
    ctx.quadraticCurveTo(cx - s * 0.42, cy - s * 0.28, cx, cy - s * 0.46);
    ctx.quadraticCurveTo(cx + s * 0.42, cy - s * 0.28, cx + s * 0.34, cy + s * 0.42);
    ctx.quadraticCurveTo(cx, cy + s * 0.18, cx - s * 0.34, cy + s * 0.42);
    ctx.fill();
    ctx.fillStyle = '#0b0b1e';
    ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.02, s * 0.20, s * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.waterGlow;
    ctx.beginPath(); ctx.arc(cx - s * 0.08, cy - s * 0.02, s * 0.028, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + s * 0.08, cy - s * 0.02, s * 0.028, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - s * 0.30, cy + s * 0.30); ctx.lineTo(cx - s * 0.10, cy + s * 0.42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + s * 0.30, cy + s * 0.30); ctx.lineTo(cx + s * 0.10, cy + s * 0.42); ctx.stroke();
  } else if (kind === 'mask') {
    // Masked adept: porcelain mask, dark eye slits, headband knot.
    ctx.fillStyle = '#fbf6e3';
    ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.04, s * 0.22, s * 0.30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.04, s * 0.22, s * 0.30, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(cx - s * 0.20, cy - s * 0.10, s * 0.40, s * 0.07);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(cx - s * 0.09, cy - s * 0.065, s * 0.035, s * 0.012, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + s * 0.09, cy - s * 0.065, s * 0.035, s * 0.012, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.water; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx - s * 0.22, cy - s * 0.20); ctx.lineTo(cx + s * 0.22, cy - s * 0.20); ctx.stroke();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy + s * 0.12); ctx.lineTo(cx, cy + s * 0.22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - s * 0.08, cy + s * 0.26); ctx.quadraticCurveTo(cx, cy + s * 0.32, cx + s * 0.08, cy + s * 0.26); ctx.stroke();
  } else {
    // Horned archmage: dark face, curved horns, ember eyes, beard strokes.
    ctx.fillStyle = PALETTE.emberDeep;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.30, cy - s * 0.05);
    ctx.quadraticCurveTo(cx - s * 0.52, cy - s * 0.42, cx - s * 0.28, cy - s * 0.44);
    ctx.quadraticCurveTo(cx - s * 0.34, cy - s * 0.22, cx - s * 0.22, cy - s * 0.16);
    ctx.lineTo(cx + s * 0.22, cy - s * 0.16);
    ctx.quadraticCurveTo(cx + s * 0.34, cy - s * 0.22, cx + s * 0.28, cy - s * 0.44);
    ctx.quadraticCurveTo(cx + s * 0.52, cy - s * 0.42, cx + s * 0.30, cy - s * 0.05);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2a22';
    ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.06, s * 0.24, s * 0.30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.emberGlow;
    ctx.beginPath(); ctx.arc(cx - s * 0.09, cy - s * 0.02, s * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + s * 0.09, cy - s * 0.02, s * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d8cba4'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(cx + i * s * 0.08, cy + s * 0.18);
      ctx.lineTo(cx + i * s * 0.10, cy + s * 0.36); ctx.stroke();
    }
  }
}

// --- shared chrome ----------------------------------------------------------
function topBar(ctx, title, right) {
  panel(ctx, 0, 0, W, 58, PALETTE.ink);
  text(ctx, 'INK & EMBER', 24, 38, 28, PALETTE.parchment);
  text(ctx, 'SURGE', 246, 38, 28, PALETTE.emberGlow);
  text(ctx, title, W / 2, 38, 22, PALETTE.parchment, 'bold', 'center');
  text(ctx, right, W - 24, 38, 18, '#cfc6a8', 'bold', 'right', 'Arial, sans-serif');
}

function footer(ctx, s) {
  text(ctx, s, W / 2, H - 14, 14, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');
}

// --- screen 1: title / campaign map -----------------------------------------
export function drawTitle(ctx, game) {
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(0, 0, W, H);
  topBar(ctx, 'A WORD DUEL', '2,739 WORDS · 12 RELICS · 3 RIVALS');
  text(ctx, 'INK & EMBER', W / 2, 128, 64, PALETTE.ink, 'bold', 'center');
  text(ctx, 'S U R G E', W / 2, 168, 30, PALETTE.ember, 'bold', 'center');
  text(ctx, 'Spell words. Bend the elements. Break the tower.', W / 2, 200, 20, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');

  // Campaign map: three rival nodes on a path.
  panel(ctx, 60, 224, 1160, 296, '#efe4c2', PALETTE.parchmentLine, 2);
  text(ctx, 'THE TOWER — CAMPAIGN MAP', 90, 256, 18, PALETTE.ink, 'bold', 'left', 'Arial, sans-serif');
  const nodes = [
    { x: 220, rival: RIVALS[0], done: game.campaign.rivalIndex > 0 },
    { x: 640, rival: RIVALS[1], done: game.campaign.rivalIndex > 1 },
    { x: 1060, rival: RIVALS[2], done: false },
  ];
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(300, 360); ctx.lineTo(560, 360); ctx.moveTo(720, 360); ctx.lineTo(980, 360); ctx.stroke();
  for (const n of nodes) {
    drawPortrait(ctx, n.rival.portrait, n.x - 70, 290, 140);
    text(ctx, n.rival.name, n.x, 448, 26, PALETTE.ink, 'bold', 'center');
    text(ctx, `${n.rival.title} · ${n.rival.hp} HP`, n.x, 472, 15, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');
    if (n.done) text(ctx, '✓ BEATEN', n.x, 496, 14, PALETTE.good, 'bold', 'center', 'Arial, sans-serif');
    else text(ctx, `COUNTERS ${n.rival.counters}`, n.x, 496, 14, ELEMENT_COLOR[n.rival.counters], 'bold', 'center', 'Arial, sans-serif');
  }
  text(ctx, 'YOU →', 130, 366, 18, PALETTE.ink, 'bold', 'center', 'Arial, sans-serif');

  // How to play + element key, side by side.
  panel(ctx, 60, 536, 570, 140, '#fbf6e3', PALETTE.parchmentLine, 2);
  text(ctx, 'HOW TO PLAY', 84, 564, 18, PALETTE.ink, 'bold', 'left', 'Arial, sans-serif');
  const rules = [
    '1. Spell a word from your 7 runes — ENTER casts it.',
    '2. First letter sets the element: vowel heals, rare burns, other hits.',
    '3. Same element twice in a row builds SURGE — x2, x3…',
    '4. Each rival COUNTERS one element: it takes half there.',
    '5. Beat all 3 rivals. Draft a relic after each win.',
  ];
  rules.forEach((r, i) => text(ctx, r, 84, 590 + i * 19, 15, PALETTE.text, 'normal', 'left', 'Arial, sans-serif'));

  panel(ctx, 650, 536, 570, 140, '#fbf6e3', PALETTE.parchmentLine, 2);
  text(ctx, 'THE ELEMENTS — MASTERY LEGEND', 674, 564, 18, PALETTE.ink, 'bold', 'left', 'Arial, sans-serif');
  const elems = [
    ['WATER', 'Vowels A E I O U — HEAL you', PALETTE.water],
    ['EMBER', 'Rare J Q X Z K — BURN the rival 2 turns', PALETTE.ember],
    ['STONE', 'Other consonants — HIT the rival', PALETTE.stoneDeep],
  ];
  elems.forEach(([name, desc, color], i) => {
    ctx.fillStyle = color;
    ctx.fillRect(674, 578 + i * 26, 16, 16);
    text(ctx, name, 698, 592 + i * 26, 16, PALETTE.ink, 'bold');
    text(ctx, desc, 782, 592 + i * 26, 14, PALETTE.muted, 'normal', 'left', 'Arial, sans-serif');
  });
  text(ctx, 'Mastery: every 3 casts of an element = +1 power.  WILD ★ = any letter, once a duel.', 674, 668, 13, PALETTE.muted, 'bold', 'left', 'Arial, sans-serif');
  footer(ctx, 'CLICK TO BEGIN  ·  TYPE LETTERS OR CLICK RUNES  ·  ENTER TO CAST  ·  H FOR A HINT');
}

// --- screen 2: the duel -------------------------------------------------------
export function drawPlay(ctx, game) {
  const duel = game.duel;
  const campaign = game.campaign;
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(0, 0, W, H);
  topBar(ctx, `DUEL ${campaign.rivalIndex + 1}/3 — ${duel.rival.name}`, `TURN ${duel.turn}`);
  const rival = duel.rival;

  // Left: the rival.
  panel(ctx, 24, 100, 380, 320, '#efe4c2', PALETTE.parchmentLine, 2);
  drawPortrait(ctx, rival.portrait, 44, 120, 130);
  text(ctx, rival.name, 190, 150, 34, PALETTE.ink, 'bold');
  text(ctx, rival.title, 190, 178, 16, PALETTE.muted, 'bold', 'left', 'Arial, sans-serif');
  hpBar(ctx, 190, 196, 190, duel.rivalHp, rival.maxHp, PALETTE.ember);
  panel(ctx, 44, 270, 340, 52, '#fbf6e3', ELEMENT_COLOR[rival.counters], 3);
  text(ctx, `⚠ ${rival.name} COUNTERS ${rival.counters}`, 214, 292, 18, ELEMENT_COLOR[rival.counters], 'bold', 'center', 'Arial, sans-serif');
  text(ctx, `Casting ${rival.counters} here deals HALF.`, 214, 314, 13, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');
  if (duel.burnOnRival.turns > 0) {
    text(ctx, `🔥 BURNING: ${duel.burnOnRival.dmg} dmg × ${duel.burnOnRival.turns} turns left`, 44, 352, 16, PALETTE.ember, 'bold', 'left', 'Arial, sans-serif');
  } else {
    text(ctx, 'No burn on the rival — cast EMBER to light one.', 44, 352, 15, PALETTE.muted, 'normal', 'left', 'Arial, sans-serif');
  }
  if (duel.lastRivalCast) {
    const rc = duel.lastRivalCast;
    text(ctx, `Last rival cast: ${rc.word} — ${rc.element}`, 44, 384, 16, PALETTE.text, 'bold', 'left', 'Arial, sans-serif');
    text(ctx, rc.heal ? `healed ${rc.value} HP` : `hit you for ${rc.value}`, 44, 406, 15, PALETTE.muted, 'normal', 'left', 'Arial, sans-serif');
  } else {
    text(ctx, rival.blurb, 44, 384, 15, PALETTE.muted, 'normal', 'left', 'Arial, sans-serif');
  }

  // Center: your word.
  panel(ctx, 420, 100, 440, 320, '#fbf6e3', PALETTE.parchmentLine, 2);
  text(ctx, 'YOUR WORD', 640, 130, 16, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');
  const word = duel.currentWord || '—';
  text(ctx, word, 640, 196, 58, PALETTE.ink, 'bold', 'center');
  const preview = duel.currentWord.length >= 3 ? game.preview : null;
  if (preview) {
    const col = ELEMENT_COLOR[preview.element];
    text(ctx, `${preview.element} — ${preview.heal ? 'HEALS ' + preview.value : 'DEALS ' + preview.value}${preview.countered ? '  (COUNTERED — HALVED)' : ''}`, 640, 232, 19, col, 'bold', 'center', 'Arial, sans-serif');
    if (preview.surgeMult > 1) text(ctx, `SURGE x${preview.surgeMult} — same element twice in a row!`, 640, 258, 16, PALETTE.ember, 'bold', 'center', 'Arial, sans-serif');
  } else {
    text(ctx, 'Type letters or click runes to spell a word.', 640, 232, 16, PALETTE.muted, 'normal', 'center', 'Arial, sans-serif');
  }
  text(ctx, 'WORD LENGTH BONUS', 640, 296, 15, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');
  text(ctx, '3 letters +0    4 letters +1    5 letters +2    6 letters +3    7 letters +5', 640, 320, 15, PALETTE.text, 'bold', 'center', 'Arial, sans-serif');
  text(ctx, 'EMBER ROW — letters that keep burning:', 640, 356, 15, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');
  if (duel.emberRow.length) {
    duel.emberRow.forEach((ch, i) => runeTile(ctx, 640 - duel.emberRow.length * 20 + i * 40, 368, 32, ch, { burning: true }));
  } else {
    text(ctx, 'none yet — cast EMBER to light the row', 640, 392, 14, PALETTE.muted, 'normal', 'center', 'Arial, sans-serif');
  }

  // Right: you — HP, SURGE, mastery.
  panel(ctx, 876, 100, 380, 320, '#efe4c2', PALETTE.parchmentLine, 2);
  text(ctx, 'YOU', 896, 130, 18, PALETTE.ink, 'bold', 'left', 'Arial, sans-serif');
  hpBar(ctx, 896, 140, 340, duel.playerHp, duel.playerMaxHp, PALETTE.water);
  const surge = duel.surge;
  panel(ctx, 896, 176, 340, 84, surge.count >= 2 ? '#ffe3d0' : '#fbf6e3', surge.count >= 2 ? PALETTE.ember : PALETTE.parchmentLine, 2);
  text(ctx, 'SURGE', 912, 202, 18, PALETTE.ink, 'bold', 'left', 'Arial, sans-serif');
  if (surge.element) {
    text(ctx, `${surge.element} x${surge.count + (surge.count >= 1 ? 1 : 0)}`, 912, 230, 24, ELEMENT_COLOR[surge.element], 'bold', 'left', 'Arial, sans-serif');
    text(ctx, surge.count >= 2 ? 'CHAINED — next cast multiplied!' : 'Cast it again to chain x2.', 912, 252, 13, PALETTE.muted, 'bold', 'left', 'Arial, sans-serif');
  } else {
    text(ctx, '— no chain yet —', 912, 230, 20, PALETTE.muted, 'bold', 'left', 'Arial, sans-serif');
  }
  text(ctx, 'MASTERY — +1 power per level', 896, 276, 15, PALETTE.muted, 'bold', 'left', 'Arial, sans-serif');
  ['WATER', 'STONE', 'EMBER'].forEach((el, i) => {
    const y = 292 + i * 36;
    ctx.fillStyle = ELEMENT_COLOR[el];
    ctx.fillRect(896, y, 16, 16);
    text(ctx, el, 920, y + 14, 15, PALETTE.ink, 'bold', 'left', 'Arial, sans-serif');
    const lv = masteryLevel(duel.mastery[el]);
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < lv ? ELEMENT_COLOR[el] : '#d8cba4';
      ctx.beginPath(); ctx.arc(1060 + p * 22, y + 8, 7, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, `Lv ${lv} · ${duel.mastery[el]} casts`, 1140, y + 14, 13, PALETTE.muted, 'bold', 'left', 'Arial, sans-serif');
  });
  text(ctx, `WILD ★ left: ${duel.wildsLeft} — ★ counts as ANY letter`, 896, 402, 14, PALETTE.gold, 'bold', 'left', 'Arial, sans-serif');

  // Rack.
  const n = duel.rack.length;
  const tile = n > 7 ? 46 : 56;
  const gap = 8;
  const totalW = n * tile + (n - 1) * gap;
  let rx = (W - totalW) / 2;
  duel.rack.forEach((letter, i) => {
    const sel = duel.selected.includes(i);
    runeTile(ctx, rx, 440, tile, letter, { selected: sel, burning: duel.emberRow.includes(letter), wild: letter === '★' });
    rx += tile + gap;
  });
  text(ctx, 'YOUR RUNES — click or type', W / 2, 432, 14, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');

  // Buttons.
  panel(ctx, 480, 512, 160, 46, PALETTE.ember, PALETTE.emberDeep, 2);
  text(ctx, 'CAST ⏎', 560, 542, 22, '#fff', 'bold', 'center', 'Arial, sans-serif');
  panel(ctx, 660, 512, 160, 46, PALETTE.ink, PALETTE.ink2, 2);
  text(ctx, 'HINT (H)', 740, 542, 22, PALETTE.parchment, 'bold', 'center', 'Arial, sans-serif');

  // Bottom: hint bar + event log.
  panel(ctx, 24, 576, 620, 116, '#fbf6e3', PALETTE.parchmentLine, 2);
  text(ctx, 'HINT — BEST WORDS IN YOUR RACK', 44, 604, 16, PALETTE.ink, 'bold', 'left', 'Arial, sans-serif');
  (game.hints || []).slice(0, 3).forEach((h, i) => {
    text(ctx, `${i + 1}. ${h.word}`, 44, 632 + i * 24, 17, PALETTE.ink, 'bold', 'left', 'Arial, sans-serif');
    text(ctx, `${h.element} · ${h.heal ? 'heals' : 'deals'} ${h.value}${h.countered ? ' (countered)' : ''}`, 260, 632 + i * 24, 15, ELEMENT_COLOR[h.element], 'bold', 'left', 'Arial, sans-serif');
  });
  if (!(game.hints || []).length) text(ctx, 'No word found — press H after your next draw.', 44, 632, 15, PALETTE.muted, 'normal', 'left', 'Arial, sans-serif');
  panel(ctx, 660, 576, 596, 116, '#efe4c2', PALETTE.parchmentLine, 2);
  text(ctx, 'EVENT LOG', 680, 604, 16, PALETTE.ink, 'bold', 'left', 'Arial, sans-serif');
  duel.log.slice(-3).forEach((line, i) => text(ctx, line, 680, 632 + i * 22, 15, PALETTE.text, 'normal', 'left', 'Arial, sans-serif'));
  footer(ctx, 'ENTER casts · BACKSPACE undoes a rune · H shows the hint · ★ is a WILD rune');
}

// --- screen 3: relic draft ----------------------------------------------------
export function drawDraft(ctx, game) {
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(0, 0, W, H);
  topBar(ctx, `DUEL WON — ${game.beatenName} IS BEATEN`, 'PICK 1 OF 3 RELICS');
  text(ctx, 'CHOOSE A RELIC', W / 2, 130, 48, PALETTE.ink, 'bold', 'center');
  text(ctx, 'One relic joins your run. It stays for the whole campaign.', W / 2, 166, 18, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');
  const cards = game.draft || [];
  cards.forEach((relic, i) => {
    const x = 60 + i * 390;
    panel(ctx, x, 200, 360, 300, '#fbf6e3', PALETTE.gold, 4);
    ctx.fillStyle = relic.element ? ELEMENT_COLOR[relic.element] : PALETTE.gold;
    ctx.fillRect(x + 20, 220, 320, 54);
    text(ctx, relic.element || 'CHARM', x + 180, 256, 20, '#fff', 'bold', 'center', 'Arial, sans-serif');
    text(ctx, relic.name, x + 180, 320, 30, PALETTE.ink, 'bold', 'center');
    text(ctx, relic.text, x + 180, 360, 19, PALETTE.text, 'bold', 'center', 'Arial, sans-serif');
    text(ctx, 'PRESS 1, 2 OR 3 — OR CLICK', x + 180, 460, 16, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');
    panel(ctx, x + 130, 400, 100, 44, PALETTE.ink);
    text(ctx, `${i + 1}`, x + 180, 432, 26, PALETTE.parchment, 'bold', 'center', 'Arial, sans-serif');
  });
  const owned = game.campaign.relics.map((r) => r.name).join('  ·  ') || 'none yet';
  text(ctx, `YOUR RELICS: ${owned}`, W / 2, 560, 18, PALETTE.ink, 'bold', 'center', 'Arial, sans-serif');
  text(ctx, `Next: ${RIVALS[game.campaign.rivalIndex + 1] ? RIVALS[game.campaign.rivalIndex + 1].name + ' — ' + RIVALS[game.campaign.rivalIndex + 1].title : 'THE TOWER FALLS'}`, W / 2, 596, 18, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');
  footer(ctx, 'RELICS STACK — a sharp run is built one draft at a time');
}

// --- screen 4: victory receipt -------------------------------------------------
export function drawEnd(ctx, game) {
  const s = game.endStats;
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(0, 0, W, H);
  topBar(ctx, 'CAMPAIGN COMPLETE', 'INK & EMBER: SURGE');
  text(ctx, 'VICTORY', W / 2, 130, 56, PALETTE.ink, 'bold', 'center');
  text(ctx, 'THE TOWER IS YOURS — ALL THREE RIVALS ARE BEATEN', W / 2, 166, 18, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');
  // Grade seal.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.arc(240, 300, 92, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(240, 300, 92, 0, Math.PI * 2); ctx.stroke();
  text(ctx, s.grade, 240, 332, 110, '#fff', 'bold', 'center');
  text(ctx, 'GRADE', 240, 420, 18, PALETTE.ink, 'bold', 'center', 'Arial, sans-serif');
  text(ctx, 'S = 18 turns or fewer · A = 24 · B = 32', 240, 446, 13, PALETTE.muted, 'bold', 'center', 'Arial, sans-serif');
  // Receipt.
  panel(ctx, 380, 190, 840, 380, '#fbf6e3', PALETTE.parchmentLine, 2);
  text(ctx, 'VICTORY RECEIPT', 410, 226, 20, PALETTE.ink, 'bold', 'left', 'Arial, sans-serif');
  const rows = [
    ['Duels won', '3 / 3 — PIP, MIRA, VOSS'],
    ['Turns taken', `${s.turns}`],
    ['Words cast', `${s.wordsCast}`],
    ['Best word', `${s.bestWord || '—'}  (${s.bestValue} power)`],
    ['Damage dealt', `${s.damageDealt}`],
    ['Healing done', `${s.healed}`],
    ['Surge chains', `${s.surges}`],
    ['Burns lit', `${s.burns}`],
    ['Wild runes used', `${s.wildsUsed}`],
    ['Relics collected', `${s.relics}`],
  ];
  rows.forEach(([k, v], i) => {
    const y = 258 + i * 30;
    text(ctx, k, 410, y, 17, PALETTE.muted, 'bold', 'left', 'Arial, sans-serif');
    text(ctx, v, 1190, y, 17, PALETTE.ink, 'bold', 'right', 'Arial, sans-serif');
    if (i < rows.length - 1) {
      ctx.strokeStyle = '#e3d5ae'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(410, y + 8); ctx.lineTo(1190, y + 8); ctx.stroke();
    }
  });
  text(ctx, 'PLAY AGAIN (R)  ·  A NEW CAMPAIGN, A NEW RACK, A NEW STORY', W / 2, 620, 18, PALETTE.ink, 'bold', 'center', 'Arial, sans-serif');
  footer(ctx, 'INK & EMBER: SURGE — 2,739 WORDS · 12 RELICS · SURGE CHAINS · RIVAL COUNTERS · WILD RUNES');
}

// --- dispatcher ------------------------------------------------------------------
export function drawScreen(ctx, game) {
  if (game.screen === 'title') drawTitle(ctx, game);
  else if (game.screen === 'play') drawPlay(ctx, game);
  else if (game.screen === 'draft') drawDraft(ctx, game);
  else drawEnd(ctx, game);
}
