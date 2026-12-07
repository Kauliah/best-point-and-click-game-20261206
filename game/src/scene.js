// Lamplight at Low Tide — the cottage, painted.
// One job: draw the room itself (walls, floor, window, furniture, lamp) on the
// canvas. Characters and hotspot sparkles live in render.js; this file only
// paints the place, with a dusk palette and a warm fire glow. Everything is
// drawn from code — no image files, no network.

import { GAME_W, GAME_H } from './state.js';

// Hotspot rectangles, in scene coordinates. puzzles.js imports these so the
// clickable areas always match what is painted.
export const HOTSPOT_RECTS = {
  window:    { x: 56,  y: 64,  w: 216, h: 224 },
  pantry:    { x: 316, y: 148, w: 104, h: 192 },
  painting:  { x: 476, y: 76,  w: 168, h: 164 },
  timetable: { x: 684, y: 88,  w: 104, h: 122 },
  fireplace: { x: 828, y: 128, w: 172, h: 342 },
  bram:      { x: 1186, y: 246, w: 84,  h: 226 },
  stove:     { x: 56,  y: 392, w: 184, h: 172 },
  chest:     { x: 296, y: 526, w: 196, h: 140 },
  table:     { x: 1020, y: 496, w: 160, h: 148 },
  cat:       { x: 352, y: 540, w: 84,  h: 72 },
  rug:       { x: 520, y: 584, w: 300, h: 88 },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function planks(ctx, x, y, w, h, base, seam, horizontal) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = seam;
  ctx.lineWidth = 1;
  const step = 34;
  ctx.beginPath();
  if (horizontal) {
    for (let py = y + step; py < y + h; py += step) {
      ctx.moveTo(x, py); ctx.lineTo(x + w, py);
    }
  } else {
    for (let px = x + step; px < x + w; px += step) {
      ctx.moveTo(px, y); ctx.lineTo(px, y + h);
    }
  }
  ctx.stroke();
}

function drawWindow(ctx, state, t) {
  const r = HOTSPOT_RECTS.window;
  // Frame.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(r.x - 8, r.y - 8, r.w + 16, r.h + 16);
  // Dusk sky over the sea.
  const sky = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  sky.addColorStop(0, '#2c3a5e');
  sky.addColorStop(0.55, '#7a5a72');
  sky.addColorStop(0.8, '#c97e4e');
  sky.addColorStop(1, '#1d2b45');
  ctx.fillStyle = sky;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  // Low sun sinking into cloud.
  ctx.fillStyle = '#e8a34e';
  ctx.beginPath(); ctx.arc(r.x + 150, r.y + 118, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(232,163,78,0.25)';
  ctx.beginPath(); ctx.arc(r.x + 150, r.y + 118, 34, 0, Math.PI * 2); ctx.fill();
  // Sea.
  ctx.fillStyle = '#22364e';
  ctx.fillRect(r.x, r.y + 150, r.w, r.h - 150);
  ctx.strokeStyle = 'rgba(220,230,240,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const wy = r.y + 168 + i * 16;
    ctx.beginPath();
    for (let px = 0; px <= r.w; px += 12) {
      const yy = wy + Math.sin(px / 26 + t * 1.4 + i * 2) * 3;
      if (px === 0) ctx.moveTo(r.x + px, yy); else ctx.lineTo(r.x + px, yy);
    }
    ctx.stroke();
  }
  // The lighthouse across the bay, dark — its lamp is out.
  ctx.fillStyle = '#141c2c';
  ctx.fillRect(r.x + 34, r.y + 78, 16, 74);
  ctx.beginPath();
  ctx.moveTo(r.x + 30, r.y + 78); ctx.lineTo(r.x + 42, r.y + 62); ctx.lineTo(r.x + 54, r.y + 78);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(r.x + 30, r.y + 66, 24, 8); // lamp room, dark
  ctx.fillStyle = 'rgba(20,28,44,0.9)';
  ctx.fillRect(r.x + 58, r.y + 138, 60, 14); // rocks
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(200,215,235,0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 14; i++) {
    const rx = r.x + ((i * 47 + 13) % r.w);
    const ry = r.y + ((i * 61 + t * 90) % r.h);
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 12);
  }
  ctx.stroke();
  // Mullions.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(r.x + r.w / 2 - 3, r.y, 6, r.h);
  ctx.fillRect(r.x, r.y + r.h / 2 - 3, r.w, 6);
  // Sill.
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(r.x - 12, r.y + r.h + 8, r.w + 24, 10);
}

