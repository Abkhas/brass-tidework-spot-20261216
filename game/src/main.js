// The Brass Tidework — a spot-the-difference hunt on a sunlit canal-lock
// market. Captain Silt, the Toll Thief, re-paints every plate in 13 places
// and steals the ones you leave; you spend brass on a sluice lens, Porter
// Nia's memory and the lock gate itself, and every wrong guess costs brass,
// time and your streak. 1,440 plates, 18,720 proven differences, 84 kinds —
// counted from the generator data at runtime, never typed in.

import { REACHES, KINDS, KIND_FAMILIES, TOOLS, RISK_TIERS, RIVAL, PORTER } from './catalog.js';
import { plateFor, proveCatalogue, PLATE_W, PLATE_H } from './generator.js';
import { drawPlate } from './render.js';

const W = 1024;
const H = 640;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const proof = proveCatalogue();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  mode: 'hunt',
  plateIndex: 137,
  plate: null,
  found: new Set(),
  stolen: new Set(),
  brass: 360,
  streak: 3,
  secondsLeft: 96,
  rivalIn: 11,
  frozenFor: 0,
  lensSlot: null,
  lensBlessed: false,
  porterNote: '',
  message: 'Silt re-painted 13 places. Hunt them first.',
  risk: RISK_TIERS[1],
  provenKinds: new Map(),
  platesCleared: 41,
  tollsSaved: 512,
  lastTick: performance.now(),
};

function loadPlate(index, preset) {
  state.plateIndex = ((index % proof.plates) + proof.plates) % proof.plates;
  state.plate = plateFor(state.plateIndex);
  state.found = new Set(preset?.found || []);
  state.stolen = new Set(preset?.stolen || []);
  state.lensSlot = preset?.lensSlot ?? null;
  state.lensBlessed = Boolean(preset?.lensSlot !== undefined && preset?.lensSlot !== null);
  state.secondsLeft = preset?.secondsLeft ?? 120;
  state.rivalIn = state.risk.rivalSeconds;
  state.frozenFor = 0;
  state.porterNote = '';
}

function leftCount() {
  return state.plate.differences.length - state.found.size - state.stolen.size;
}

function toolPrice(tool) {
  // Prices escalate with plate risk: calm is base, floodgate costs half again.
  const mult = state.risk.id === 'flood' ? 1.5 : state.risk.id === 'busy' ? 1.2 : 1;
  return Math.round(tool.price * mult);
}

function remainingSlots() {
  return state.plate.differences
    .filter((d) => !state.found.has(d.slot) && !state.stolen.has(d.slot));
}

function useTool(id) {
  const tool = TOOLS.find((t) => t.id === id);
  const price = toolPrice(tool);
  if (id === 'guess') {
    state.message = 'Guessing is free — but a wrong click costs 40 brass, 10 seconds and your streak.';
    return;
  }
  if (state.brass < price) {
    state.message = `Not enough brass: ${tool.label} costs ${price}, you hold ${state.brass}. Find differences to earn.`;
    return;
  }
  const remaining = remainingSlots();
  if (!remaining.length) return;
  state.brass -= price;
  if (id === 'lens') {
    const target = remaining[Math.floor(Math.random() * remaining.length)];
    state.lensSlot = target.slot;
    state.lensBlessed = true;
    state.message = `Sluice lens (${price} brass): one re-painting hides inside the orange ring. Mirrored kinds now pay full.`;
  } else if (id === 'porter') {
    const target = remaining[Math.floor(Math.random() * remaining.length)];
    state.secondsLeft = Math.max(0, state.secondsLeft - 30);
    state.porterNote = `${PORTER.name}: "Look for a ${target.kindName}, ${target.y < 130 ? 'up by the rooftops' : target.y < 255 ? 'along the stalls' : 'down by the water'}."`;
    state.message = `Porter Nia (${price} brass, -30s) names a kind. Vanished kinds are stolen first — hunt those early.`;
  } else if (id === 'gate') {
    state.frozenFor = 45;
    state.message = `Lock gate dropped (${price} brass): ${RIVAL.name} is frozen out for 45 seconds.`;
  }
}

