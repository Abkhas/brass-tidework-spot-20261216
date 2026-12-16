// Deterministic plate generator for The Brass Tidework. The same seed always
// paints the same canal-market scene and the same 13 re-paintings, so the
// verifier (tools/verify.mjs) can recount every plate from this data and the
// cover counter can be computed from it at runtime. Nothing here is typed
// into the cover by hand.

import {
  REACHES, KINDS, DIFFERENCES_PER_PLATE, TOTAL_PLATES, plateIdentity,
} from './catalog.js';

export const PLATE_W = 496;
export const PLATE_H = 372;

const PALETTE = [
  '#ef476f', '#ffd60a', '#06d6a0', '#118ab2', '#ff8fa3', '#f77f00',
  '#8338ec', '#2a9d8f', '#e63946', '#ffb703', '#4cc9f0', '#80b918',
];
const WALLS = ['#fff1d6', '#ffe5ec', '#e0fbfc', '#fef9c3', '#e2eafc', '#ffe8d6', '#d8f3dc'];
const SIGN_WORDS = ['TEA', 'FISH', 'HONEY', 'SILK', 'BREAD', 'KITES', 'BRASS', 'FRUIT', 'BOOKS', 'FERRIES'];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function buildScene(rng, reach) {
  const elements = [];
  const decor = [];
  let seq = 0;
  const add = (noun, x, y, w, h, extra = {}) => {
    const el = {
      id: `el-${seq++}`, noun, x, y, w, h,
      color: pick(rng, PALETTE), color2: pick(rng, PALETTE),
      variant: Math.floor(rng() * 4), ...extra,
    };
    elements.push(el);
    return el;
  };

  // Building row: seven bright canal houses with windows, chimneys, signs.
  for (let i = 0; i < 7; i++) {
    const bx = 6 + i * 70 + rng() * 6;
    const bw = 62 + rng() * 8;
    const bh = 92 + rng() * 34;
    const by = 168 - bh;
    decor.push({ type: 'house', x: bx, y: by, w: bw, h: bh, wall: pick(rng, WALLS), roof: reach.roof });
    add('chimney', bx + 8 + rng() * (bw - 24), by - 16, 12, 20);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        add('window', bx + 9 + c * (bw / 2), by + 16 + r * 30, 16, 20);
      }
    }
    if (i % 2 === 0) {
      add('signboard', bx + 6, by + bh - 26, bw - 12, 18, { word: SIGN_WORDS[(i * 3 + Math.floor(rng() * 3)) % SIGN_WORDS.length] });
    }
  }

  // Market stalls along the quay: awnings, crates, baskets, pots, parasols.
  for (let i = 0; i < 6; i++) {
    const sx = 10 + i * 81 + rng() * 8;
    decor.push({ type: 'stall', x: sx, y: 196, w: 72, h: 52 });
    add('awning', sx - 2, 178 + rng() * 6, 76, 24);
    add('crate', sx + 4, 224, 26, 22);
    add('crate', sx + 34, 228, 24, 18);
    add('market basket', sx + 12 + rng() * 30, 206, 26, 18);
    add('flower pot', sx + 48 + rng() * 14, 230, 16, 18);
    if (i % 2 === 1) add('parasol', sx + 20, 158, 52, 30);
  }

  // Canal boats with sails, lanterns, rope coils and barrels.
  for (let i = 0; i < 3; i++) {
    const boatX = 26 + i * 158 + rng() * 30;
    const boatY = 282 + rng() * 22;
    decor.push({ type: 'boat', x: boatX, y: boatY, w: 128, h: 34, hull: pick(rng, PALETTE) });
    add('sail', boatX + 44, boatY - 74, 44, 76);
    add('lantern', boatX + 8, boatY - 30, 14, 18);
    add('lantern', boatX + 104, boatY - 30, 14, 18);
    add('rope coil', boatX + 66, boatY + 6, 24, 14);
    add('barrel', boatX + 92, boatY - 2, 18, 22);
  }

  // Bunting strung across the whole plate, gulls in the sky.
  for (let i = 0; i < 16; i++) {
    add('bunting flag', 8 + i * 30, 26 + Math.sin(i / 2.4) * 10, 16, 20);
  }
  for (let i = 0; i < 6; i++) {
    add('gull', 30 + rng() * 430, 34 + rng() * 46, 26, 12);
  }

  // Towpath foreground: lamps, barrels, crates, pots, baskets, people.
  for (let i = 0; i < 5; i++) {
    const lx = 34 + i * 108 + rng() * 16;
    decor.push({ type: 'lampPost', x: lx, y: 300, w: 6, h: 58 });
    add('lantern', lx - 6, 284, 18, 20);
  }
  for (let i = 0; i < 7; i++) {
    add('barrel', 14 + i * 68 + rng() * 22, 332 + rng() * 12, 22, 28);
    add('flower pot', 40 + i * 68 + rng() * 20, 340 + rng() * 10, 18, 20);
    if (i % 2 === 0) add('market basket', 24 + i * 68 + rng() * 18, 318, 28, 18);
    if (i % 3 === 0) add('rope coil', 58 + i * 68, 346, 26, 14);
  }
  for (let i = 0; i < 11; i++) {
    decor.push({
      type: 'person', x: 18 + rng() * 452, y: 238 + rng() * 108,
      coat: pick(rng, PALETTE), hat: pick(rng, PALETTE), skin: pick(rng, ['#f2c29b', '#c68642', '#8d5524', '#ffdbac']),
    });
  }
  for (let i = 0; i < 5; i++) {
    decor.push({ type: 'tree', x: 20 + i * 112 + rng() * 30, y: 128 + rng() * 20, r: 24 + rng() * 12 });
  }
  return { elements, decor };
}