function drawPantry(ctx, state) {
  const r = HOTSPOT_RECTS.pantry;
  ctx.fillStyle = '#4b3623';
  ctx.fillRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12);
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x + 6, r.y + 6, r.w - 12, r.h - 12);
  ctx.beginPath();
  ctx.moveTo(r.x + r.w / 2, r.y + 6); ctx.lineTo(r.x + r.w / 2, r.y + r.h - 6);
  ctx.stroke();
  ctx.fillStyle = '#d8b25e';
  ctx.beginPath(); ctx.arc(r.x + r.w - 16, r.y + r.h / 2, 6, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.catFed) {
    // A crack of light: something smells of fish in there.
    ctx.fillStyle = 'rgba(255,220,140,0.35)';
    ctx.fillRect(r.x + r.w / 2 - 2, r.y + 10, 4, r.h - 20);
  }
}

function drawPainting(ctx, state) {
  const r = HOTSPOT_RECTS.painting;
  // Gilt frame.
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(r.x - 8, r.y - 8, r.w + 16, r.h + 16);
  ctx.fillStyle = '#c9a13b';
  ctx.fillRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
  // The old lighthouse, painted the year Bram took the post.
  const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, '#e8c98a'); g.addColorStop(1, '#7a8a9a');
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = '#3a5a7a';
  ctx.fillRect(r.x, r.y + r.h * 0.62, r.w, r.h * 0.38);
  ctx.fillStyle = '#f4ead0';
  ctx.fillRect(r.x + r.w / 2 - 9, r.y + 18, 18, 88);
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(r.x + r.w / 2 - 12, r.y + 10, 24, 10);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 15, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(244,234,208,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(r.x + r.w / 2, r.y + 15); ctx.lineTo(r.x + 12, r.y + 40);
  ctx.moveTo(r.x + r.w / 2, r.y + 15); ctx.lineTo(r.x + r.w - 12, r.y + 40);
  ctx.stroke();
  // One corner has come loose — the glint of the hidden key.
  if (!state.flags.keyFound) {
    ctx.fillStyle = '#2c2c34';
    ctx.beginPath();
    ctx.moveTo(r.x + r.w, r.y + r.h);
    ctx.lineTo(r.x + r.w - 26, r.y + r.h);
    ctx.lineTo(r.x + r.w, r.y + r.h - 26);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(r.x + r.w - 8, r.y + r.h - 8, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawTimetable(ctx) {
  const r = HOTSPOT_RECTS.timetable;
  ctx.save();
  ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#efe3c2';
  ctx.fillRect(-r.w / 2, -r.h / 2, r.w, r.h);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  ctx.strokeRect(-r.w / 2 + 3, -r.h / 2 + 3, r.w - 6, r.h - 6);
  ctx.fillStyle = '#2c2c34';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDE TABLE', 0, -r.h / 2 + 22);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('High tide — 9 o’clock', 0, -r.h / 2 + 44);
  ctx.fillText('Storm on the rocks', 0, -r.h / 2 + 62);
  ctx.fillText('by the turn', 0, -r.h / 2 + 78);
  ctx.strokeStyle = '#6a5a3a';
  ctx.beginPath();
  ctx.moveTo(-r.w / 2 + 10, r.h / 2 - 18); ctx.lineTo(r.w / 2 - 10, r.h / 2 - 18);
  ctx.stroke();
  ctx.restore();
}

function drawFireplace(ctx, t) {
  const r = HOTSPOT_RECTS.fireplace;
  // Stone surround.
  ctx.fillStyle = '#6a6a72';
  ctx.fillRect(r.x - 10, r.y - 10, r.w + 20, r.h + 10);
  ctx.fillStyle = '#7d7d86';
  for (let sy = r.y - 6; sy < r.y + r.h; sy += 26) {
    for (let sx = r.x - 6; sx < r.x + r.w; sx += 44) {
      ctx.fillRect(sx, sy, 40, 22);
    }
  }
  // Hearth and firebox.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(r.x + 26, r.y + 120, r.w - 52, r.h - 120);
  // Fire: layered flickering tongues.
  const flick = Math.sin(t * 7) * 4 + Math.sin(t * 13.7) * 2;
  const cx = r.x + r.w / 2;
  const base = r.y + r.h - 8;
  const flame = (w, h, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - w, base);
    ctx.quadraticCurveTo(cx - w * 0.6, base - h * 0.7, cx + flick * 0.4, base - h);
    ctx.quadraticCurveTo(cx + w * 0.6, base - h * 0.7, cx + w, base);
    ctx.closePath(); ctx.fill();
  };
  flame(52, 96 + flick, 'rgba(214,90,30,0.9)');
  flame(38, 74 + flick * 1.4, 'rgba(240,150,40,0.95)');
  flame(22, 50 + flick * 1.8, 'rgba(255,220,120,0.95)');
  // Logs.
  ctx.fillStyle = '#3a2416';
  ctx.fillRect(cx - 44, base - 14, 88, 12);
  ctx.fillRect(cx - 40, base - 24, 80, 10);
  // Embers rising.
  ctx.fillStyle = 'rgba(255,180,80,0.85)';
  for (let i = 0; i < 5; i++) {
    const ey = base - 40 - ((t * 30 + i * 23) % 70);
    const ex = cx - 30 + ((i * 17 + 11) % 60) + Math.sin(t * 3 + i) * 3;
    ctx.beginPath(); ctx.arc(ex, ey, 2, 0, Math.PI * 2); ctx.fill();
  }
  // Mantel with an amber ship-in-a-bottle and a brass compass.
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(r.x - 14, r.y - 22, r.w + 28, 16);
  ctx.fillStyle = '#b07828';
  roundRect(ctx, r.x + 30, r.y - 46, 54, 22, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,140,0.6)';
  ctx.fillRect(r.x + 30, r.y - 46, 54, 5);
  ctx.fillStyle = '#d8b25e';
  ctx.beginPath(); ctx.arc(r.x + r.w - 44, r.y - 34, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath(); ctx.arc(r.x + r.w - 44, r.y - 34, 4, 0, Math.PI * 2); ctx.fill();
  // Warm glow spilling onto the room.
  const glow = ctx.createRadialGradient(cx, base - 40, 10, cx, base - 40, 320);
  glow.addColorStop(0, 'rgba(255,170,70,0.20)');
  glow.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, GAME_W, GAME_H);
}

function drawStove(ctx) {
  const r = HOTSPOT_RECTS.stove;
  ctx.fillStyle = '#1e1e24';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(r.x + 12, r.y + 12, r.w - 24, 46);
  // Kettle steaming.
  ctx.fillStyle = '#5a5a64';
  ctx.beginPath(); ctx.arc(r.x + 52, r.y + 34, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(r.x + 70, r.y + 18, 18, 8);
  ctx.strokeStyle = 'rgba(220,220,230,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(r.x + 52, r.y - 2); ctx.quadraticCurveTo(r.x + 58, r.y - 18, r.x + 50, r.y - 30);
  ctx.stroke();
  // The drawer that holds the matches.
  ctx.fillStyle = '#33333c';
  ctx.fillRect(r.x + 14, r.y + 78, r.w - 28, 34);
  ctx.strokeStyle = '#55555e';
  ctx.strokeRect(r.x + 14, r.y + 78, r.w - 28, 34);
  ctx.fillStyle = '#d8b25e';
  ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 95, 5, 0, Math.PI * 2); ctx.fill();
  // Little oven door.
  ctx.fillStyle = '#26262e';
  ctx.fillRect(r.x + 14, r.y + 126, r.w - 28, 34);
  ctx.strokeStyle = '#44444e';
  ctx.strokeRect(r.x + 14, r.y + 126, r.w - 28, 34);
}

function drawChest(ctx, state) {
  const r = HOTSPOT_RECTS.chest;
  const open = state.flags.chestOpen;
  // Body.
  ctx.fillStyle = '#5a3a1e';
  roundRect(ctx, r.x, r.y + 22, r.w, r.h - 22, 6); ctx.fill();
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x + 8, r.y + 30, r.w - 16, r.h - 38);
  // Brass bands.
  ctx.fillStyle = '#c9a13b';
  ctx.fillRect(r.x + 26, r.y + 22, 10, r.h - 22);
  ctx.fillRect(r.x + r.w - 36, r.y + 22, 10, r.h - 22);
  // Lid: closed, or swung open.
  ctx.fillStyle = '#6b4a2e';
  if (open) {
    // Lid swung open on its back hinge, leaning up against the wall.
    ctx.save();
    ctx.translate(r.x + 6, r.y + 26);
    ctx.rotate(-0.9);
    roundRect(ctx, 0, -26, r.w - 12, 26, 8); ctx.fill();
    ctx.restore();
    // Inside: oil bottle and wick, waiting to be taken.
    if (!state.flags.oilTaken) {
      ctx.fillStyle = '#2e6b34';
      roundRect(ctx, r.x + 60, r.y + 2, 26, 26, 6); ctx.fill();
      ctx.fillStyle = '#d8b25e';
      ctx.fillRect(r.x + 68, r.y - 4, 10, 8);
    }
    if (!state.flags.wickTaken) {
      ctx.strokeStyle = '#efe3c2';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(r.x + 120, r.y + 26); ctx.lineTo(r.x + 150, r.y + 4);
      ctx.stroke();
    }
  } else {
    roundRect(ctx, r.x, r.y, r.w, 28, 8); ctx.fill();
    // The brass lock.
    ctx.fillStyle = '#c9a13b';
    roundRect(ctx, r.x + r.w / 2 - 14, r.y + 14, 28, 22, 4); ctx.fill();
    ctx.fillStyle = '#2c2c34';
    ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 25, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(r.x + r.w / 2 - 2, r.y + 25, 4, 8);
  }
}

function drawTableAndLamp(ctx, state) {
  const r = HOTSPOT_RECTS.table;
  // Round table.
  ctx.fillStyle = '#4b3623';
  ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, r.y + 26, r.w / 2, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(r.x + r.w / 2 - 8, r.y + 40, 16, r.h - 40);
  ctx.fillRect(r.x + 30, r.y + r.h - 8, r.w - 60, 10);
  // The great lamp: brass base, glass chimney, dark until lit.
  const lx = r.x + r.w / 2;
  const ly = r.y - 6;
  ctx.fillStyle = '#c9a13b';
  ctx.beginPath(); ctx.ellipse(lx, ly + 26, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(lx - 8, ly - 6, 16, 34);
  ctx.fillStyle = state.flags.lampLit ? 'rgba(255,230,160,0.95)' : 'rgba(200,210,215,0.5)';
  ctx.beginPath();
  ctx.moveTo(lx - 16, ly - 4);
  ctx.quadraticCurveTo(lx - 20, ly - 52, lx - 8, ly - 56);
  ctx.lineTo(lx + 8, ly - 56);
  ctx.quadraticCurveTo(lx + 20, ly - 52, lx + 16, ly - 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(lx - 10, ly - 62, 20, 8);
  if (state.flags.lampLit) {
    // The lamp is lit: warm glow, and its beam sweeping out toward the sea.
    const glow = ctx.createRadialGradient(lx, ly - 30, 6, lx, ly - 30, 420);
    glow.addColorStop(0, 'rgba(255,220,130,0.55)');
    glow.addColorStop(0.5, 'rgba(255,200,100,0.18)');
    glow.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, GAME_W, GAME_H);
    ctx.fillStyle = 'rgba(255,236,170,0.55)';
    ctx.beginPath();
    ctx.moveTo(lx - 8, ly - 40);
    ctx.lineTo(60, ly - 150);
    ctx.lineTo(60, ly + 10);
    ctx.lineTo(lx - 8, ly - 10);
    ctx.closePath(); ctx.fill();
  }
  // A book and a mug on the table, for the keeper's long nights.
  ctx.fillStyle = '#7a2e2e';
  ctx.fillRect(r.x + 22, r.y + 12, 34, 8);
  ctx.fillStyle = '#3a5a7a';
  ctx.fillRect(r.x + r.w - 56, r.y + 10, 20, 16);
}

function drawRug(ctx) {
  const r = HOTSPOT_RECTS.rug;
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a13b';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2 - 12, r.h / 2 - 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#efe3c2';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2 - 30, r.h / 2 - 22, 0, 0, Math.PI * 2); ctx.stroke();
}

// Paint the whole room. t is seconds since the game started (for fire, sea, rain).
export function drawScene(ctx, state, t) {
  // Wall: warm wooden planks, dusk-dark at the top.
  planks(ctx, 0, 0, GAME_W, 480, '#5d4126', 'rgba(0,0,0,0.25)', false);
  const dusk = ctx.createLinearGradient(0, 0, 0, 480);
  dusk.addColorStop(0, 'rgba(30,30,60,0.35)');
  dusk.addColorStop(1, 'rgba(30,30,60,0)');
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, GAME_W, 480);
  // Floor: darker boards.
  planks(ctx, 0, 480, GAME_W, GAME_H - 480, '#4a3220', 'rgba(0,0,0,0.35)', true);
  // Skirting.
  ctx.fillStyle = '#33220f';
  ctx.fillRect(0, 470, GAME_W, 12);

  drawWindow(ctx, state, t);
  drawPantry(ctx, state);
  drawPainting(ctx, state);
  drawTimetable(ctx);
  drawFireplace(ctx, t);
  drawStove(ctx);
  drawRug(ctx);
  drawChest(ctx, state);
  drawTableAndLamp(ctx, state);
}
