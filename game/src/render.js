// Canvas painter for The Brass Tidework. Every plate is a sunlit canal-lock
// market painted edge to edge: houses, stalls, boats, bunting, towpath
// clutter. The right-hand twin re-paints 13 objects exactly as the generator
// lists them, so what the player hunts is what the verifier counted.

import { PLATE_W, PLATE_H } from './generator.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

const ALT = { '#ef476f': '#06d6a0', '#ffd60a': '#8338ec', '#06d6a0': '#ef476f' };

function alteredColor(el) {
  if (el.color2 && el.color2 !== el.color) return el.color2;
  return ALT[el.color] || '#118ab2';
}

// One market object, painted at its element box. `mode` is how Captain Silt
// changed it on the right-hand plate (null on the honest left plate).
function drawObject(ctx, el, mode, timeMs) {
  if (mode === 'vanish') return;
  let { x, y, w, h } = el;
  let color = el.color;
  if (mode === 'colour') color = alteredColor(el);
  if (mode === 'resize') {
    const s = el.variant % 2 === 0 ? 1.5 : 0.6;
    x += (w - w * s) / 2; y += (h - h * s) / 2; w *= s; h *= s;
  }
  if (mode === 'drift') {
    x += 18 + Math.sin(timeMs / 900 + el.x) * 3;
    y -= 5;
  }
  ctx.save();
  if (mode === 'mirror') {
    ctx.translate(x + w / 2, 0);
    ctx.scale(-1, 1);
    ctx.translate(-(x + w / 2), 0);
  }
  const cx = x + w / 2;
  switch (el.noun) {
    case 'awning': {
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? '#ffffff' : color;
        ctx.beginPath();
        ctx.moveTo(x + (w / 6) * i, y + h);
        ctx.lineTo(x + (w / 6) * i + 6, y);
        ctx.lineTo(x + (w / 6) * (i + 1) + 6, y);
        ctx.lineTo(x + (w / 6) * (i + 1), y + h);
        ctx.fill();
      }
      ctx.fillStyle = color;
      for (let i = 0; i < 6; i++) circle(ctx, x + (w / 6) * (i + 0.5), y + h, 5, i % 2 ? '#ffffff' : color);
      break;
    }
    case 'lantern': {
      ctx.strokeStyle = '#5a3d1e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, y - 6); ctx.lineTo(cx, y + 2); ctx.stroke();
      rr(ctx, x, y + 2, w, h - 2, 5); ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#5a3d1e'; ctx.stroke();
      circle(ctx, cx, y + h / 2 + 1, 3.5, '#fff7cc');
      break;
    }
    case 'signboard': {
      rr(ctx, x, y, w, h, 3); ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#5a3d1e'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(9, h - 6)}px Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(el.word || 'TEA', cx, y + h / 2 + 1);
      break;
    }
    case 'sail': {
      ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 4, y + h); ctx.lineTo(x + 4, y); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + 7, y + 4); ctx.lineTo(x + w, y + h - 8); ctx.lineTo(x + 7, y + h - 8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.moveTo(x + 7, y + h * 0.45); ctx.lineTo(x + w * 0.62, y + h - 8); ctx.lineTo(x + 7, y + h - 8);
      ctx.closePath(); ctx.fill();
      circle(ctx, x + w * 0.42, y + h * 0.58, 6, el.color2);
      break;
    }
    case 'crate': {
      rr(ctx, x, y, w, h, 2); ctx.fillStyle = '#c98a4b'; ctx.fill();
      ctx.strokeStyle = '#7c4a21'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
      ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
      ctx.stroke();
      circle(ctx, cx, y + 2, 5, color);
      circle(ctx, cx - 8, y + 3, 4.5, el.color2);
      circle(ctx, cx + 8, y + 3, 4.5, '#ffd60a');
      break;
    }
    case 'barrel': {
      rr(ctx, x, y, w, h, 6); ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = 'rgba(90,61,30,0.8)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.3); ctx.lineTo(x + w, y + h * 0.3);
      ctx.moveTo(x, y + h * 0.7); ctx.lineTo(x + w, y + h * 0.7);
      ctx.stroke();
      break;
    }
    case 'window': {
      rr(ctx, x, y, w, h, 2); ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, y); ctx.lineTo(cx, y + h);
      ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
      ctx.stroke();
      ctx.fillStyle = '#e63946';
      ctx.fillRect(x - 2, y + h, w + 4, 4);
      break;
    }
    case 'bunting flag': {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(cx, y + h);
      ctx.closePath(); ctx.fill();
      circle(ctx, cx, y + h * 0.38, 2.6, '#ffffff');
      break;
    }
    case 'chimney': {
      ctx.fillStyle = '#b5654d'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = color; ctx.fillRect(x - 2, y - 4, w + 4, 6);
      circle(ctx, cx + 3, y - 12, 4, 'rgba(255,255,255,0.85)');
      circle(ctx, cx + 8, y - 19, 5.5, 'rgba(255,255,255,0.7)');
      break;
    }
    case 'flower pot': {
      ctx.fillStyle = '#c75146';
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.4); ctx.lineTo(x + w, y + h * 0.4);
      ctx.lineTo(x + w * 0.82, y + h); ctx.lineTo(x + w * 0.18, y + h);
      ctx.closePath(); ctx.fill();
      circle(ctx, cx, y + h * 0.3, 6, '#2a9d4f');
      circle(ctx, cx - 5, y + h * 0.22, 4, color);
      circle(ctx, cx + 5, y + h * 0.2, 4, el.color2);
      circle(ctx, cx, y + h * 0.08, 4, '#ffd60a');
      break;
    }
    case 'parasol': {
      ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, y + 8); ctx.lineTo(cx, y + h + 26); ctx.stroke();
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#ffffff' : color;
        ctx.beginPath();
        ctx.moveTo(cx, y);
        ctx.arc(cx, y + 10, w / 2, Math.PI + (Math.PI / 5) * i, Math.PI + (Math.PI / 5) * (i + 1));
        ctx.closePath(); ctx.fill();
      }
      break;
    }
    case 'rope coil': {
      ctx.strokeStyle = color; ctx.lineWidth = 3.5;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(cx, y + h / 2, w / 2 - i * 3.5, h / 2 - i * 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case 'gull': {
      ctx.strokeStyle = color === '#ffd60a' ? '#118ab2' : color;
      ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x + w * 0.28, y + h * 0.7, w * 0.26, Math.PI * 1.15, Math.PI * 1.95);
      ctx.arc(x + w * 0.74, y + h * 0.7, w * 0.26, Math.PI * 1.05, Math.PI * 1.85);
      ctx.stroke();
      circle(ctx, cx, y + h * 0.55, 3, '#ffffff');
      break;
    }
    case 'market basket': {
      ctx.fillStyle = '#d9a05b';
      ctx.beginPath();
      ctx.moveTo(x, y + 5); ctx.lineTo(x + w, y + 5);
      ctx.lineTo(x + w * 0.86, y + h); ctx.lineTo(x + w * 0.14, y + h);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1.6; ctx.stroke();
      circle(ctx, cx - 7, y + 4, 5, color);
      circle(ctx, cx + 1, y + 2, 5.5, el.color2);
      circle(ctx, cx + 8, y + 4, 5, '#ef476f');
      break;
    }
    default: {
      rr(ctx, x, y, w, h, 4); ctx.fillStyle = color; ctx.fill();
    }
  }
  ctx.restore();
  if (mode === 'count') {
    // Silt miscounts the row: one extra small twin beside the original.
    ctx.save();
    ctx.translate(x + w * 0.55, y + h * 0.45);
    ctx.scale(0.62, 0.62);
    ctx.translate(-x, -y);
    drawObject(ctx, el, null, timeMs);
    ctx.restore();
  }
}

