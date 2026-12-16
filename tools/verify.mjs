// Verifier for The Brass Tidework: recounts every plate, difference and kind
// from the generator data itself and asserts each difference is real — it has
// a plate id, a kind, a distinct drawn object and coordinates inside its
// plate. The cover, README and title numbers must equal this output exactly.
import { KINDS, TOTAL_PLATES, DIFFERENCES_PER_PLATE } from '../game/src/catalog.js';
import { plateFor, PLATE_W, PLATE_H } from '../game/src/generator.js';

let differences = 0;
const kindsSeen = new Set();
const platesSeen = new Set();
const problems = [];

for (let i = 0; i < TOTAL_PLATES; i++) {
  const plate = plateFor(i);
  if (platesSeen.has(plate.id)) problems.push(`duplicate plate id ${plate.id}`);
  platesSeen.add(plate.id);
  if (plate.differences.length !== DIFFERENCES_PER_PLATE) {
    problems.push(`${plate.id} has ${plate.differences.length} differences, expected ${DIFFERENCES_PER_PLATE}`);
  }
  const elementsUsed = new Set();
  const elementIds = new Set(plate.elements.map((el) => el.id));
  for (const d of plate.differences) {
    differences += 1;
    kindsSeen.add(d.kindIndex);
    if (d.plateId !== plate.id) problems.push(`${d.id} plateId mismatch`);
    if (!KINDS[d.kindIndex] || KINDS[d.kindIndex].name !== d.kindName) {
      problems.push(`${d.id} kind mismatch: ${d.kindName}`);
    }
    if (!elementIds.has(d.elementId)) problems.push(`${d.id} points at missing object ${d.elementId}`);
    if (elementsUsed.has(d.elementId)) problems.push(`${d.id} reuses object ${d.elementId} on ${plate.id}`);
    elementsUsed.add(d.elementId);
    if (!(d.x >= 0 && d.x <= PLATE_W && d.y >= 0 && d.y <= PLATE_H)) {
      problems.push(`${d.id} coordinates (${d.x},${d.y}) outside plate ${PLATE_W}x${PLATE_H}`);
    }
    if (!d.label || !d.before || !d.after) problems.push(`${d.id} missing label/before/after`);
  }
}

console.log(`plates=${platesSeen.size} differences=${differences} kinds=${kindsSeen.size} perPlate=${DIFFERENCES_PER_PLATE}`);
if (problems.length) {
  console.error(`VERIFY FAIL (${problems.length}):`);
  for (const p of problems.slice(0, 20)) console.error(' -', p);
  process.exit(1);
}
console.log('VERIFY OK: every difference has a plate, a kind, a distinct drawn object and in-plate coordinates.');
