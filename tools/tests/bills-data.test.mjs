import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';
const plain = (x) => JSON.parse(JSON.stringify(x));
const files = ['prototypes/app/coupons-data.js', 'prototypes/app/bills-data.js'];

test('sample occurrences are sorted and GLoan period 4 is 4 days overdue', () => {
  const { BD } = load(files, { loan: 'active' });
  const occ = BD.occurrences(BD.sample());
  assert.deepEqual(plain(occ.map(o => o.dueISO)), plain(occ.map(o => o.dueISO)).sort());
  const g4 = occ.find(o => o.id === 'gloan-4');
  assert.deepEqual(plain(BD.status(g4)), { key: 'overdue', label: 'Overdue · 4 days' });
  assert.deepEqual(plain(BD.status(occ.find(o => o.id === 'spay-2'))), { key: 'soon', label: 'Due in 3 days' });
});

test('PeraSure series comes from CS.current and sits first on its day', () => {
  const { BD, CS } = load(files, { loan: 'active' });
  const ps = BD.perasure(CS.current);
  assert.equal(ps.periods.length, CS.current.dues.length);
  const occ = BD.occurrences([...BD.sample(), ps]);
  const day = BD.onDay(occ, occ.find(o => o.kind === 'perasure').dueISO);
  assert.equal(day[0].kind, 'perasure');
  assert.equal(BD.perasure(null), null);
});

test('November summary counts known amounts only, includes PeraSure, counts one overdue', () => {
  const { BD, CS } = load(files, { loan: 'active' });
  const ps = BD.perasure(CS.current);
  const occ = BD.occurrences([...BD.sample(), ps]);
  const psNov = ps.periods.filter(p => p.dueISO.startsWith('2026-11')).reduce((a, p) => a + p.amount, 0);
  const s = plain(BD.summary(occ, 2026, 10));
  assert.equal(s.due, 8200 + 2100 + 1240 + 2450 + psNov);
  assert.equal(s.paid, 0);
  assert.equal(s.overdue, 1);
});

test('marking paid moves money from left to paid; minimum counts the minimum', () => {
  const { BD } = load(files, { loan: 'none' });
  const occ = BD.occurrences(BD.sample(), { 'bpi-2': 'min', 'gloan-4': 'full' });
  const s = plain(BD.summary(occ, 2026, 10));
  assert.equal(s.paid, 850 + 2100);
  assert.equal(s.left, s.due - 850 - 2100);
  assert.equal(s.overdue, 0);
});

test('marks: one dot per platform, max 3, PeraSure first', () => {
  const { BD } = load(files, { loan: 'none' });
  const occ = BD.occurrences(BD.sample());
  const mk = plain(BD.marks(occ, 2026, 10));
  assert.deepEqual(mk[8], [2]); assert.deepEqual(mk[25], [1]); assert.equal(mk[12], undefined);
});

test('byPlatform sorts November totals by amount', () => {
  const { BD } = load(files, { loan: 'none' });
  const rows = plain(BD.byPlatform(BD.occurrences(BD.sample()), 2026, 10));
  assert.deepEqual(rows.map(r => [r.platform, r.due]), [['BPI Visa', 8200], ['Meralco', 2450], ['GLoan', 2100], ['SPayLater', 1240]]);
});

test('range spans Aug 2026 to Jan 2027', () => {
  const { BD } = load(files, { loan: 'none' });
  assert.deepEqual(plain(BD.range(BD.occurrences(BD.sample()))), { min: { y: 2026, m: 7 }, max: { y: 2027, m: 0 } });
  assert.equal(BD.range([]), null);
});

test('ticksFor counts unpaid periods up to this one', () => {
  const { BD, CS } = load(files, { loan: 'active' });
  const occ = BD.occurrences([BD.perasure(CS.current)]);
  const ps = occ.filter(o => o.kind === 'perasure');
  assert.equal(BD.ticksFor(ps[0], occ), 1);
  assert.equal(BD.ticksFor(ps[2], occ), 3);
  assert.equal(BD.nextPeraSure(occ).id, ps[0].id);
});

