// Lamplight at Low Tide — rendering.
// One job: bring the room to life. The animation loop, Wren walking to a
// clicked hotspot, Bram standing by the fire, Marlow the cat, and the small
// pulsing sparkles that mark what can be touched. The room itself is painted
// by scene.js; this file paints the people (and the cat) on top of it.

import { GAME_W, GAME_H, FLOOR_Y } from './state.js';
import { drawScene } from './scene.js';
import { hotspotAt, standPoint } from './puzzles.js';
import { playStep } from './audio.js';

// --- Characters, drawn as readable silhouettes with a few true colours. ---

function drawWren(ctx, state, t) {
  const w = state.wren;
  const bob = w.walking ? Math.abs(Math.sin(t * 10)) * 3 : Math.sin(t * 2) * 1;
  const x = w.x;
  const y = FLOOR_Y - bob;
  const f = w.face; // 1 faces right, -1 faces left
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(f, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 4, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Legs, stepping when walking.
  const step = w.walking ? Math.sin(t * 10) * 8 : 0;
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -46); ctx.lineTo(-4 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -46); ctx.lineTo(4 - step, 0); ctx.stroke();
  // Teal coat.
  ctx.fillStyle = '#2e6b6b';
  ctx.beginPath();
  ctx.moveTo(-14, -88); ctx.lineTo(14, -88); ctx.lineTo(18, -44); ctx.lineTo(-18, -44);
  ctx.closePath(); ctx.fill();
  // Red scarf — Wren's one bright colour, readable at a glance.
  ctx.fillStyle = '#b03030';
  ctx.fillRect(-10, -92, 20, 8);
  ctx.beginPath();
  ctx.moveTo(6, -86); ctx.lineTo(16, -70 + Math.sin(t * 3) * 2); ctx.lineTo(10, -70); ctx.lineTo(4, -86);
  ctx.closePath(); ctx.fill();
  // Arms.
  ctx.strokeStyle = '#2e6b6b';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-12, -84); ctx.lineTo(-20, -58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -84); ctx.lineTo(20, -58); ctx.stroke();
  // Head and hair.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(0, -102, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2e1a';
  ctx.beginPath(); ctx.arc(0, -106, 11, Math.PI, 0); ctx.fill();
  ctx.fillRect(-11, -106, 5, 16);
  ctx.restore();
}

function drawBram(ctx, t) {
  const x = 1228;
  const y = 470;
  const breathe = Math.sin(t * 1.5) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 4, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Yellow oilskin coat — the keeper reads by silhouette alone.
  ctx.fillStyle = '#c9a13b';
  ctx.beginPath();
  ctx.moveTo(-18, -120); ctx.lineTo(18, -120); ctx.lineTo(24, -52); ctx.lineTo(-24, -52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(-24, -56, 48, 6);
  // Legs and boots.
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -52); ctx.lineTo(-8, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -52); ctx.lineTo(8, 0); ctx.stroke();
  // Arms, one hand warming toward the fire.
  ctx.strokeStyle = '#c9a13b';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-16, -112); ctx.lineTo(-30, -78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -112); ctx.lineTo(28, -86); ctx.stroke();
  // Head, grey beard, flat cap.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(0, -134, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.moveTo(-11, -128); ctx.quadraticCurveTo(0, -106 + breathe, 11, -128);
  ctx.lineTo(8, -118); ctx.lineTo(-8, -118);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a3a44';
  ctx.beginPath(); ctx.arc(0, -142, 13, Math.PI, 0); ctx.fill();
  ctx.fillRect(-14, -144, 28, 5);
  ctx.restore();
}

