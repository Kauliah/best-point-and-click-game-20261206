// Lamplight at Low Tide — puzzles.
// One job: what happens when Wren touches something. Every hotspot in the
// cottage, its label and verb, and the puzzle chain: fish → cat → painting
// key → sea-chest → oil and wick → matches → lamp. Each action walks Wren
// over first (render.js), then runs here. Bram remembers the flags, so the
// dialogue and the room answer differently as the story moves.

import { HOTSPOT_RECTS } from './scene.js';
import { hasItem, takeItem, dropItem } from './state.js';
import { bramGreeting, openDialogue, LOOK_LINES, winLines } from './dialogue.js';
import { playPickup, playUnlock, playPurr, playLampLit, playDeny } from './audio.js';

// A hotspot: where it is, what the cursor says, and what it does when used.
// `use` receives (state, itemId|null, done) and may open dialogue, take
// items, or flip flags. `label` is what the cursor shows on hover.
function hotspot(id, rectKey, label, use) {
  return { id, rect: HOTSPOT_RECTS[rectKey], label, use };
}

function say(state, speaker, lines, onDone) {
  openDialogue(state, speaker, lines, onDone);
}

export function buildHotspots(state) {
  return [
    hotspot('window', 'window', 'Look at the storm', (s) => {
      say(s, ...LOOK_LINES.window(s));
    }),
    hotspot('pantry', 'pantry', 'Open the pantry', (s, item) => {
      if (item) { say(s, 'Wren', ['That won’t help with the pantry.']); return; }
      if (hasItem(s, 'fish')) {
        say(s, 'Wren', ['The pantry is empty now — just the smell of dried fish and salt.']);
        return;
      }
      playPickup();
      takeItem(s, 'fish');
      s.steps += 1;
      say(s, 'Wren', [
        'Dried fish, wrapped in paper. Marlow’s favourite — he can smell it from the tower.',
        'If I want that cat off the sea-chest, this is the price.',
      ]);
    }),
    hotspot('painting', 'painting', 'Look at the painting', (s, item) => {
      if (item) { say(s, 'Wren', ['That doesn’t belong behind the painting.']); return; }
      if (!s.flags.keyFound) {
        if (!s.flags.catFed) {
          say(s, 'Wren', [
            'The old lighthouse, painted the year Bram took the post. One corner of the canvas has come loose…',
            'But Marlow is asleep below it, and I’d rather not wake a cat guarding his treasure.',
          ]);
          return;
        }
        playPickup();
        s.flags.keyFound = true;
        takeItem(s, 'key');
        s.steps += 1;
        say(s, 'Wren', [
          'There — behind the loose corner. A brass key, shaped like a tiny anchor.',
          'Bram hid it here forty years ago. It has to fit the sea-chest.',
        ]);
        return;
      }
      say(s, 'Wren', ['The old lighthouse, lit and proud. One day the real one will shine like that again.']);
    }),
    hotspot('timetable', 'timetable', 'Read the tide table', (s) => {
      say(s, ...LOOK_LINES.timetable(s));
    }),
    hotspot('fireplace', 'fireplace', 'Warm hands by the fire', (s) => {
      say(s, ...LOOK_LINES.fireplace());
    }),
    hotspot('bram', 'bram', 'Talk to Keeper Bram', (s) => {
      const [speaker, lines] = bramGreeting(s);
      say(s, speaker, lines);
    }),
    hotspot('stove', 'stove', 'Open the stove drawer', (s, item) => {
      if (item) { say(s, 'Wren', ['The stove doesn’t need that.']); return; }
      if (hasItem(s, 'matches') || s.flags.matchesTaken) {
        say(s, 'Wren', ['The drawer is empty now. The kettle steams, patient as ever.']);
        return;
      }
      playPickup();
      s.flags.matchesTaken = true;
      takeItem(s, 'matches');
      s.steps += 1;
      say(s, 'Wren', [
        'Matches, dry as bone, in the drawer by the stove. One good strike is all the lamp needs.',
      ]);
    }),
    hotspot('chest', 'chest', 'Open the sea-chest', (s, item) => {
      if (s.flags.chestOpen) {
        if (!s.flags.oilTaken || !s.flags.wickTaken) {
          if (!s.flags.oilTaken) { s.flags.oilTaken = true; takeItem(s, 'oil'); }
          if (!s.flags.wickTaken) { s.flags.wickTaken = true; takeItem(s, 'wick'); }
          playPickup();
          s.steps += 1;
          say(s, 'Wren', [
            'Lamp oil, and a spare wick wrapped in oilcloth. Everything the lamp needs — except a flame.',
          ]);
        } else {
          say(s, 'Wren', ['The chest stands open and empty. Salt, rope, and forty years of voyages.']);
        }
        return;
      }
      if (s.cat.onChest) {
        say(s, 'Wren', [
          'Marlow is asleep on the lid, curled tight as a knot. He won’t move for anything —',
          '— unless it smells of fish.',
        ]);
        return;
      }
      if (item === 'key') {
        playUnlock();
        dropItem(s, 'key');
        s.flags.chestOpen = true;
        s.steps += 1;
        say(s, 'Wren', [
          'The brass key turns with a sigh. The lid creaks open on forty years of lamplight.',
          'Inside: a bottle of lamp oil and a spare wick, wrapped in oilcloth.',
        ], () => {
          // Hand the contents over as soon as the lid line closes.
          if (!s.flags.oilTaken) { s.flags.oilTaken = true; takeItem(s, 'oil'); }
          if (!s.flags.wickTaken) { s.flags.wickTaken = true; takeItem(s, 'wick'); }
          playPickup();
        });
        return;
      }
      playDeny();
      say(s, 'Wren', ['Locked tight. The keyhole is brass, shaped like a tiny anchor. I need the key.']);
    }),
    // The cat moves: its clickable area follows where it sleeps.
    { id: 'cat', rect: { x: state.cat.x - 42, y: state.cat.y - 30, w: 84, h: 72 },
      label: 'Marlow the cat', use: (s, item) => {
      if (item === 'fish') {
        playPurr();
        dropItem(s, 'fish');
        s.flags.catFed = true;
        s.cat.onChest = false;
        s.cat.x = 660; s.cat.y = 600;
        s.steps += 1;
        say(s, 'Wren', [
          'Marlow wakes, sniffs the fish, and eats it in three neat bites.',
          'Then he trots off to the rug, tail high, and settles where the fire warms him. The chest is mine now.',
        ]);
        return;
      }
      if (s.flags.catFed) {
        playPurr();
        say(s, 'Wren', ['Marlow purrs on the rug, full and warm. He flicks an ear at me, as if to say: go on, then.']);
        return;
      }
      say(s, 'Wren', [
        'Marlow, the keeper’s cat, asleep on the sea-chest, guarding it like treasure.',
        'He opens one eye. That eye says: fish, or nothing.',
      ]);
    } },
    hotspot('table', 'table', 'The great lamp', (s, item) => {
      if (s.flags.lampLit) {
        say(s, 'Bram', ['She’s burning bright, Wren. Leave her be — the ships are watching.']);
        return;
      }
      if (item === 'oil' && !s.flags.lampOiled) {
        playPickup();
        dropItem(s, 'oil');
        s.flags.lampOiled = true;
        s.steps += 1;
        say(s, 'Wren', ['Oil glugs into the reservoir. The lamp smells of kerosene and sea air now.']);
        return;
      }
      if (item === 'wick' && s.flags.lampOiled && !s.flags.lampWicked) {
        playPickup();
        dropItem(s, 'wick');
        s.flags.lampWicked = true;
        s.steps += 1;
        say(s, 'Wren', ['The new wick sits true in its holder, trimmed and ready.']);
        return;
      }
      if (item === 'matches' && s.flags.lampOiled && s.flags.lampWicked) {
        playLampLit();
        dropItem(s, 'matches');
        s.flags.lampLit = true;
        s.steps += 1;
        const [speaker, lines] = winLines();
        say(s, speaker, lines, () => { s.ending = true; });
        return;
      }
      if (item) {
        playDeny();
        const why = !s.flags.lampOiled
          ? 'The lamp is dry. It needs oil first.'
          : !s.flags.lampWicked
            ? 'The lamp has oil, but the old wick is burnt down. It needs a fresh wick.'
            : 'Oil and wick are ready. Now it needs a flame — a match.';
        say(s, 'Wren', [why]);
        return;
      }
      const need = !s.flags.lampOiled
        ? 'The great lamp, cold and dark. It needs oil, a fresh wick, and a flame.'
        : !s.flags.lampWicked
          ? 'The lamp has oil now. Its wick is burnt down to nothing — it needs a fresh one.'
          : 'Oil and wick are ready. One match, and the light goes out over the water.';
      say(s, 'Wren', [need]);
    }),
    hotspot('rug', 'rug', 'Look at the rug', (s) => {
      say(s, ...LOOK_LINES.rug());
    }),
  ];
}

// Find the hotspot under a scene point, or null. Later hotspots win ties
// (the cat sits in front of the chest, Bram in front of the fireplace).
export function hotspotAt(hotspots, x, y) {
  for (let i = hotspots.length - 1; i >= 0; i--) {
    const r = hotspots[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return hotspots[i];
  }
  return null;
}

// Where Wren should stand to use a hotspot: the floor point below its centre.
export function standPoint(hot) {
  const cx = hot.rect.x + hot.rect.w / 2;
  const clamped = Math.max(90, Math.min(1190, cx));
  return clamped;
}
