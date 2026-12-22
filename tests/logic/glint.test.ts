import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TREE } from '../../src/content/tree.ts';
import { buildPicks } from '../../src/logic/tree.ts';
import { atStage, glintSpec } from '../../src/ui/glintSpec.ts';

test('the glint reads its stage and axis off the picks', () => {
  assert.deepEqual(glintSpec(TREE, []), {});
  const full = glintSpec(TREE, buildPicks(TREE, 'w-gatekeeper')).main!;
  assert.equal(full.direction, 'Warrior');
  assert.equal(full.stage, 4);
  assert.equal(full.axis, 0);
  assert.equal(glintSpec(TREE, buildPicks(TREE, 'w-bull-charge')).main!.axis, 2);
  const two = glintSpec(TREE, [...buildPicks(TREE, 'w-gatekeeper'), ...buildPicks(TREE, 'r-counter')]);
  assert.equal(two.second!.stage, 2);
  assert.deepEqual(atStage(two, 0), {});
});