function drawCat(ctx, state, t) {
  const c = state.cat;
  const asleep = !state.flags.catFed;
  const breathe = Math.sin(t * 2.2) * 1.2;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 6, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Orange tabby, curled asleep or sitting up, tail curled round.
  ctx.fillStyle = '#c97e2e';
  ctx.beginPath(); ctx.ellipse(0, 0, 24, 12 + breathe * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a1a';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(i * 8 - 3, -10); ctx.lineTo(i * 8 - 3, 8); ctx.stroke();
  }
  // Head with ears.
  const hx = asleep ? 20 : 16;
  const hy = asleep ? -6 : -16;
  ctx.fillStyle = '#c97e2e';
  ctx.beginPath(); ctx.arc(hx, hy, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(hx - 8, hy - 6); ctx.lineTo(hx - 10, hy - 14); ctx.lineTo(hx - 2, hy - 9);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(hx + 8, hy - 6); ctx.lineTo(hx + 10, hy - 14); ctx.lineTo(hx + 2, hy - 9);
  ctx.closePath(); ctx.fill();
  if (asleep) {
    // Closed eye: a curved line.
    ctx.strokeStyle = '#4a2e1a';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(hx + 2, hy, 3, 0.2, Math.PI - 0.2); ctx.stroke();
  } else {
    ctx.fillStyle = '#2c2c34';
    ctx.beginPath(); ctx.arc(hx + 3, hy - 1, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  // Tail curled round the body.
  ctx.strokeStyle = '#c97e2e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, 4);
  ctx.quadraticCurveTo(-32, 10, -24, 14 + Math.sin(t * 1.8) * 2);
  ctx.stroke();
  ctx.restore();
}

// --- Hotspot sparkles: the small pulsing diamonds that say "touch me". ---

function drawSparkle(ctx, x, y, t, phase) {
  const p = 0.6 + 0.4 * Math.sin(t * 2.4 + phase);
  const r = 12 + p * 4;
  ctx.save();
  ctx.translate(x, y);
  // A soft halo first, so the marker reads even over dark wood.
  ctx.fillStyle = `rgba(255,220,120,${0.22 + p * 0.16})`;
  ctx.beginPath(); ctx.arc(0, 0, r + 11, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = `rgba(255,233,168,${0.7 + p * 0.3})`;
  ctx.fillRect(-r / 2, -r / 2, r, r);
  ctx.strokeStyle = 'rgba(60,40,10,0.9)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-r / 2, -r / 2, r, r);
  ctx.fillStyle = 'rgba(255,255,240,0.95)';
  ctx.fillRect(-1.5, -1.5, 3, 3);
  ctx.restore();
}

// The renderer's public surface: it owns the loop and the input.
export function createRenderer(canvas, state, onHotspot) {
  const ctx = canvas.getContext('2d');
  let hotspots = [];
  let hover = null;
  let lastT = 0;
  let stepTimer = 0;

  function resize() {
    const scale = Math.min(window.innerWidth / GAME_W, window.innerHeight / GAME_H);
    canvas.style.width = `${Math.floor(GAME_W * scale)}px`;
    canvas.style.height = `${Math.floor(GAME_H * scale)}px`;
  }
  window.addEventListener('resize', resize);
  resize();

  function toScene(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (GAME_W / rect.width),
      y: (ev.clientY - rect.top) * (GAME_H / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (ev) => {
    const p = toScene(ev);
    hotspots = state.hotspots;
    hover = hotspotAt(hotspots, p.x, p.y);
    const label = document.getElementById('cursor-label');
    if (hover && !state.dialogue && state.started) {
      canvas.style.cursor = 'pointer';
      label.textContent = state.selected
        ? `Use ${state.selected} on ${hover.label.replace(/^(Look at|Talk to|Open|Warm hands by) /, '').toLowerCase()}`
        : hover.label;
      label.style.left = `${ev.clientX + 14}px`;
      label.style.top = `${ev.clientY + 10}px`;
      label.classList.add('show');
    } else {
      canvas.style.cursor = state.started ? 'default' : 'pointer';
      label.classList.remove('show');
    }
  });

  canvas.addEventListener('mouseleave', () => {
    hover = null;
    document.getElementById('cursor-label').classList.remove('show');
  });

  canvas.addEventListener('click', (ev) => {
    if (!state.started || state.dialogue || state.ending) return;
    const p = toScene(ev);
    hotspots = state.hotspots;
    const hot = hotspotAt(hotspots, p.x, p.y);
    if (hot) {
      onHotspot(hot);
    } else {
      // Clicking the floor just walks there.
      state.wren.tx = Math.max(60, Math.min(GAME_W - 60, p.x));
      state.wren.face = state.wren.tx >= state.wren.x ? 1 : -1;
    }
  });

  function frame(now) {
    const t = now / 1000;
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
    lastT = now;

    // Walk Wren toward the target, one step-sound per stride.
    const w = state.wren;
    const dx = w.tx - w.x;
    if (Math.abs(dx) > 4) {
      w.walking = true;
      w.face = dx > 0 ? 1 : -1;
      const step = 260 * dt;
      w.x += Math.sign(dx) * Math.min(Math.abs(dx), step);
      stepTimer += dt;
      if (stepTimer > 0.34) { stepTimer = 0; playStep(); }
    } else {
      w.walking = false;
      w.x = w.tx;
    }

    ctx.clearRect(0, 0, GAME_W, GAME_H);
    drawScene(ctx, state, t);
    drawCat(ctx, state, t);
    drawBram(ctx, t);
    drawWren(ctx, state, t);

    // Sparkles over the hotspots that can still change the story.
    if (state.started && !state.dialogue && !state.ending) {
      hotspots = state.hotspots;
      for (const hot of hotspots) {
        if (hot.id === 'rug') continue; // the rug is scenery, not a puzzle
        const cx = hot.rect.x + hot.rect.w / 2;
        const cy = hot.rect.y + (hot.id === 'chest' ? 8 : hot.rect.h * 0.25);
        drawSparkle(ctx, cx, cy, t, hot.rect.x);
      }
    }
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
  return { resize };
}

// Walk Wren to a hotspot, then run its action. Called by main.js on a click.
export function walkThen(state, hot, run) {
  state.wren.tx = standPoint(hot);
  state.wren.face = state.wren.tx >= state.wren.x ? 1 : -1;
  const check = () => {
    if (Math.abs(state.wren.tx - state.wren.x) > 6) {
      setTimeout(check, 60);
      return;
    }
    run();
  };
  check();
}
