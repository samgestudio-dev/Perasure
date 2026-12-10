/* Repayment coupons: the rules in prototypes/app/repay-coupons-data.js (window.RC). Own fixtures, not the sample list.
   Spec: docs/superpowers/specs/2026-12-09-repayment-coupon-design.md */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const { RC } = load(['prototypes/app/repay-coupons-data.js']);
const due = (id, o) => ({ id, amount: 1350, interest: 75, fee: 25, penalty: 0, late: 0, ...o });
const D = [due('p1', { late: 18, penalty: 62.5 }), due('p2', { late: 3 }), due('p3'), due('p4')];
/* the module runs in its own vm context: its objects have that context's prototypes, so compare plain copies */
const plain = (x) => JSON.parse(JSON.stringify(x));
const c = (id, o) => ({ id, value: id, label: '', until: '', expiresAt: 1000, ...o });

test('amount coupon caps at interest + fee', () => assert.equal(RC.save(c('a', { type: 'amount', off: 300 }), D[2]), 100));
test('percent coupon uses interest + fee', () => assert.equal(RC.save(c('b', { type: 'percent', pct: 20 }), D[2]), 20));
test('penalty cut caps at the penalty', () => assert.equal(RC.save(c('p', { type: 'penaltyCut', off: 100 }), D[0]), 62.5));
test('penalty waive takes the whole penalty', () => assert.equal(RC.save(c('w', { type: 'penaltyWaive' }), D[0]), 62.5));
test('why: usable coupon has no reason', () => assert.equal(RC.why(c('a', { type: 'amount', off: 50 }), D[2]), null));
test('why: penalty coupon on a due without penalty', () => assert.ok(RC.why(c('w', { type: 'penaltyWaive' }), D[1])));
test('why returns reason when saving is zero', () => assert.ok(RC.why(c('a', { type: 'amount', off: 50 }), due('z', { interest: 0, fee: 0 }))));
test('why: late-only coupon on an on-time due', () => assert.ok(RC.why(c('l', { type: 'amount', off: 50, when: 'late' }), D[2])));
test('why: on-time-only coupon on a late due', () => assert.ok(RC.why(c('o', { type: 'amount', off: 50, when: 'onTime' }), D[1])));
test('why: minimum compares to amount + penalty', () => {
  assert.equal(RC.why(c('m', { type: 'amount', off: 50, min: 1400 }), D[0]), null);
  assert.ok(RC.why(c('m', { type: 'amount', off: 50, min: 1400 }), D[2]));
});
test('assign maximises total and keeps one-to-one', () => {
  const C = [c('w', { type: 'penaltyWaive' }), c('a', { type: 'amount', off: 50 })];
  assert.deepEqual(plain(RC.assign(D.slice(0, 2), C)), { p1: 'w', p2: 'a' });
});
test('assign tie: earlier due first, then sooner expiry', () => {
  const C = [c('x', { type: 'amount', off: 50, expiresAt: 2000 }), c('y', { type: 'amount', off: 50, expiresAt: 1000 })];
  assert.deepEqual(plain(RC.assign(D.slice(2, 3), C)), { p3: 'y' });
  assert.deepEqual(plain(RC.assign(D.slice(2, 4), [c('x', { type: 'amount', off: 50 })])), { p3: 'x' });
});
test('defaultSelection: no coupons ticks the first payment only (PHL-1699; was every overdue one)', () => {
  assert.equal(RC.defaultSelection(D, []), 1);
  assert.equal(RC.defaultSelection(D.slice(2), []), 1);
});
test('defaultSelection: late-only coupons do not tick extra dues', () => {
  const C = ['l1', 'l2', 'l3'].map((id) => c(id, { type: 'amount', off: 50, when: 'late' }));
  assert.equal(RC.defaultSelection(D, C), 2);
});
test('defaultSelection: extends while each added due gets a coupon', () => {
  const C = ['g1', 'g2', 'g3', 'g4'].map((id) => c(id, { type: 'amount', off: 50 }));
  assert.equal(RC.defaultSelection(D, C), 4);
  assert.equal(RC.defaultSelection(D, C.slice(0, 3)), 3);
});
test('defaultSelection caps at all dues', () => {
  const C = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'].map((id) => c(id, { type: 'amount', off: 50 }));
  assert.equal(RC.defaultSelection(D, C), 4);
});
test('defaultSelection: an added due must add a coupon, not take one from an earlier due', () => {
  /* the first payment's interest is lower (loan coupon): a 20% coupon saves more on the second, but ticking it uses no extra coupon */
  const Q = [due('q1', { interest: 56.25 }), due('q2')];
  assert.equal(RC.defaultSelection(Q, [c('r', { type: 'percent', pct: 20, when: 'onTime' })]), 1);
});
test('fill from: newly ticked dues get a coupon, a due the user emptied stays empty', () => {
  const C = [c('a', { type: 'amount', off: 50 }), c('b', { type: 'amount', off: 60 })];
  assert.deepEqual(plain(RC.fill({ p2: 'b' }, 3, D, C, 2)), { p2: 'b', p3: 'a' });
});
test('release drops bindings of unticked dues', () => assert.deepEqual(plain(RC.release({ p1: 'a', p3: 'b' }, 2, D)), { p1: 'a' }));
test('fill gives new dues the best free coupon only', () => {
  const C = [c('a', { type: 'amount', off: 30 }), c('b', { type: 'amount', off: 60 }), c('k', { type: 'amount', off: 90 })];
  assert.deepEqual(plain(RC.fill({ p1: 'k' }, 2, D, C)), { p1: 'k', p2: 'b' });
});
test('fill leaves a due empty when no free coupon fits', () => {
  assert.deepEqual(plain(RC.fill({}, 3, D, [c('l', { type: 'amount', off: 50, when: 'late' })])), { p1: 'l' });
});
test('bind moves a coupon', () => {
  const r = RC.bind({ p1: 'a', p2: 'b' }, 'p2', 'a');
  assert.deepEqual(plain(r), { binding: { p2: 'a' }, movedFrom: 'p1' });
});
test('bind null clears one due', () => assert.deepEqual(plain(RC.bind({ p1: 'a', p2: 'b' }, 'p1', null)), { binding: { p2: 'b' }, movedFrom: null }));
test('totals', () => {
  const C = [c('a', { type: 'amount', off: 50 })];
  assert.deepEqual(plain(RC.totals(D, 2, { p2: 'a' }, C)), { total: 2712.5, was: 2762.5, saved: 50, count: 1 });
});
test('sample sets', () => {
  assert.equal(RC.coupons('0').length, 0);
  assert.equal(RC.coupons('1').length, 1);
  assert.equal(RC.coupons('3').length, 3);
  assert.equal(RC.coupons('6').length, 6);
  const types = new Set(RC.coupons('6').map((x) => x.type));
  ['amount', 'percent', 'penaltyCut', 'penaltyWaive'].forEach((t) => assert.ok(types.has(t), t));
});
test('redeem removes coupons from the list', () => {
  const id = RC.coupons('6')[0].id; RC.redeem([id]);
  assert.ok(!RC.coupons('6').some((x) => x.id === id));
});
/* top: the biggest face value among the coupons, compared as plain numbers (₱50 > 25%), no rules checked — home's "Save up to" (owner 2026-12-10) */
test('top: no coupons → null', () => assert.equal(RC.top([]), null));
test('top: ₱50 beats 25% (plain numbers)', () => assert.equal(RC.top([c('p', { type: 'percent', pct: 25, value: '25% OFF' }), c('a', { type: 'amount', off: 50, value: '₱50 OFF' })]), '₱50'));
test('top: 25% beats ₱20', () => assert.equal(RC.top([c('a', { type: 'amount', off: 20, value: '₱20 OFF' }), c('p', { type: 'percent', pct: 25, value: '25% OFF' })]), '25%'));
test('top: ignores the rules (min, onTime, penalty only)', () => assert.equal(RC.top([c('a', { type: 'amount', off: 50, value: '₱50 OFF' }),
  c('m', { type: 'amount', off: 150, min: 99999, value: '₱150 OFF' })]), '₱150'));
test('top: penalty waive counts as 100%', () => assert.equal(RC.top([c('a', { type: 'amount', off: 50, value: '₱50 OFF' }), c('w', { type: 'penaltyWaive', value: '100% OFF' })]), '100%'));
test('top: a tie shows the ₱ amount', () => assert.equal(RC.top([c('p', { type: 'percent', pct: 50, value: '50% OFF' }), c('a', { type: 'amount', off: 50, value: '₱50 OFF' })]), '₱50'));
