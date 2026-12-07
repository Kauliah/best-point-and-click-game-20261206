// Lamplight at Low Tide — bootstrap.
// One job: wire the pieces together. It builds the state, the hotspots, the
// renderer and the DOM (title screen, dialogue box, inventory strip, ending
// panel), and owns the click-to-advance dialogue flow. The game itself lives
// in the other files; this one only introduces them to each other.

import { createState, objective } from './state.js';
import { buildHotspots } from './puzzles.js';
import { createRenderer, walkThen } from './render.js';
import { renderInventory } from './inventory.js';
import { advanceDialogue, currentLine } from './dialogue.js';
import { applyShot } from './shots.js';
import { ensureAudio, playClick } from './audio.js';

const state = createState();
state.hotspots = buildHotspots(state);

const canvas = document.getElementById('game');
const titleEl = document.getElementById('title-screen');
const dialogueEl = document.getElementById('dialogue');
const dialogueSpeaker = document.getElementById('dialogue-speaker');
const dialogueText = document.getElementById('dialogue-text');
const dialogueHint = document.getElementById('dialogue-hint');
const inventoryEl = document.getElementById('inventory-strip');
const objectiveEl = document.getElementById('objective');
const endingEl = document.getElementById('ending');
const endingStats = document.getElementById('ending-stats');
const statusEl = document.getElementById('status');

function refreshChrome() {
  objectiveEl.textContent = objective(state);
  renderInventory(state, inventoryEl, (id) => {
    state.selected = state.selected === id ? null : id;
    refreshChrome();
  });
  const line = currentLine(state);
  if (line) {
    dialogueEl.classList.add('show');
    dialogueSpeaker.textContent = line.speaker;
    dialogueText.textContent = line.text;
    dialogueHint.textContent = line.last ? 'Click to continue ▸' : 'Click to continue ▸';
    statusEl.textContent = `${line.speaker}: ${line.text}`;
  } else {
    dialogueEl.classList.remove('show');
  }
  if (state.ending) {
    const mins = Math.max(1, Math.round((performance.now() - state.startedAt) / 60000));
    endingStats.textContent = `Lit in ${state.steps} clever moves, about ${mins} minute${mins === 1 ? '' : 's'} after dusk.`;
    endingEl.classList.add('show');
  }
}

function begin() {
  if (state.started) return;
  ensureAudio();
  playClick();
  state.started = true;
  state.startedAt = performance.now();
  titleEl.classList.add('hidden');
  refreshChrome();
}

document.getElementById('begin-button').addEventListener('click', begin);
canvas.addEventListener('click', () => {
  if (!state.started) begin();
});

dialogueEl.addEventListener('click', () => {
  if (!state.dialogue) return;
  advanceDialogue(state);
  refreshChrome();
});

document.getElementById('play-again').addEventListener('click', () => {
  window.location.href = window.location.pathname;
});

document.addEventListener('keydown', (ev) => {
  if (!state.started) {
    if (ev.key === 'Enter' || ev.key === ' ') begin();
    return;
  }
  if (state.dialogue && (ev.key === ' ' || ev.key === 'Enter')) {
    ev.preventDefault();
    advanceDialogue(state);
    refreshChrome();
    return;
  }
  if (ev.key === 'Escape') {
    state.selected = null;
    refreshChrome();
    return;
  }
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= state.inventory.length) {
    const id = state.inventory[n - 1];
    state.selected = state.selected === id ? null : id;
    refreshChrome();
  }
});

// A click on a hotspot: Wren walks over first, then the puzzle answers.
// Walking and using answer at once — the action runs the moment she arrives.
createRenderer(canvas, state, (hot) => {
  ensureAudio();
  const item = state.selected;
  state.selected = null;
  walkThen(state, hot, () => {
    hot.use(state, item);
    state.hotspots = buildHotspots(state); // the cat may have moved
    refreshChrome();
  });
  refreshChrome();
});

// Screenshot presets (?shot=cover|chest|lamp|win) set up a real game state
// through the same flags and dialogue a player would reach.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  titleEl.classList.add('hidden');
  applyShot(state, shot);
  state.hotspots = buildHotspots(state);
  refreshChrome();
} else {
  refreshChrome();
}

// Keep the objective line honest as the story moves.
setInterval(() => {
  if (state.started) objectiveEl.textContent = objective(state);
}, 1000);