test('tabs per mode and nav version', () => {
  const { BD } = load(files, {});
  const ids = (m, n) => plain(BD.tabs(m, n).map(t => t.id));
  assert.deepEqual(ids('express', 'a'), ['home', 'payment', 'bills', 'account']);
  assert.deepEqual(ids('plus', 'a'), ['home', 'payment', 'bills', 'account']);
  assert.deepEqual(ids('bills', 'a'), ['home', 'bills', 'account']);
  assert.deepEqual(ids('express', 'b'), ['home', 'bills', 'account']);
  assert.equal(BD.tabs('express', 'a')[2].label, 'Bills');
  assert.equal(BD.tabs('express', 'a')[2].icon, 'nav-bills');
});

test('expand: instalments keep the day, clip month ends; utility makes 3 months', () => {
  const { BD } = load(files, {});
  const s = BD.expand({ platform: 'Atome', kind: 'loan', amount: 990, dueISO: '2027-01-31', count: 3 });
  assert.deepEqual(plain(s.periods.map(p => p.dueISO)), ['2027-01-31', '2027-02-28', '2027-03-31']);
  assert.equal(s.source, 'manual'); assert.equal(s.dot, 5);
  assert.equal(BD.expand({ platform: 'PLDT', kind: 'utility', amount: 1699, dueISO: '2026-12-05' }).periods.length, 3);
  assert.equal(BD.expand({ platform: 'BDO', kind: 'card', amount: 5000, dueISO: '2026-12-01' }).periods[0].minimum, null);
});

test('expand: a bill typed in without an amount keeps it unknown (null), never 0', () => {
  const { BD } = load(['prototypes/app/bills-data.js']);
  const s = BD.expand({ platform: 'Converge', kind: 'utility', amount: null, dueISO: '2026-12-05' });
  assert.deepEqual(plain(s.periods.map(p => p.amount)), [null, null, null]);
  const occ = BD.occurrences([s]);
  assert.equal(BD.summary(occ, 2026, 11).due, 0);
});

test('dueSoon: unpaid bills from other platforms due today to 7 days ahead, soonest first; never the PeraSure loan or overdue ones', () => {
  const { BD } = load(['prototypes/app/bills-data.js']);
  const occ = [
    { id: 'a', kind: 'card', platform: 'A', dueISO: '2026-11-19', paid: false },   // +7: in
    { id: 'b', kind: 'loan', platform: 'B', dueISO: '2026-11-12', paid: false },   // today: in
    { id: 'c', kind: 'loan', platform: 'C', dueISO: '2026-11-20', paid: false },   // +8: out
    { id: 'd', kind: 'loan', platform: 'D', dueISO: '2026-11-10', paid: false },   // overdue: out
    { id: 'e', kind: 'perasure', platform: 'PeraSure', dueISO: '2026-11-17', paid: false },
    { id: 'f', kind: 'utility', platform: 'F', dueISO: '2026-11-15', paid: true }];
  assert.deepEqual(plain(BD.dueSoon(occ).map(o => o.id)), ['b', 'a']);
});

test('range includes today’s month, so Today never lands outside it (review I2)', () => {
  const { BD } = load(files, { loan: 'active' });
  const one = BD.occurrences([{ id: 'x', platform: 'X', kind: 'utility', dot: 5, source: 'manual', periods: [{ dueISO: '2027-03-20', amount: 100 }] }]);
  assert.deepEqual(plain(BD.range(one, '2026-11-12')), { min: { y: 2026, m: 10 }, max: { y: 2027, m: 2 } });
  assert.deepEqual(plain(BD.range(one)), { min: { y: 2027, m: 2 }, max: { y: 2027, m: 2 } });
  assert.deepEqual(plain(BD.range([], '2026-11-12')), { min: { y: 2026, m: 10 }, max: { y: 2026, m: 10 } });
});

