// Lamplight at Low Tide — screenshot presets.
// One job: set up a real game state for each screenshot the maker takes.
// The presets run the game's own code (flags, inventory, dialogue) — they
// only choose a moment in the story, exactly as a player could reach it.
// ?shot=cover | chest | lamp | win

import { takeItem } from './state.js';
import { openDialogue } from './dialogue.js';

// Each preset returns the dialogue to show, or null.
export function applyShot(state, name) {
  state.shot = name;
  state.started = true;
  state.startedAt = performance.now();
  const f = state.flags;

  if (name === 'cover') {
    // The complete game at a glance: dialogue open, two objects in the
    // inventory, hotspots sparkling on the painting, the chest and the lamp.
    f.metBram = true;
    f.catFed = true;
    state.cat.onChest = false;
    state.cat.x = 660; state.cat.y = 600;
    f.keyFound = true;
    takeItem(state, 'key');
    takeItem(state, 'oil');
    state.wren.x = 170; state.wren.tx = 170;
    openDialogue(state, 'Bram', [
      'The painting key! I’d forgotten I hid it there, forty years gone.',
      'That brass key opens the sea-chest. The oil and the spare wick are inside.',
    ]);
    return;
  }

  if (name === 'chest') {
    // The chest stands open, oil and wick in hand — no dialogue, so the
    // open chest, its contents and the three-item satchel are all visible.
    f.metBram = true;
    f.catFed = true;
    state.cat.onChest = false;
    state.cat.x = 660; state.cat.y = 600;
    f.keyFound = true;
    f.chestOpen = true;
    f.oilTaken = true;
    f.wickTaken = true;
    takeItem(state, 'oil');
    takeItem(state, 'wick');
    takeItem(state, 'matches');
    state.wren.x = 200; state.wren.tx = 200; state.wren.face = 1;
    return;
  }

  if (name === 'lamp') {
    // Oil in, wick trimmed, match in hand — one strike from the light.
    f.metBram = true;
    f.catFed = true;
    state.cat.onChest = false;
    state.cat.x = 660; state.cat.y = 600;
    f.keyFound = true;
    f.chestOpen = true;
    f.oilTaken = true;
    f.wickTaken = true;
    f.matchesTaken = true;
    f.lampOiled = true;
    f.lampWicked = true;
    takeItem(state, 'matches');
    state.wren.x = 1060; state.wren.tx = 1060; state.wren.face = 1;
    openDialogue(state, 'Wren', [
      'Oil and wick are ready. One match, and the light goes out over the water.',
    ]);
    return;
  }

  if (name === 'win') {
    // The lamp is lit: warm light, the beam, Bram's thanks.
    f.metBram = true;
    f.catFed = true;
    state.cat.onChest = false;
    state.cat.x = 660; state.cat.y = 600;
    f.keyFound = true;
    f.chestOpen = true;
    f.oilTaken = true;
    f.wickTaken = true;
    f.matchesTaken = true;
    f.lampOiled = true;
    f.lampWicked = true;
    f.lampLit = true;
    state.wren.x = 1060; state.wren.tx = 1060; state.wren.face = 1;
    openDialogue(state, 'Bram', [
      'There she burns, Wren! The beam is out over the water again.',
      'You did what forty years of keepers do in one night. The ships will see us.',
    ]);
    return;
  }
}