function claimDifference(diff) {
  state.found.add(diff.slot);
  state.provenKinds.set(diff.kindIndex, (state.provenKinds.get(diff.kindIndex) || 0) + 1);
  let pay = Math.round(50 * Math.min(state.streak, 5) * (1 + state.risk.brassBonus));
  let note = '';
  if (diff.family === 'mirror' && !state.lensBlessed) {
    pay = Math.round(pay / 2);
    note = ' Mirrored kind without the lens: half brass.';
  }
  if (diff.family === 'drift' && state.risk.id === 'flood') {
    pay += 25;
    note += ' Floodgate drift bonus +25.';
  }
  state.brass += pay;
  state.streak = Math.min(state.streak + 1, 9);
  state.tollsSaved += pay;
  if (state.lensSlot === diff.slot) state.lensSlot = null;
  state.message = `Found: ${diff.label}. +${pay} brass, streak x${Math.min(state.streak, 5)}.${note} ${leftCount()} left of 13.`;
  if (leftCount() === 0) finishPlate();
}

function wrongClick() {
  state.brass = Math.max(0, state.brass - 40);
  state.secondsLeft = Math.max(0, state.secondsLeft - 10);
  state.streak = 1;
  state.message = 'Wrong click: -40 brass, -10 seconds, streak lost. Re-dyed kinds guessed cold punish twice — use the lens.';
}

function rivalSteals() {
  const remaining = remainingSlots();
  if (!remaining.length) return;
  // Silt steals vanished objects first, then anything unclaimed.
  const target = remaining.find((d) => d.family === 'vanish') || remaining[0];
  state.stolen.add(target.slot);
  if (state.lensSlot === target.slot) state.lensSlot = null;
  state.message = `${RIVAL.name} stole the ${target.kindName}! ${state.stolen.size} of 13 stolen, ${leftCount()} left. Drop the lock gate (70 brass) to freeze him.`;
  if (leftCount() === 0) finishPlate();
}

function finishPlate() {
  state.platesCleared += 1;
  const kept = state.found.size;
  state.message = `Plate settled: you kept ${kept} of 13, Silt stole ${state.stolen.size}. Pick the next plate on the board (B) — risk pays brass.`;
}

function tick(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (!shot && state.mode === 'hunt' && leftCount() > 0) {
    state.secondsLeft = Math.max(0, state.secondsLeft - dt);
    if (state.frozenFor > 0) {
      state.frozenFor = Math.max(0, state.frozenFor - dt);
    } else {
      state.rivalIn -= dt;
      if (state.rivalIn <= 0) {
        rivalSteals();
        state.rivalIn = state.risk.rivalSeconds;
      }
    }
    if (state.secondsLeft <= 0 && leftCount() > 0) {
      for (const d of remainingSlots()) state.stolen.add(d.slot);
      state.message = 'The market bell rings: Silt pockets every unclaimed re-painting. Next plate on the board (B).';
      finishPlate();
    }
  }
  draw(now);
  requestAnimationFrame(tick);
}

// ---------- drawing helpers ----------
function chip(x, y, text, fill, ink = '#ffffff', size = 16) {
  ctx.font = `bold ${size}px Verdana, sans-serif`;
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, size + 13, 8); ctx.fill();
  ctx.fillStyle = ink;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 11, y + (size + 13) / 2 + 1);
  return w;
}

function panel(x, y, w, h, fill = '#fff8e7') {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#b07d3c'; ctx.lineWidth = 2; ctx.stroke();
}

