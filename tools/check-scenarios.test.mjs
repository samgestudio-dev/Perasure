import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check } from './check-scenarios.mjs';

const T = (s) => ({ zh: s, en: s });
const pages = { sections: [{ pages: [
  { id: 'home', states: [{ en: 'Idle' }, { en: 'Busy' }] },
  { id: 'bills' }] }] };
const base = () => ({
  pages,
  iterations: [],
  scenarios: {
    groups: [{ id: 'g', name: T('G') }],
    scenarios: [{ id: 's1', group: 'g', title: T('t'), who: T('w'), goal: T('g'), steps: [
      { id: 'a', page: 'home' },
      { id: 'b', page: 'home', state: 'Busy', from: 'a', action: T('Tap') },
      { id: 'c', page: 'bills', from: 'b', action: T('Tap') }] }],
    unreachable: [] } });

test('passes when every state is covered', () => {
  const r = check(base());
  assert.deepEqual(r.errors, []);
  assert.equal(r.covered, 3);
  assert.equal(r.total, 3);
});
test('reports an unknown page', () => {
  const d = base(); d.scenarios.scenarios[0].steps[2].page = 'nope';
  const e = check(d).errors;
  assert.ok(e.some((m) => m.includes('s1') && m.includes('"c"') && m.includes('unknown page')), e.join('\n'));
});
test('reports an unknown state name', () => {
  const d = base(); d.scenarios.scenarios[0].steps[1].state = 'Ghost';
  assert.ok(check(d).errors.some((m) => m.includes('Ghost')));
});
test('reports a from that points nowhere', () => {
  const d = base(); d.scenarios.scenarios[0].steps[2].from = 'zzz';
  assert.ok(check(d).errors.some((m) => m.includes('zzz')));
});
test('reports a from cycle', () => {
  const d = base(); d.scenarios.scenarios[0].steps[0].from = 'b';
  assert.ok(check(d).errors.some((m) => m.includes('cycle')));
});
test('reports a from that points forward', () => {
  const d = base(); d.scenarios.scenarios[0].steps[1].from = 'c';
  d.scenarios.scenarios[0].steps[2].from = 'a';
  assert.ok(check(d).errors.some((m) => m.includes('forward')));
});
test('reports an uncovered state, but not in partial mode', () => {
  const d = base(); d.scenarios.scenarios[0].steps.splice(1, 1); d.scenarios.scenarios[0].steps[1].from = 'a';
  const r = check(d);
  assert.ok(r.errors.some((m) => m.includes('home') && m.includes('Busy')));
  assert.equal(r.covered, 2);
  assert.deepEqual(check(d, { partial: true }).errors, []);
});
test('accepts a state listed in unreachable', () => {
  const d = base(); d.scenarios.scenarios[0].steps.splice(1, 1); d.scenarios.scenarios[0].steps[1].from = 'a';
  d.scenarios.unreachable = [{ page: 'home', state: 'Busy', why: T('Tune only') }];
  const r = check(d);
  assert.deepEqual(r.errors, []);
  assert.equal(r.covered, 3);
});
test('unreachable without a state means the default state, and must name a real page', () => {
  const d = base(); d.scenarios.scenarios[0].steps = [{ id: 'a', page: 'home', state: 'Busy' }, { id: 'c', page: 'bills', from: 'a', action: T('x') }];
  d.scenarios.unreachable = [{ page: 'home', why: T('x') }, { page: 'gone', why: T('x') }];
  const e = check(d).errors;
  assert.equal(e.length, 1);
  assert.ok(e[0].includes('gone'));
});
test('reports an iteration change naming an unknown scenario', () => {
  const d = base(); d.iterations = [{ id: 'v1', changes: [{ scenarios: ['s1', 'ghost'] }, {}] }];
  const e = check(d).errors;
  assert.equal(e.length, 1);
  assert.ok(e[0].includes('ghost') && e[0].includes('v1'));
});
test('rejects a step with no action unless it is the first', () => {
  const d = base(); delete d.scenarios.scenarios[0].steps[1].action;
  const e = check(d).errors;
  assert.ok(e.some((m) => m.includes('"b"') && m.includes('action')));
  assert.ok(!e.some((m) => m.includes('"a"')));
});
