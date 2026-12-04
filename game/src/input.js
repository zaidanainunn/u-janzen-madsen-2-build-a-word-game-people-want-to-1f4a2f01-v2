// input.js — keyboard and mouse. One job: turn presses and clicks into game actions.
// The game object exposes: game.screen, game.duel (rack, currentWord, selected),
// game.draft, and callbacks game.onCast(word), game.onHint(), game.onStart(),
// game.onDraft(i), game.onAgain(). Input never touches state rules directly.
// Wild runes: the duel holds a COUNT (wildsLeft), not a tile. Typing a letter
// the rack lacks spends one wild (tracked as a -1 sentinel in `selected`).
export function attachInput(canvas, game) {
  const rackHit = (mx, my) => {
    const duel = game.duel;
    if (!duel) return -1;
    const n = duel.rack.length;
    const tile = n > 7 ? 46 : 56;
    const gap = 8;
    const totalW = n * tile + (n - 1) * gap;
    const x0 = (canvas.width - totalW) / 2;
    const y0 = 440;
    if (my < y0 || my > y0 + tile) return -1;
    const i = Math.floor((mx - x0) / (tile + gap));
    if (i < 0 || i >= n) return -1;
    if (mx - x0 - i * (tile + gap) > tile) return -1;
    return i;
  };

  const syncWord = () => {
    const duel = game.duel;
    if (!duel) return;
    let wi = 0;
    duel.currentWord = duel.selected.map((j) => {
      if (j === -1) return (duel.wildLetters && duel.wildLetters[wi++]) || '?';
      return duel.rack[j];
    }).join('');
  };

  const toggleRune = (i) => {
    const duel = game.duel;
    if (!duel) return;
    const at = duel.selected.indexOf(i);
    if (at >= 0) duel.selected.splice(at, 1);
    else duel.selected.push(i);
    syncWord();
  };

  const backspace = () => {
    const duel = game.duel;
    if (!duel || !duel.selected.length) return;
    const popped = duel.selected.pop();
    if (popped === -1 && duel.wildLetters) duel.wildLetters.pop();
    syncWord();
  };

  const cast = () => {
    if (game.screen !== 'play' || !game.duel) return;
    if (game.duel.currentWord.length < 3) return;
    game.onCast(game.duel.currentWord);
  };

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    if (game.screen === 'title') { game.onStart(); return; }
    if (game.screen === 'play') {
      const i = rackHit(mx, my);
      if (i >= 0) { toggleRune(i); return; }
      if (mx >= 480 && mx <= 640 && my >= 512 && my <= 558) { cast(); return; }
      if (mx >= 660 && mx <= 820 && my >= 512 && my <= 558) { game.onHint(); return; }
      return;
    }
    if (game.screen === 'draft') {
      for (let k = 0; k < 3; k++) {
        if (mx >= 60 + k * 390 && mx <= 420 + k * 390 && my >= 200 && my <= 500) { game.onDraft(k); return; }
      }
      return;
    }
    if (game.screen === 'end') { game.onAgain(); }
  });

  window.addEventListener('keydown', (e) => {
    if (game.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { game.onStart(); return; }
    if (game.screen === 'play') {
      const duel = game.duel;
      if (!duel) return;
      if (e.key === 'Enter') { cast(); return; }
      if (e.key === 'Backspace') { backspace(); return; }
      if (e.key === 'h' || e.key === 'H') { game.onHint(); return; }
      if (e.key === 'Escape') { duel.selected = []; duel.wildLetters = []; duel.currentWord = ''; return; }
      const ch = e.key.toUpperCase();
      if (/^[A-Z]$/.test(ch)) {
        // Type a letter: use the first matching unused rune in the rack.
        for (let i = 0; i < duel.rack.length; i++) {
          if (duel.selected.includes(i)) continue;
          if (duel.rack[i] === ch) { toggleRune(i); return; }
        }
        // No matching rune: spend a wild rune as this letter, if any left.
        const wildSpent = duel.selected.filter((j) => j === -1).length;
        if (wildSpent < duel.wildsLeft) {
          if (!duel.wildLetters) duel.wildLetters = [];
          duel.wildLetters.push(ch);
          duel.selected.push(-1);
          syncWord();
        }
      }
      return;
    }
    if (game.screen === 'draft') {
      if (e.key === '1' || e.key === '2' || e.key === '3') game.onDraft(Number(e.key) - 1);
      return;
    }
    if (game.screen === 'end' && (e.key === 'r' || e.key === 'R' || e.key === 'Enter')) game.onAgain();
  });
}