test('editing a bill keeps its id, dot and paid payments (review I5)', () => {
  const { BD } = load(files, { loan: 'active' });
  const old = BD.expand({ platform: 'Home Credit', kind: 'loan', amount: 1500, dueISO: '2026-10-05', count: 6 }, [1, 2, 3, 4]);
  old.periods[0].paid = true; old.periods[1].paid = true;
  const se = BD.expand({ platform: 'Home Credit', kind: 'loan', amount: 1600, dueISO: '2026-10-05', count: 6 }, [1, 2, 3, 4, 5], old);
  assert.equal(se.id, old.id);
  assert.equal(se.dot, old.dot);
  assert.deepEqual(plain(se.periods.map(p => p.paid)), [true, true, false, false, false, false]);
  assert.equal(se.periods[2].amount, 1600);
});

test('a bill that repeats "Just once" has one payment; "Every month" keeps three (Monzo how-often step)', () => {
  const { BD } = load(files, { loan: 'active' });
  assert.equal(BD.expand({ platform: 'Globe', kind: 'utility', amount: 999, dueISO: '2026-11-30', once: true }).periods.length, 1);
  assert.deepEqual(plain(BD.expand({ platform: 'Globe', kind: 'utility', amount: 999, dueISO: '2026-11-30' }).periods.map(p => p.dueISO)), ['2026-11-30', '2026-12-30', '2027-01-30']);
});

test('trend: what is left to repay each day of the month — actual to today, then the estimate; an overdue payment stays (Insights, owner 2026-12-11)', () => {
  const { BD, CS } = load(files, { loan: 'active' });
  const occ = BD.occurrences([...BD.sample(), BD.perasure(CS.current)]);
  const sum = BD.summary(occ, 2026, 10);
  const tr = BD.trend(occ, 2026, 10);
  assert.equal(tr.days.length, 30);
  assert.equal(tr.due, sum.due);
  assert.equal(tr.days[0].left, sum.due);
  assert.equal(tr.days[11].iso, BD.TODAY);
  assert.equal(tr.days[11].est, false);
  assert.equal(tr.days[12].est, true);
  assert.equal(tr.days[14].left, sum.due - 1240);   // SPayLater on the 15th, expected paid on its day
  const gloan = occ.find(o => o.id === 'gloan-4');
  assert.equal(tr.days[29].left, gloan.amount);   // the overdue GLoan payment isn't expected to go away by itself
  assert.equal(tr.overdue.count, 1);
  assert.equal(tr.overdue.amount, gloan.amount);
  assert.equal(tr.paid + tr.coming + tr.overdue.amount, tr.due);
});

test('trend: a payment marked paid comes off on its due day', () => {
  const { BD, CS } = load(files, { loan: 'active' });
  const occ = BD.occurrences([...BD.sample(), BD.perasure(CS.current)], { 'gloan-4': 'full' });
  const tr = BD.trend(occ, 2026, 10);
  assert.equal(tr.days[6].left, tr.due);
  assert.equal(tr.days[7].left, tr.due - 2100);
  assert.equal(tr.overdue.count, 0);
  assert.equal(tr.days[29].left, 0);
});

test('year: one entry per month from the first payment to the last, with what falls due and what is paid', () => {
  const { BD, CS } = load(files, { loan: 'active' });
  const occ = BD.occurrences([...BD.sample(), BD.perasure(CS.current)]);
  const yr = BD.year(occ);
  const r = BD.range(occ, BD.TODAY);
  assert.deepEqual(plain(yr[0]).y * 12 + yr[0].m, r.min.y * 12 + r.min.m);
  assert.deepEqual(yr[yr.length - 1].y * 12 + yr[yr.length - 1].m, r.max.y * 12 + r.max.m);
  const nov = yr.find(x => x.y === 2026 && x.m === 10);
  const s = BD.summary(occ, 2026, 10);
  assert.equal(nov.due, s.due);
  assert.equal(nov.paid, s.paid);
});
