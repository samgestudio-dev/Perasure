/* Tune → Loan "Overdue with penalty": the current loan's payments (prototypes/app/coupons-data.js → CS.current) */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

test('penalty state: first payment 18 days late with penalty, second in grace', () => {
  const w = load(['prototypes/app/coupons-data.js'], { loan: 'penalty' });
  const d = w.CS.current.dues;
  assert.equal(w.CS.current.state, 'penalty');
  assert.equal(d[0].late, 18); assert.equal(d[0].penalty, 62.5);
  assert.equal(d[1].late, 3); assert.equal(d[1].penalty, 0);
  assert.equal(d[2].late, 0);
});

test('overdue state unchanged', () => {
  const d = load(['prototypes/app/coupons-data.js'], { loan: 'overdue' }).CS.current.dues;
  assert.equal(d[0].late, 3); assert.equal(d[0].penalty, 0);
});
