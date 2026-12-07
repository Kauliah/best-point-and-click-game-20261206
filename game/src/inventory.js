// Lamplight at Low Tide — inventory.
// One job: the inventory strip. It paints each carried item as a small canvas
// icon (drawn in code, like everything else), shows the item's name, lets the
// player pick an item up for use, and reports what is selected. The strip is
// DOM; the icons are tiny canvases this file paints.

import { ITEMS } from './state.js';
import { playClick } from './audio.js';

// Paint one item's icon on a 44x44 canvas.
export function paintIcon(canvas, id) {
  const ctx = canvas.getContext('2d');
  const s = canvas.width;
  ctx.clearRect(0, 0, s, s);
  ctx.lineWidth = 2;
  if (id === 'fish') {
    ctx.strokeStyle = '#8a9ab0';
    ctx.fillStyle = '#b8c8d8';
    ctx.beginPath();
    ctx.ellipse(s / 2, s / 2, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s / 2 + 13, s / 2); ctx.lineTo(s / 2 + 21, s / 2 - 7);
    ctx.lineTo(s / 2 + 21, s / 2 + 7); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2c2c34';
    ctx.beginPath(); ctx.arc(s / 2 - 8, s / 2 - 2, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a9ab0';
    ctx.beginPath(); ctx.moveTo(s / 2 - 2, s / 2 - 5); ctx.lineTo(s / 2 - 2, s / 2 + 5); ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d8b25e';
    ctx.fillStyle = '#d8b25e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s / 2 - 6, s / 2 - 8, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s / 2 - 6, s / 2 - 1); ctx.lineTo(s / 2 - 6, s / 2 + 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s / 2 - 6, s / 2 + 10); ctx.lineTo(s / 2 + 2, s / 2 + 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s / 2 - 6, s / 2 + 16); ctx.lineTo(s / 2 + 2, s / 2 + 16); ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#2e6b34';
    ctx.beginPath();
    ctx.moveTo(s / 2 - 9, s / 2 - 2);
    ctx.quadraticCurveTo(s / 2 - 12, s / 2 + 16, s / 2, s / 2 + 16);
    ctx.quadraticCurveTo(s / 2 + 12, s / 2 + 16, s / 2 + 9, s / 2 - 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8b25e';
    ctx.fillRect(s / 2 - 3, s / 2 - 14, 6, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(s / 2 - 6, s / 2 + 2, 3, 10);
  } else if (id === 'wick') {
    ctx.strokeStyle = '#efe3c2';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(s / 2 - 12, s / 2 + 12);
    ctx.quadraticCurveTo(s / 2, s / 2 - 14, s / 2 + 12, s / 2 - 12);
    ctx.stroke();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(s / 2 - 12, s / 2 + 12); ctx.lineTo(s / 2 + 12, s / 2 + 12); ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#7a2e2e';
    ctx.fillRect(s / 2 - 12, s / 2 - 12, 24, 24);
    ctx.strokeStyle = '#c9a13b';
    ctx.lineWidth = 2;
    ctx.strokeRect(s / 2 - 12, s / 2 - 12, 24, 24);
    ctx.strokeStyle = '#efe3c2';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const y = s / 2 - 6 + i * 6;
      ctx.beginPath(); ctx.moveTo(s / 2 - 8, y); ctx.lineTo(s / 2 + 8, y); ctx.stroke();
    }
    ctx.fillStyle = '#e8a34e';
    ctx.beginPath(); ctx.arc(s / 2 + 8, s / 2 - 6, 2.5, 0, Math.PI * 2); ctx.fill();
  }
}

// Rebuild the strip's DOM from the state's inventory.
export function renderInventory(state, stripEl, onSelect) {
  stripEl.innerHTML = '';
  if (state.inventory.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'inv-empty';
    empty.textContent = 'Pockets empty — click things in the room to pick them up.';
    stripEl.appendChild(empty);
    return;
  }
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const slot = document.createElement('button');
    slot.className = 'inv-slot' + (state.selected === id ? ' selected' : '');
    slot.type = 'button';
    slot.title = item.hint;
    slot.setAttribute('aria-label', item.name + ': ' + item.hint);
    const icon = document.createElement('canvas');
    icon.width = 44; icon.height = 44;
    icon.className = 'inv-icon';
    paintIcon(icon, id);
    const label = document.createElement('span');
    label.className = 'inv-name';
    label.textContent = item.name;
    slot.appendChild(icon);
    slot.appendChild(label);
    slot.addEventListener('click', (ev) => {
      ev.stopPropagation();
      playClick();
      onSelect(id);
    });
    stripEl.appendChild(slot);
  }
}
