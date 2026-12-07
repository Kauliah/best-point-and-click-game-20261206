// Lamplight at Low Tide — game state.
// One job: hold everything the game remembers (flags, inventory, Wren, dialogue)
// and the small item catalogue. No drawing, no DOM, no decisions here.

export const GAME_W = 1280;
export const GAME_H = 720;
export const FLOOR_Y = 648; // where Wren's feet walk

// The five things Wren can carry. Each has a short name, a one-line use hint,
// and an icon key that inventory.js knows how to paint on a tiny canvas.
export const ITEMS = {
  fish:   { id: 'fish',   name: 'Dried fish',  hint: 'Marlow the cat would trade anything for this.' },
  key:    { id: 'key',    name: 'Brass key',   hint: 'Shaped like a tiny anchor. It fits the sea-chest.' },
  oil:    { id: 'oil',    name: 'Lamp oil',    hint: 'Pour it into the lamp’s reservoir.' },
  wick:   { id: 'wick',   name: 'Spare wick',  hint: 'A fresh wick for the great lamp.' },
  matches:{ id: 'matches',name: 'Matches',     hint: 'Dry as bone. Strike one near the lamp.' },
};

export function createState() {
  return {
    // Story flags — the keeper and the cat remember every one of these.
    flags: {
      metBram: false,      // Wren has spoken to Bram
      catFed: false,       // Marlow ate the fish and left the chest
      keyFound: false,     // brass key taken from behind the painting
      chestOpen: false,    // sea-chest unlocked
      oilTaken: false,
      wickTaken: false,
      matchesTaken: false,
      lampOiled: false,
      lampWicked: false,
      lampLit: false,      // the win flag
      readTimetable: false,
      lookedWindow: false,
    },
    inventory: [],         // array of item ids, in the order taken
    selected: null,        // id of the inventory item held for use, or null
    dialogue: null,        // { speaker, lines: [..], index } or null
    ending: false,         // win panel shown
    started: false,        // title screen dismissed
    wren: { x: 180, tx: 180, walking: false, face: 1, bob: 0 },
    cat: { x: 396, y: 530, onChest: true }, // Marlow starts asleep on the chest
    steps: 0,              // clicks that did something, shown on the win panel
    startedAt: 0,
    shot: null,            // ?shot= preset name, set by shots.js
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function takeItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
  if (state.selected === id) state.selected = null;
}

export function dropItem(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selected === id) state.selected = null;
}

// The one-line objective the player always sees at the top of the screen.
export function objective(state) {
  if (state.flags.lampLit) return 'The lamp is lit — the ships are safe tonight.';
  if (state.flags.chestOpen) return 'Oil and wick in hand — tend the lamp on the table.';
  if (state.flags.keyFound) return 'The brass key fits the sea-chest. Open it.';
  if (state.flags.catFed) return 'Marlow has moved. Look behind the painting.';
  if (state.flags.metBram) return 'The lamp is out. Find the key, the oil and a flame.';
  return 'Talk to Keeper Bram — the lamp has gone out.';
}
