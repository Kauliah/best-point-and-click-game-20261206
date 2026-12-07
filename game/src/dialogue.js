// Lamplight at Low Tide — dialogue.
// One job: the words. Every conversation in the game, including how Keeper
// Bram remembers what Wren has already done. The UI box itself is driven by
// showDialogue() / advanceDialogue() and rendered by the DOM in main.js;
// this file only decides what is said, in what order, and when it is over.

import { playClick } from './audio.js';

// Open a dialogue: speaker name + lines. Returns the dialogue object the
// state holds while it is on screen.
export function openDialogue(state, speaker, lines, onDone) {
  state.dialogue = { speaker, lines, index: 0, onDone: onDone || null };
  return state.dialogue;
}

// Advance one line. Returns true while more lines remain, false when the
// dialogue has closed (and runs its onDone hook).
export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return false;
  playClick();
  d.index += 1;
  if (d.index >= d.lines.length) {
    const done = d.onDone;
    state.dialogue = null;
    if (done) done();
    return false;
  }
  return true;
}

export function currentLine(state) {
  const d = state.dialogue;
  if (!d) return null;
  return { speaker: d.speaker, text: d.lines[d.index], last: d.index === d.lines.length - 1 };
}

// --- Bram: the keeper remembers everything. ---

export function bramGreeting(state) {
  const f = state.flags;
  if (f.lampLit) {
    return ['Bram', [
      'There she burns, Wren! The beam is out over the water again.',
      'You did what forty years of keepers do in one night. The ships will see us.',
      'Come and sit by the fire. The storm can shout all it likes now.',
    ]];
  }
  if (f.chestOpen) {
    return ['Bram', [
      'Oil and wick — good, good. Now the lamp, quick, before the tide turns.',
      'Pour the oil in first, then the wick, then a match. She’ll catch on the first strike.',
    ]];
  }
  if (f.keyFound) {
    return ['Bram', [
      'The painting key! I’d forgotten I hid it there, forty years gone.',
      'That brass key opens the sea-chest. The oil and the spare wick are inside.',
    ]];
  }
  if (f.catFed) {
    return ['Bram', [
      'You won Marlow over, I see. That cat never liked anyone but me.',
      'Now — the key is behind the old painting, where the loose corner is.',
    ]];
  }
  if (f.metBram) {
    return ['Bram', [
      'The lamp, Wren. The storm is an hour off and the light is out.',
      'The sea-chest holds the oil, but it’s locked, and Marlow sleeps on it like a dragon.',
      'The key is somewhere in this room. The painting knows where.',
    ]];
  }
  state.flags.metBram = true;
  return ['Bram', [
    'Wren! Thank the tide you’re here. The lamp’s gone out, the storm’s an hour off, and my old knees won’t climb the tower tonight.',
    'The sea-chest holds the spare oil and wick — but it’s locked, and Marlow has claimed it for his bed.',
    'Somewhere in this room there’s a key. Start with the painting, the one of the old light. It knows more than it lets on.',
  ]];
}

// --- One-off lines for looking and touching. ---

export const LOOK_LINES = {
  window(state) {
    state.flags.lookedWindow = true;
    return ['Wren', [
      'Rain on the glass, and the bay going grey. Across the water the lighthouse stands dark.',
      'No ship out there can see the rocks tonight. Not until the lamp is lit.',
    ]];
  },
  timetable(state) {
    state.flags.readTimetable = true;
    return ['Wren', [
      'The tide table, in Bram’s careful hand: high tide at nine o’clock.',
      'The storm will be on the rocks by then. The lamp must be lit before the tide turns.',
    ]];
  },
  fireplace() {
    return ['Wren', [
      'The fire is the only warm thing in the cottage. It pops and mutters like an old sailor.',
      'Bram keeps it burning all winter. “A cold keeper is a careless keeper,” he says.',
    ]];
  },
  rug() {
    return ['Wren', [
      'A rug Bram’s wife wove, forty years ago, red as a lifeboat. Marlow has worn a perfect cat-shaped hollow in it.',
    ]];
  },
};

export function winLines() {
  return ['Bram', [
    'Listen — the wind’s rising, but the beam is out there turning, steady as a heartbeat.',
    'You lit the lamp, Wren. Tonight, every ship that passes owes you its safe harbour.',
  ]];
}
