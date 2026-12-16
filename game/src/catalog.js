// The Brass Tidework catalogue: every countable thing in the game is named
// here first, so the cover counter, the verifier and the ledger all read the
// same lists. A plate is one lock gate, on one market day, in one reach of
// the canal: 12 reaches x 12 days x 10 gates = 1,440 twin plates, each
// re-painted by Captain Silt in exactly 13 places.

export const REACHES = [
  { name: 'Marigold Reach', sky: '#bfe8ff', water: '#2fa8a0', roof: '#d95f43', accent: '#ffb703' },
  { name: 'Saffron Basin', sky: '#cdeffd', water: '#1d9db5', roof: '#e07a2f', accent: '#ff5d8f' },
  { name: 'Tulip Cut', sky: '#d8f3dc', water: '#2a9d8f', roof: '#c94f6d', accent: '#ffd60a' },
  { name: 'Jasmine Lock', sky: '#caf0f8', water: '#0096c7', roof: '#e76f51', accent: '#90e0a8' },
  { name: 'Poppy Wharf', sky: '#ffe5d9', water: '#118ab2', roof: '#b23a48', accent: '#06d6a0' },
  { name: 'Iris Channel', sky: '#d0f4de', water: '#3a86ff', roof: '#8338ec', accent: '#ffbe0b' },
  { name: 'Clover Pound', sky: '#e0fbfc', water: '#06a77d', roof: '#d1495b', accent: '#f4d35e' },
  { name: 'Azalea Bend', sky: '#fde2e4', water: '#219ebc', roof: '#9d4edd', accent: '#ffb703' },
  { name: 'Sunflower Dock', sky: '#fff3b0', water: '#168aad', roof: '#e36414', accent: '#ef476f' },
  { name: 'Violet Sluice', sky: '#e2eafc', water: '#4361ee', roof: '#f72585', accent: '#ffd60a' },
  { name: 'Peach Towpath', sky: '#ffecd2', water: '#00a896', roof: '#c75146', accent: '#7bd88f' },
  { name: 'Mintwater Gate', sky: '#d9f7e8', water: '#028090', roof: '#e07a5f', accent: '#f2cc8f' },
];

export const MARKET_DAYS = [
  'First Bell Day', 'Lantern Day', 'Kite Day', 'Bakers Day',
  'Flower Day', 'Ferry Day', 'Brass Band Day', 'Honey Day',
  'Sailcloth Day', 'Harvest Day', 'Regatta Day', 'Grand Fair Day',
];

export const LOCK_GATES = [
  'Gate One', 'Gate Two', 'Gate Three', 'Gate Four', 'Gate Five',
  'Gate Six', 'Gate Seven', 'Gate Eight', 'Gate Nine', 'Gate Ten',
];

export const PLATES_PER_REACH = MARKET_DAYS.length * LOCK_GATES.length;
export const TOTAL_PLATES = REACHES.length * PLATES_PER_REACH;
export const DIFFERENCES_PER_PLATE = 13;

// Fourteen kinds of market object Captain Silt loves to re-paint. Every
// generated scene carries several of each, so a difference can always sit
// inside a real drawn object, never in empty sky or water.
export const OBJECT_NOUNS = [
  'awning', 'lantern', 'signboard', 'sail', 'crate', 'barrel', 'window',
  'bunting flag', 'chimney', 'flower pot', 'parasol', 'rope coil',
  'gull', 'market basket',
];

// Six ways Silt changes an object. Each family is a real mechanic, not a
// label: the hunt prices and punishes them differently (see main.js).
export const KIND_FAMILIES = [
  {
    id: 'colour', verb: 're-dyed',
    mechanic: 'Guessing a re-dyed object cold breaks the streak twice as hard; the sluice lens makes it safe.',
  },
  {
    id: 'count', verb: 'miscounted',
    mechanic: 'One more or one fewer in the row. The porter names the row for a small fee.',
  },
  {
    id: 'mirror', verb: 'mirrored',
    mechanic: 'Painted back to front. Pays half brass unless the sluice lens has blessed the plate.',
  },
  {
    id: 'vanish', verb: 'spirited away',
    mechanic: 'Gone entirely. Silt steals vanished objects first, so hunt them early.',
  },
  {
    id: 'resize', verb: 'grown or shrunk',
    mechanic: 'Bigger or smaller than its twin. Wrong guesses on these cost extra time.',
  },
  {
    id: 'drift', verb: 'set adrift',
    mechanic: 'Shifted from its mooring and still creeping; the click target moves with it.',
  },
];

// 14 nouns x 6 families = 84 distinct difference kinds, each with its own
// name, family mechanic and ledger slot.
export const KINDS = [];
for (const family of KIND_FAMILIES) {
  for (const noun of OBJECT_NOUNS) {
    KINDS.push({
      index: KINDS.length,
      noun,
      family: family.id,
      name: `${noun} ${family.verb}`,
      mechanic: family.mechanic,
    });
  }
}

export const RIVAL = {
  name: 'Captain Silt',
  title: 'the Toll Thief',
  stealLine: 'Silt pockets the toll and re-paints the plate.',
};

export const PORTER = { name: 'Porter Nia', title: 'keeper of the lock ledger' };

// Priced tools. Prices escalate by plate risk tier in main.js; these are the
// calm-reach base prices printed on the cover.
export const TOOLS = [
  { key: '1', id: 'lens', label: 'SLUICE LENS', price: 40, note: 'circles one region' },
  { key: '2', id: 'porter', label: 'ASK PORTER NIA', price: 15, note: 'names a kind +30s' },
  { key: '3', id: 'gate', label: 'DROP LOCK GATE', price: 70, note: 'freezes Silt 45s' },
  { key: '4', id: 'guess', label: 'GUESS FREE', price: 0, note: 'wrong = -40 brass, streak lost' },
];

// Plate-order risk/reward: the player picks the next plate from the board.
export const RISK_TIERS = [
  { id: 'calm', label: 'CALM REACH', rivalSeconds: 26, brassBonus: 0.10, note: 'Silt slow, +10% brass' },
  { id: 'busy', label: 'BUSY LOCK', rivalSeconds: 18, brassBonus: 0.25, note: 'Silt brisk, +25% brass' },
  { id: 'flood', label: 'FLOODGATE RUSH', rivalSeconds: 12, brassBonus: 0.60, note: 'Silt fast, kinds drift, +60% brass' },
];

export function plateIdentity(index) {
  const reach = Math.floor(index / PLATES_PER_REACH);
  const within = index % PLATES_PER_REACH;
  const day = Math.floor(within / LOCK_GATES.length);
  const gate = within % LOCK_GATES.length;
  return {
    index,
    reach,
    day,
    gate,
    id: `plate-${index}`,
    title: `${REACHES[reach].name} · ${MARKET_DAYS[day]} · ${LOCK_GATES[gate]}`,
  };
}
