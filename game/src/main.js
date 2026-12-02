// The Vowel Thief in the browser: renders the signboard from game state,
// wires mouse and keyboard to the rules in game.js, runs the town clock,
// and stages screenshot scenes when ?shot= asks for one.

import { VowelThiefGame, RUN_SECONDS, RUN_SIGNS } from './game.js';
import { VOWELS } from './words.js';
import { stageShot } from './shots.js';
import { playPlace, playWrong, playRestored, playFanfare, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const shot = params.get('shot');

const game = new VowelThiefGame(seed);
if (shot) stageShot(shot, game);

const el = (id) => document.getElementById(id);
const tilesEl = el('tiles');
const bankEl = el('vowelbank');
const townEl = el('town');

const TAUNTS = [
  '“You’ll never catch my vowels!” — the Thief',
  '“A E I O U… all mine!” — the Thief',
  '“That sign looks better blank!” — the Thief',
  '“Catch me if you can spell!” — the Thief',
];

// Vowel bank: five big amber coins, one per stolen letter.
for (const vowel of VOWELS) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'vowel';
  button.textContent = vowel;
  button.setAttribute('aria-label', `Place vowel ${vowel}`);
  button.addEventListener('click', () => placeVowel(vowel));
  bankEl.appendChild(button);
}

// Lettertown progress: twelve little houses that light up as signs return.
for (let i = 0; i < RUN_SIGNS; i += 1) {
  const house = document.createElement('div');
  house.className = 'house';
  house.textContent = '⌂';
  townEl.appendChild(house);
}

function renderTiles() {
  tilesEl.replaceChildren();
  [...game.sign.word].forEach((letter, i) => {
    const slot = game.slots[i];
    const tile = document.createElement(slot ? 'button' : 'div');
    tile.className = 'tile';
    if (!slot) {
      tile.textContent = letter;
    } else {
      tile.type = 'button';
      tile.classList.add('slot', slot.state);
      if (i === game.selected && slot.state !== 'locked') tile.classList.add('selected');
      tile.textContent = slot.value || '?';
      tile.setAttribute('aria-label', `Blank vowel ${i + 1}, ${slot.value || 'empty'}`);
      tile.addEventListener('click', () => {
        game.select(i);
        render();
      });
    }
    tilesEl.appendChild(tile);
  });
}

function render() {
  el('score').textContent = game.score;
  el('streak').textContent = `×${game.streak}`;
  el('signs').textContent = `${game.restored}/${RUN_SIGNS}`;
  el('clock').textContent = Math.ceil(game.timeLeft);
  el('clock').closest('.meter').classList.toggle('low', game.timeLeft <= 15 && game.phase === 'play');
  const fill = el('timefill');
  fill.style.width = `${(game.timeLeft / RUN_SECONDS) * 100}%`;
  fill.classList.toggle('low', game.timeLeft <= 15);
  el('place').textContent = `Sign ${Math.min(game.index + 1, RUN_SIGNS)} · ${game.sign.place}`;
  el('clue').textContent = `“${game.sign.clue}”`;
  el('message').textContent = game.message;
  el('taunt').textContent = TAUNTS[Math.min(game.restored, TAUNTS.length - 1)];
  [...townEl.children].forEach((house, i) => house.classList.toggle('lit', i < game.restored));
  renderTiles();
  renderOverlay();
}

function renderOverlay() {
  const overlay = el('overlay');
  if (game.phase === 'play') {
    overlay.classList.add('hidden');
    return;
  }
  overlay.classList.remove('hidden');
  if (game.phase === 'end') {
    el('overlay-title').textContent = 'Lettertown Report';
    el('overlay-text').textContent =
      game.restored >= RUN_SIGNS
        ? 'Every sign restored — the Vowel Thief flees into the night, empty-handed!'
        : 'The clock ran out, but every lit window is a sign you saved.';
    el('overlay-rules').style.display = 'none';
    el('overlay-stats').innerHTML =
      `<span class="grade">${game.grade()}</span>` +
      `<span>Score <b>${game.score}</b></span>` +
      `<span>Signs <b>${game.restored}/${RUN_SIGNS}</b></span>` +
      `<span>Best streak <b>×${game.bestStreak}</b></span>` +
      `<span>Accuracy <b>${game.accuracy()}%</b></span>`;
    el('start').textContent = 'Play again ▶';
  } else {
    el('start').textContent = 'Start restoring ▶';
  }
}

/** A burst of flying vowels when a sign comes back to life. */
function burst() {
  const layer = el('burst');
  for (let i = 0; i < 16; i += 1) {
    const span = document.createElement('span');
    span.className = 'burst-letter';
    span.textContent = VOWELS[i % VOWELS.length];
    span.style.left = `${38 + Math.random() * 24}%`;
    span.style.top = '38%';
    span.style.fontSize = `${20 + Math.random() * 26}px`;
    span.style.setProperty('--dx', `${(Math.random() - 0.5) * 420}px`);
    span.style.setProperty('--dy', `${-80 - Math.random() * 220}px`);
    span.style.setProperty('--rot', `${(Math.random() - 0.5) * 260}deg`);
    layer.appendChild(span);
    setTimeout(() => span.remove(), 950);
  }
}

function placeVowel(vowel) {
  if (game.phase === 'title') startRun();
  if (game.place(vowel)) playPlace();
  render();
}

function checkSign() {
  const result = game.check();
  if (result === 'wrong') playWrong();
  if (result === 'restored') {
    playRestored(game.streak);
    burst();
  }
  if (result === 'finished') {
    playFanfare();
    burst();
  }
  render();
}

function startRun() {
  if (game.phase === 'end') game.reset(seed + Math.floor(Math.random() * 100000));
  game.start();
  game.message = 'Restore the sign — fill its vowels!';
  render();
}

el('start').addEventListener('click', startRun);
el('check').addEventListener('click', checkSign);
el('hint').addEventListener('click', () => {
  if (game.hint()) playPlace();
  render();
});
el('clear').addEventListener('click', () => {
  game.clearSelected();
  render();
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toUpperCase();
  if (VOWELS.includes(key)) {
    placeVowel(key);
  } else if (event.key === 'Enter') {
    if (game.phase === 'play') checkSign();
    else startRun();
  } else if (event.key === 'Backspace' || event.key === 'Delete') {
    game.clearSelected();
    render();
  } else if (event.key === 'ArrowRight' || event.key === 'Tab') {
    event.preventDefault();
    game.moveSelection(1);
    render();
  } else if (event.key === 'ArrowLeft') {
    game.moveSelection(-1);
    render();
  } else if (key === 'H') {
    if (game.hint()) playPlace();
    render();
  } else if (key === 'M') {
    game.message = toggleMute() ? 'Sound off (M to unmute)' : 'Sound on (M to mute)';
    render();
  }
});

// The town clock: ticks only during play, never during screenshot staging.
let lastTick = performance.now();
function loop(now) {
  const elapsed = (now - lastTick) / 1000;
  lastTick = now;
  if (!shot && game.phase === 'play' && elapsed > 0) {
    if (game.tick(elapsed)) playFanfare();
    render();
  }
  requestAnimationFrame(loop);
}

render();
requestAnimationFrame(loop);