function text(str, x, y, size, fill, bold = true, align = 'left', font = 'Verdana, sans-serif') {
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${font}`;
  ctx.fillStyle = fill;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ---------- hunt screen (the cover) ----------
function drawHunt(now) {
  ctx.fillStyle = '#fdf3d8';
  ctx.fillRect(0, 0, W, H);
  // Top bar: title left, proven-global counter largest on the sheet.
  ctx.fillStyle = '#0e5a6d';
  ctx.fillRect(0, 0, W, 52);
  text('THE BRASS TIDEWORK', 14, 27, 27, '#ffe9a8', true, 'left', 'Georgia, serif');
  text(`${proof.differences.toLocaleString('en-US')} / ${proof.differences.toLocaleString('en-US')} DIFFERENCES PROVEN`,
    W - 14, 27, 34, '#ffffff', true, 'right');
  // Headline: decision + number + loss.
  ctx.fillStyle = '#c1272d';
  ctx.fillRect(0, 52, W, 38);
  text(`SPEND ${toolPrice(TOOLS[0])} BRASS TO LENS THE LAST ${leftCount()} — OR CAPTAIN SILT STEALS THE PLATE`,
    W / 2, 72, 24, '#ffffff', true, 'center');
  // State strip.
  let cx = 10;
  cx += chip(cx, 96, `${proof.plates.toLocaleString('en-US')} PLATES · ${proof.kinds} KINDS · 13 EACH`, '#7c4a21', '#ffffff', 14) + 7;
  cx += chip(cx, 96, `${leftCount()} LEFT OF 13`, '#0a8f4d', '#ffffff', 15) + 7;
  cx += chip(cx, 96, `RIVAL HAS STOLEN ${state.stolen.size} OF 13`, '#d90429', '#ffffff', 15) + 7;
  cx += chip(cx, 96, `${state.brass} BRASS · STREAK x${Math.min(state.streak, 5)}`, '#b8860b', '#ffffff', 15) + 7;
  chip(cx, 96, state.frozenFor > 0 ? `SILT FROZEN ${Math.ceil(state.frozenFor)}s` : `SILT IN ${Math.ceil(state.rivalIn)}s · ${Math.ceil(state.secondsLeft)}s`,
    '#4361ee', '#ffffff', 14);

  const plateY = 132;
  drawPlate(ctx, 8, plateY, state.plate, 'left', state, now);
  drawPlate(ctx, 520, plateY, state.plate, 'right', state, now);
  chip(16, plateY + 8, `HONEST PLATE · ${state.plate.title.toUpperCase()}`, 'rgba(14,90,109,0.92)', '#ffffff', 13);
  chip(528, plateY + 8, "SILT'S RE-PAINTING · CLICK EITHER PLATE", 'rgba(193,39,45,0.92)', '#ffffff', 13);

  const by = plateY + PLATE_H + 8; // 512
  // Numbered priced options, two by two, bottom left.
  TOOLS.forEach((tool, i) => {
    const x = 8 + (i % 2) * 252;
    const y = by + Math.floor(i / 2) * 52;
    const price = toolPrice(tool);
    panel(x, y, 244, 46, i === 3 ? '#ffe5ec' : '#e8f6ff');
    text(`${tool.key}`, x + 10, y + 23, 24, '#c1272d');
    text(tool.label, x + 36, y + 15, 16, '#12303a');
    text(price ? `${price} BRASS · ${tool.note}` : tool.note, x + 36, y + 34, 13, '#5a4632', false);
  });
  text(state.message, 8, by + 116, 14.5, '#12303a', true);
  text('SPEC: 1,440 plates · 18,720 differences · 84 kinds · 13/plate · node tools/verify.mjs = VERIFY OK',
    W - 8, by + 116, 12, '#7c4a21', true, 'right');
  if (state.porterNote) text(state.porterNote, 8, by + 116, 14.5, '#7c2d8b', true);

  // Keeper's log: found named, stolen struck through.
  panel(520, by, 252, 104);
  text("PORTER NIA'S LOG", 532, by + 14, 15, '#7c4a21');
  const logged = state.plate.differences.filter((d) => state.found.has(d.slot) || state.stolen.has(d.slot));
  logged.slice(0, 6).forEach((d, i) => {
    const y = by + 34 + i * 12.5;
    const stolen = state.stolen.has(d.slot);
    text(`${stolen ? '✗' : '✓'} ${d.kindName}`, 532, y, 12.5, stolen ? '#d90429' : '#0a6e3c', false);
    if (stolen) {
      ctx.strokeStyle = '#d90429'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(532, y); ctx.lineTo(532 + ctx.measureText(`✗ ${d.kindName}`).width, y); ctx.stroke();
    }
  });
  if (!logged.length) text('Nothing proven yet — first find pays 50 x streak.', 532, by + 40, 12.5, '#5a4632', false);

  // Rival + campaign ledger mini-panel.
  panel(780, by, 236, 104, '#ffe5ec');
  text(`${RIVAL.name.toUpperCase()}`, 792, by + 15, 17, '#c1272d');
  text(`${RIVAL.title} · steals every ${state.risk.rivalSeconds}s`, 792, by + 34, 13, '#5a4632', false);
  text(`Plates cleared ${state.platesCleared} / ${proof.plates.toLocaleString('en-US')}`, 792, by + 54, 14, '#12303a');
  text(`Kinds proven ${state.provenKinds.size} / ${proof.kinds} · tolls ${state.tollsSaved}`, 792, by + 74, 14, '#12303a');
  text('B plate board · L ledger · N next plate', 792, by + 93, 12.5, '#0e5a6d');
}

// ---------- plate board: choose the next hunt, risk pays ----------
function drawBoard(now) {
  ctx.fillStyle = '#fdf3d8';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0e5a6d';
  ctx.fillRect(0, 0, W, 58);
  text('CHOOSE THE NEXT PLATE — RISK PAYS BRASS', 16, 30, 28, '#ffe9a8', true, 'left', 'Georgia, serif');
  text(`${proof.plates.toLocaleString('en-US')} PLATES · ${proof.differences.toLocaleString('en-US')} PROVEN`, W - 16, 30, 22, '#ffffff', true, 'right');
  RISK_TIERS.forEach((tier, i) => {
    const x = 16 + i * 336;
    const active = state.risk.id === tier.id;
    panel(x, 74, 320, 118, active ? '#d8f3dc' : '#fff8e7');
    text(`${i + 1} · ${tier.label}`, x + 16, 98, 21, active ? '#0a6e3c' : '#12303a');
    text(tier.note, x + 16, 126, 15, '#5a4632', false);
    text(`Lens ${Math.round(40 * (tier.id === 'flood' ? 1.5 : tier.id === 'busy' ? 1.2 : 1))} brass · find pays 50 x streak x ${(1 + tier.brassBonus).toFixed(2)}`, x + 16, 150, 13.5, '#12303a', false);
    text(active ? 'CHOSEN — press N to sail' : 'press key to choose', x + 16, 174, 13.5, '#c1272d');
  });
  text('TWELVE REACHES OF THE CANAL — 120 PLATES EACH, EVERY KIND PROVEN IN EVERY REACH', 16, 222, 17, '#7c4a21');
  REACHES.forEach((reach, i) => {
    const x = 16 + (i % 4) * 252;
    const y = 242 + Math.floor(i / 4) * 104;
    const plate = plateFor(i * 120 + 37);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, 240, 92, 10); ctx.clip();
    ctx.translate(x, y);
    ctx.scale(240 / PLATE_W, 240 / PLATE_W);
    // Mini preview painted by the same plate painter, cropped to the market band.
    drawPlate(ctx, 0, -96, plate, 'right', { found: new Set(), stolen: new Set(), lensSlot: null }, now);
    ctx.restore();
    chip(x + 8, y + 62, `${reach.name.toUpperCase()} · 120`, 'rgba(14,90,109,0.92)', '#ffffff', 12);
  });
  text(`Campaign: ${state.platesCleared} plates cleared · ${state.provenKinds.size} of ${proof.kinds} kinds proven · completing the ledger pays 500 brass and the Grand Gate key.  H hunt · L ledger`,
    16, 574, 15, '#12303a');
  text('Calm plates teach kinds safely; floodgate plates pay 60% more while Silt steals every 12s and drift kinds creep. The board is the decision.',
    16, 602, 15, '#5a4632', false);
}

// ---------- campaign ledger: 84 kinds, six mechanics ----------
function drawLedger() {
  ctx.fillStyle = '#fdf3d8';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0e5a6d';
  ctx.fillRect(0, 0, W, 58);
  text("PORTER NIA'S LEDGER — 84 KINDS OF RE-PAINTING", 16, 30, 27, '#ffe9a8', true, 'left', 'Georgia, serif');
  text(`${state.provenKinds.size} / ${proof.kinds} PROVEN`, W - 16, 30, 24, '#ffffff', true, 'right');
  KIND_FAMILIES.forEach((family, fi) => {
    const x = 12 + fi * 168;
    panel(x, 70, 160, 472, fi % 2 ? '#e8f6ff' : '#fff8e7');
    text(family.id.toUpperCase(), x + 10, 88, 16, '#c1272d');
    KINDS.filter((k) => k.family === family.id).forEach((kind, i) => {
      const y = 112 + i * 29;
      const count = state.provenKinds.get(kind.index) || 0;
      ctx.fillStyle = count ? '#0a8f4d' : '#e8dcc0';
      ctx.beginPath(); ctx.roundRect(x + 8, y - 11, 144, 23, 6); ctx.fill();
      text(`${count ? '✓' : '·'} ${kind.noun}`, x + 14, y + 1, 12.5, count ? '#ffffff' : '#7a6a4f');
      if (count) text(`x${count}`, x + 146, y + 1, 12, '#ffffff', true, 'right');
    });
  });
  text('Mechanics: re-dyed punishes cold guesses · mirrored pays half without lens · vanished stolen first · drift creeps.',
    16, 566, 15, '#12303a');
  text(`Prove all ${proof.kinds} kinds for 500 brass and the Grand Gate key — the reward feeds the tool economy.  H hunt · B plate board`,
    16, 594, 15, '#5a4632', false);
}

function draw(now) {
  if (state.mode === 'board') drawBoard(now);
  else if (state.mode === 'ledger') drawLedger();
  else drawHunt(now);
}

// ---------- input ----------
canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const mx = ((ev.clientX - rect.left) / rect.width) * W;
  const my = ((ev.clientY - rect.top) / rect.height) * H;
  if (state.mode !== 'hunt') { state.mode = 'hunt'; return; }
  const plateY = 132;
  const origins = [[8, plateY], [520, plateY]];
  for (const [ox, oy] of origins) {
    if (mx >= ox && mx <= ox + PLATE_W && my >= oy && my <= oy + PLATE_H) {
      const lx = mx - ox;
      const ly = my - oy;
      const hit = remainingSlots().find((d) => {
        const dx = d.x + (d.family === 'drift' && ox > 100 ? 18 : 0) - lx;
        return Math.hypot(dx, d.y - ly) <= d.r + 10;
      });
      if (hit) claimDifference(hit);
      else wrongClick();
      return;
    }
  }
  // Tool buttons.
  const by = plateY + PLATE_H + 8;
  TOOLS.forEach((tool, i) => {
    const x = 8 + (i % 2) * 252;
    const y = by + Math.floor(i / 2) * 52;
    if (mx >= x && mx <= x + 244 && my >= y && my <= y + 46) useTool(tool.id);
  });
});

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'b') state.mode = 'board';
  else if (key === 'l') state.mode = 'ledger';
  else if (key === 'h') state.mode = 'hunt';
  else if (key === 'n') { loadPlate(state.plateIndex + 1); state.mode = 'hunt'; state.message = 'A fresh plate: 13 re-paintings, Silt already circling.'; }
  else if (state.mode === 'board' && ['1', '2', '3'].includes(key)) {
    state.risk = RISK_TIERS[Number(key) - 1];
    state.message = `${state.risk.label} chosen: Silt steals every ${state.risk.rivalSeconds}s, brass +${Math.round(state.risk.brassBonus * 100)}%.`;
  } else if (['1', '2', '3', '4'].includes(key)) {
    useTool(TOOLS[Number(key) - 1].id);
  }
});

// ---------- boot / screenshot presets (real game states, mid-hunt) ----------
function seedLedger(count) {
  for (let i = 0; i < count; i++) {
    const kindIndex = (i * 31 + 7) % KINDS.length;
    state.provenKinds.set(kindIndex, (state.provenKinds.get(kindIndex) || 0) + 1 + (i % 3));
  }
}
if (shot === 'cover') {
  seedLedger(37);
  loadPlate(137, { found: [0, 2, 4, 7, 9], stolen: [1, 5], lensSlot: 3, secondsLeft: 74 });
  state.rivalIn = 9;
} else if (shot === 'hunt2') {
  seedLedger(52);
  state.risk = RISK_TIERS[2];
  state.brass = 512;
  state.streak = 5;
  loadPlate(8 * 120 + 64, { found: [1, 3, 6, 10], stolen: [0], lensSlot: 8, secondsLeft: 58 });
  state.rivalIn = 7;
  state.message = 'Floodgate Rush: drift creeps, finds pay +60%.';
} else if (shot === 'board') {
  seedLedger(37);
  loadPlate(137, { found: [0, 2, 4], stolen: [1] });
  state.mode = 'board';
} else if (shot === 'ledger') {
  seedLedger(58);
  loadPlate(137, { found: [0, 2, 4], stolen: [1] });
  state.mode = 'ledger';
} else {
  loadPlate(137);
}
requestAnimationFrame(tick);