function drawDecor(ctx, plate) {
  const reach = plate.reachData;
  // Sky, sun, clouds.
  const sky = ctx.createLinearGradient(0, 0, 0, 190);
  sky.addColorStop(0, reach.sky);
  sky.addColorStop(1, '#fff8e1');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PLATE_W, PLATE_H);
  circle(ctx, 448, 42, 26, '#ffd60a');
  circle(ctx, 448, 42, 34, 'rgba(255,214,10,0.25)');
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [cloudX, cloudY, s] of [[70, 36, 1], [210, 24, 0.8], [340, 44, 1.15], [130, 62, 0.65]]) {
    ctx.beginPath();
    ctx.ellipse(cloudX, cloudY, 34 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cloudX + 24 * s, cloudY + 4, 26 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant rooftops behind the house row.
  ctx.fillStyle = 'rgba(233,150,110,0.55)';
  for (let i = 0; i < 9; i++) {
    const rx = i * 58 - 10;
    ctx.beginPath();
    ctx.moveTo(rx, 96); ctx.lineTo(rx + 30, 62 + (i % 3) * 8); ctx.lineTo(rx + 60, 96);
    ctx.closePath(); ctx.fill();
  }
  // Houses.
  for (const d of plate.decor.filter((p) => p.type === 'house')) {
    ctx.fillStyle = d.wall;
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = d.roof;
    ctx.beginPath();
    ctx.moveTo(d.x - 4, d.y + 4); ctx.lineTo(d.x + d.w / 2, d.y - 24); ctx.lineTo(d.x + d.w + 4, d.y + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(90,61,30,0.25)';
    ctx.fillRect(d.x, d.y + d.h - 6, d.w, 6);
  }
  // Trees between houses and stalls.
  for (const d of plate.decor.filter((p) => p.type === 'tree')) {
    ctx.fillStyle = '#7c4a21';
    ctx.fillRect(d.x - 3, d.y + d.r * 0.5, 6, 34);
    circle(ctx, d.x, d.y, d.r, '#57cc5e');
    circle(ctx, d.x - d.r * 0.55, d.y + 10, d.r * 0.62, '#38b24a');
    circle(ctx, d.x + d.r * 0.55, d.y + 12, d.r * 0.58, '#8ee08a');
    circle(ctx, d.x - 8, d.y - 4, 4, '#ef476f');
    circle(ctx, d.x + 10, d.y + 6, 4, '#ffd60a');
  }
  // Quay and stalls.
  ctx.fillStyle = '#f2d5a0';
  ctx.fillRect(0, 168, PLATE_W, 84);
  ctx.fillStyle = '#e3b878';
  for (let i = 0; i < 14; i++) ctx.fillRect(i * 38, 168, 3, 84);
  for (const d of plate.decor.filter((p) => p.type === 'stall')) {
    ctx.fillStyle = '#a9713f';
    ctx.fillRect(d.x, d.y + 18, d.w, 8);
    ctx.fillRect(d.x + 3, d.y + 26, 6, 28);
    ctx.fillRect(d.x + d.w - 9, d.y + 26, 6, 28);
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(d.x + 2, d.y + 26, d.w - 4, 20);
  }
  // Canal water with sparkle and reflections.
  const water = ctx.createLinearGradient(0, 252, 0, 330);
  water.addColorStop(0, reach.water);
  water.addColorStop(1, '#0b6e8c');
  ctx.fillStyle = water;
  ctx.fillRect(0, 252, PLATE_W, 78);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const wx = (i * 67 + plate.index * 13) % PLATE_W;
    const wy = 262 + ((i * 29) % 58);
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 18, wy); ctx.stroke();
  }
  // Boats.
  for (const d of plate.decor.filter((p) => p.type === 'boat')) {
    ctx.fillStyle = d.hull;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.w, d.y);
    ctx.lineTo(d.x + d.w - 16, d.y + d.h); ctx.lineTo(d.x + 16, d.y + d.h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(d.x + 8, d.y - 4, d.w - 16, 7);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.moveTo(d.x + 6, d.y + d.h + 5); ctx.lineTo(d.x + d.w - 6, d.y + d.h + 5); ctx.stroke();
  }
  // Towpath foreground.
  ctx.fillStyle = '#f7e3b8';
  ctx.fillRect(0, 330, PLATE_W, PLATE_H - 330);
  ctx.fillStyle = '#e8c98f';
  for (let i = 0; i < 16; i++) ctx.fillRect(i * 34, 330, 3, PLATE_H - 330);
  for (const d of plate.decor.filter((p) => p.type === 'lampPost')) {
    ctx.fillStyle = '#3d5a45';
    ctx.fillRect(d.x, d.y, d.w, d.h);
    circle(ctx, d.x + 3, d.y + d.h, 6, '#3d5a45');
  }
}

