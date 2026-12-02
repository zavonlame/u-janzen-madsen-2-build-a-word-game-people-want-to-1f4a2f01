// The rules of The Vowel Thief, kept apart from rendering so the whole loop
// can be tested headlessly: a run is twelve signs against a 100-second clock.
// Fill every stolen vowel, check the sign, and correct vowels lock in green
// while wrong ones cost three seconds. Hints reveal a vowel but break the
// streak, so speed and accuracy — not guessing — build the score.

import { SIGNS, isVowel, missingCount } from './words.js';

export const RUN_SIGNS = 12;
export const RUN_SECONDS = 100;
export const WRONG_PENALTY = 3;
export const HINT_COST = 40;

/** Deterministic shuffle so a seed always deals the same run (screenshots). */
export function seededDeck(seed, count = RUN_SIGNS) {
  let state = (seed >>> 0) || 1;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const pool = [...SIGNS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  // Gentle ramp: shorter signs first, the long ones guard the end of the run.
  return pool.slice(0, count).sort((a, b) => a.word.length - b.word.length);
}

export class VowelThiefGame {
  constructor(seed = 1) {
    this.reset(seed);
  }

  reset(seed = 1) {
    this.deck = seededDeck(seed);
    this.index = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.restored = 0;
    this.checks = 0;
    this.perfectChecks = 0;
    this.hintsUsed = 0;
    this.timeLeft = RUN_SECONDS;
    this.phase = 'title'; // title -> play -> end
    this.message = '';
    this.loadSign();
  }

  get sign() {
    return this.deck[this.index];
  }

  /** Fresh blank slots for the current sign; locked slots stay revealed. */
  loadSign() {
    this.slots = [...this.sign.word].map((letter) =>
      isVowel(letter) ? { answer: letter, value: '', state: 'open' } : null,
    );
    this.selected = this.slots.findIndex((slot) => slot !== null);
    this.signStartedAt = this.timeLeft;
  }

  start() {
    if (this.phase === 'title') this.phase = 'play';
  }

  /** Put a vowel into the selected open slot and hop to the next open one. */
  place(vowel) {
    if (this.phase !== 'play' || !isVowel(vowel)) return false;
    const slot = this.slots[this.selected];
    if (!slot || slot.state === 'locked') return false;
    slot.value = vowel;
    slot.state = 'filled';
    const nextOpen = this.slots.findIndex(
      (s, i) => s && s.state !== 'locked' && s.value === '' && i > this.selected,
    );
    if (nextOpen !== -1) this.selected = nextOpen;
    return true;
  }

  select(index) {
    const slot = this.slots[index];
    if (slot && slot.state !== 'locked') this.selected = index;
  }

  moveSelection(delta) {
    const open = this.slots
      .map((slot, i) => (slot && slot.state !== 'locked' ? i : -1))
      .filter((i) => i !== -1);
    if (open.length === 0) return;
    const at = open.indexOf(this.selected);
    const next = open[(at + delta + open.length) % open.length];
    this.selected = next;
  }

  clearSelected() {
    const slot = this.slots[this.selected];
    if (slot && slot.state !== 'locked') {
      slot.value = '';
      slot.state = 'open';
    }
  }

  get allFilled() {
    return this.slots.every((slot) => slot === null || slot.value !== '');
  }

  /**
   * Check the sign. Correct vowels lock; wrong ones flash and cost time.
   * Returns 'incomplete', 'wrong', 'restored' or 'finished'.
   */
  check() {
    if (this.phase !== 'play') return 'incomplete';
    if (!this.allFilled) {
      this.message = 'Fill every blank vowel first!';
      return 'incomplete';
    }
    this.checks += 1;
    let wrong = 0;
    for (const slot of this.slots) {
      if (!slot) continue;
      if (slot.value === slot.answer) slot.state = 'locked';
      else {
        slot.state = 'wrong';
        wrong += 1;
      }
    }
    if (wrong > 0) {
      this.streak = 0;
      this.timeLeft = Math.max(0, this.timeLeft - WRONG_PENALTY);
      this.message = `${wrong} vowel${wrong === 1 ? '' : 's'} wrong — the thief giggles! −${WRONG_PENALTY}s`;
      const firstWrong = this.slots.findIndex((s) => s && s.state === 'wrong');
      if (firstWrong !== -1) this.selected = firstWrong;
      if (this.timeLeft <= 0) return this.finish();
      return 'wrong';
    }
    this.perfectChecks += 1;
    this.restored += 1;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const vowels = missingCount(this.sign.word);
    const secondsOnSign = Math.max(0, this.signStartedAt - this.timeLeft);
    const speedBonus = Math.max(0, 30 - Math.round(secondsOnSign * 2));
    const gained = vowels * 50 + this.streak * 25 + speedBonus;
    this.score += gained;
    this.message = `Sign restored! +${gained} points`;
    if (this.index + 1 >= this.deck.length) return this.finish();
    this.index += 1;
    this.loadSign();
    return 'restored';
  }

  /** Reveal one open vowel for points; the streak resets as the price. */
  hint() {
    if (this.phase !== 'play') return false;
    const slot = this.slots.find((s) => s && s.state !== 'locked' && s.value !== s.answer);
    if (!slot) return false;
    slot.value = slot.answer;
    slot.state = 'locked';
    this.hintsUsed += 1;
    this.streak = 0;
    this.score = Math.max(0, this.score - HINT_COST);
    this.message = `Hint used: that vowel is ${slot.answer} (−${HINT_COST})`;
    const nextOpen = this.slots.findIndex((s) => s && s.state !== 'locked' && s.value === '');
    if (nextOpen !== -1) this.selected = nextOpen;
    return true;
  }

  /** Advance the clock; returns true when time runs out mid-run. */
  tick(seconds) {
    if (this.phase !== 'play') return false;
    this.timeLeft = Math.max(0, this.timeLeft - seconds);
    if (this.timeLeft <= 0) {
      this.finish();
      return true;
    }
    return false;
  }

  finish() {
    this.phase = 'end';
    this.message = 'The town clock strikes — run over!';
    return 'finished';
  }

  /** Letter grade for the end screen, from restored signs and score. */
  grade() {
    if (this.restored >= 12 && this.score >= 1400) return 'S';
    if (this.restored >= 10) return 'A';
    if (this.restored >= 8) return 'B';
    if (this.restored >= 5) return 'C';
    return 'D';
  }

  accuracy() {
    if (this.checks === 0) return 100;
    return Math.round((this.perfectChecks / this.checks) * 100);
  }
}