const BEFORE_AFTER = {
  colour: ['painted one colour', 're-dyed another colour'],
  count: ['one in the row', 'the row miscounted by one'],
  mirror: ['facing the canal', 'painted back to front'],
  vanish: ['moored in plain sight', 'spirited away entirely'],
  resize: ['true to scale', 'grown or shrunk against its twin'],
  drift: ['tied at its mooring', 'set adrift from its mooring'],
};

export function plateFor(index) {
  const identity = plateIdentity(index);
  const reach = REACHES[identity.reach];
  const rng = mulberry32((index + 1) * 2654435761);
  const { elements, decor } = buildScene(rng, reach);
  const byNoun = new Map();
  for (const el of elements) {
    if (!byNoun.has(el.noun)) byNoun.set(el.noun, []);
    byNoun.get(el.noun).push(el);
  }
  const used = new Set();
  const differences = [];
  for (let slot = 0; slot < DIFFERENCES_PER_PLATE; slot++) {
    // Stride 31 through the 84 kinds: every plate mixes all six families and
    // thirteen nouns, and across 1,440 plates every kind is proven many times.
    const kind = KINDS[(index * 7 + slot * 31 + identity.day * 3) % KINDS.length];
    const candidates = byNoun.get(kind.noun).filter((el) => !used.has(el.id));
    const el = candidates[Math.floor(rng() * candidates.length)];
    used.add(el.id);
    const [before, after] = BEFORE_AFTER[kind.family];
    differences.push({
      id: `${identity.id}-diff-${slot}`,
      plateId: identity.id,
      slot,
      kindIndex: kind.index,
      kindName: kind.name,
      family: kind.family,
      noun: kind.noun,
      elementId: el.id,
      x: Math.round(el.x + el.w / 2),
      y: Math.round(el.y + el.h / 2),
      r: Math.min(34, Math.max(15, Math.round(Math.max(el.w, el.h) * 0.62))),
      label: `${kind.noun}: ${before} -> ${after}`,
      before,
      after,
    });
  }
  return { ...identity, reachData: reach, elements, decor, differences };
}

// Runtime proof: walk every plate in the catalogue and count what is really
// there. The cover prints exactly these numbers.
let proofCache = null;
export function proveCatalogue() {
  if (proofCache) return proofCache;
  let differences = 0;
  const kindsSeen = new Set();
  for (let i = 0; i < TOTAL_PLATES; i++) {
    const plate = plateFor(i);
    differences += plate.differences.length;
    for (const d of plate.differences) kindsSeen.add(d.kindIndex);
  }
  proofCache = {
    plates: TOTAL_PLATES,
    differences,
    kinds: kindsSeen.size,
    perPlate: DIFFERENCES_PER_PLATE,
  };
  return proofCache;
}
