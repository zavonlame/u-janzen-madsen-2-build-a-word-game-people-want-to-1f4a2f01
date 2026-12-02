// Screenshot staging behind ?shot=cover|play|combo|end. Each scene drives
// the real game rules forward — placing real vowels, checking real signs —
// so every frame is a moment a player genuinely reaches, never a mock-up.

import { isVowel } from './words.js';

/** Fill the current sign correctly, slot by slot, through the public rules. */
function solveSign(game) {
  for (let i = 0; i < game.slots.length; i += 1) {
    const slot = game.slots[i];
    if (!slot || slot.state === 'locked') continue;
    game.select(i);
    game.place(slot.answer);
  }
}

/** Fill the current sign with one deliberate mistake, for feedback frames. */
function fumbleSign(game) {
  let fumbled = false;
  for (let i = 0; i < game.slots.length; i += 1) {
    const slot = game.slots[i];
    if (!slot || slot.state === 'locked') continue;
    game.select(i);
    if (!fumbled) {
      const wrong = ['A', 'E', 'I', 'O', 'U'].find((v) => v !== slot.answer);
      game.place(wrong);
      fumbled = true;
    } else {
      game.place(slot.answer);
    }
  }
}

/**
 * Stage a named scene on a fresh game. Cover shows the title card over the
 * first sign; play shows a checked sign with green locks and one red miss;
 * combo shows a hot streak mid-run; end shows the graded results card.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    game.start();
    solveSign(game);
    game.check();
    game.tick(9);
    fumbleSign(game);
    game.check();
    return;
  }
  if (name === 'combo') {
    game.start();
    for (let round = 0; round < 5; round += 1) {
      solveSign(game);
      game.check();
      game.tick(6);
    }
    // Leave the next sign half-filled so the frame is mid-action.
    const first = game.slots.findIndex((s) => s && s.state !== 'locked');
    if (first !== -1) {
      game.select(first);
      game.place(game.slots[first].answer);
    }
    game.message = 'Streak ×5 — the thief is sweating!';
    return;
  }
  if (name === 'end') {
    game.start();
    while (game.phase === 'play') {
      solveSign(game);
      game.tick(5);
      game.check();
    }
    return;
  }
  // cover (and anything unknown): title card, first sign waiting behind it.
  game.phase = 'title';
}

export { isVowel };