function drawPeople(ctx, plate) {
  for (const d of plate.decor.filter((p) => p.type === 'person')) {
    const s = d.y > 300 ? 1.25 : 0.95;
    circle(ctx, d.x, d.y, 6 * s, d.skin);
    ctx.fillStyle = d.hat;
    ctx.beginPath(); ctx.ellipse(d.x, d.y - 4 * s, 9 * s, 3.5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(d.x - 5 * s, d.y - 11 * s, 10 * s, 7 * s);
    ctx.fillStyle = d.coat;
    rr(ctx, d.x - 7 * s, d.y + 6 * s, 14 * s, 20 * s, 5 * s); ctx.fill();
    ctx.strokeStyle = '#4a3728'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(d.x - 3 * s, d.y + 26 * s); ctx.lineTo(d.x - 5 * s, d.y + 38 * s);
    ctx.moveTo(d.x + 3 * s, d.y + 26 * s); ctx.lineTo(d.x + 6 * s, d.y + 38 * s);
    ctx.stroke();
  }
}

const Z_ORDER = [
  'chimney', 'gull', 'bunting flag', 'window', 'signboard', 'parasol',
  'awning', 'sail', 'market basket', 'crate', 'flower pot', 'lantern',
  'barrel', 'rope coil',
];

// Paint one twin plate at (ox, oy). side 'left' is honest, 'right' carries
// Silt's 13 changes. found/stolen are sets of difference slots to ring.
export function drawPlate(ctx, ox, oy, plate, side, state, timeMs) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath();
  ctx.rect(0, 0, PLATE_W, PLATE_H);
  ctx.clip();
  drawDecor(ctx, plate);
  const changed = new Map();
  if (side === 'right') {
    for (const d of plate.differences) changed.set(d.elementId, d.family);
  }
  for (const noun of Z_ORDER) {
    for (const el of plate.elements.filter((e) => e.noun === noun)) {
      drawObject(ctx, el, changed.get(el.id) || null, timeMs);
    }
  }
  drawPeople(ctx, plate);
  // Rings: green for found, red cross for stolen by Silt.
  for (const d of plate.differences) {
    const driftX = side === 'right' && d.family === 'drift' ? 18 : 0;
    if (state.found.has(d.slot)) {
      ctx.strokeStyle = '#0a8f4d'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(d.x + driftX, d.y, d.r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(d.x + driftX, d.y, d.r + 3, 0, Math.PI * 2); ctx.stroke();
    } else if (state.stolen.has(d.slot)) {
      ctx.strokeStyle = '#d90429'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(d.x - d.r * 0.7, d.y - d.r * 0.7);
      ctx.lineTo(d.x + d.r * 0.7, d.y + d.r * 0.7);
      ctx.stroke();
    }
  }
  if (state.lensSlot !== null && state.lensSlot !== undefined) {
    const d = plate.differences[state.lensSlot];
    if (d && !state.found.has(d.slot)) {
      ctx.strokeStyle = '#ff8c00'; ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(d.x, d.y, 52, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
  ctx.strokeStyle = '#7c4a21';
  ctx.lineWidth = 3;
  ctx.strokeRect(ox, oy, PLATE_W, PLATE_H);
}
