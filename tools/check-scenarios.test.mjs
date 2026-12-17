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

/* ---- Insights fields (all optional) ---- */
const withNote = (note) => { const d = base(); d.scenarios.scenarios[0].steps[1].notes = [note]; return d; };
const withStep = (patch) => { const d = base(); Object.assign(d.scenarios.scenarios[0].steps[1], patch); return d; };
const withExceptions = (d) => { d.scenarios.exceptions = [{ id: 'fail', name: T('Failure') }, { id: 'empty', name: T('Empty') }]; return d; };
const pain = (extra) => ({ kind: 'pain', text: T('x'), severity: 2, ...extra });

test('rejects an unknown note kind', () => {
  const e = check(withNote({ kind: 'idea', text: T('x') })).errors;
  assert.ok(e.some((m) => m.includes('"idea"')), e.join('\n'));
});
test('accepts pain and opportunity', () => {
  const d = withNote(pain());
  d.scenarios.scenarios[0].steps[2].notes = [{ kind: 'opportunity', text: T('y'), severity: 1 }];
  assert.deepEqual(check(d).errors, []);
});
test('pain needs severity 1-3', () => {
  assert.ok(check(withNote({ kind: 'pain', text: T('x') })).errors.some((m) => m.includes('severity')));
  assert.ok(check(withNote(pain({ severity: 4 }))).errors.some((m) => m.includes('severity')));
  assert.deepEqual(check(withNote(pain({ severity: 2 }))).errors, []);
});
test('opportunity needs severity 1-3', () => {
  assert.ok(check(withNote({ kind: 'opportunity', text: T('x') })).errors.some((m) => m.includes('severity')));
  assert.deepEqual(check(withNote({ kind: 'opportunity', text: T('x'), severity: 2 })).errors, []);
});
test('severity out of range on any note is an error', () => {
  for (const kind of ['dev', 'question', 'pain', 'opportunity'])
    assert.ok(check(withNote({ kind, text: T('x'), severity: 9 })).errors.some((m) => m.includes('severity')), kind);
});
test('evidence items need label and url', () => {
  const e = check(withNote(pain({ evidence: [{ label: 'x' }, { url: 'http://a' }] }))).errors;
  assert.equal(e.filter((m) => m.includes('evidence')).length, 2, e.join('\n'));
  assert.deepEqual(check(withNote(pain({ evidence: [{ label: 'x', url: 'http://a' }] }))).errors, []);
});
test('question status must be open or decided', () => {
  const e = check(withNote({ kind: 'question', text: T('x'), status: 'maybe' })).errors;
  assert.ok(e.some((m) => m.includes('status')), e.join('\n'));
  assert.deepEqual(check(withNote({ kind: 'question', text: T('x'), status: 'open' })).errors, []);
});
test('decided needs decided.date YYYY-MM-DD and decided.text', () => {
  const q = (o) => withNote({ kind: 'question', text: T('x'), status: 'decided', ...o });
  assert.ok(check(q({})).errors.some((m) => m.includes('decided')));
  assert.ok(check(q({ decided: { date: '12-16', text: T('y') } })).errors.some((m) => m.includes('date')));
  assert.ok(check(q({ decided: { date: '2026-12-16' } })).errors.some((m) => m.includes('text')));
  assert.deepEqual(check(q({ decided: { date: '2026-12-16', text: T('y') } })).errors, []);
});
test('cost.inputs is a non-negative integer and cost.wait a boolean', () => {
  for (const cost of [{ inputs: -1 }, { inputs: 1.5 }, { inputs: '2' }, { wait: 'yes' }])
    assert.ok(check(withStep({ cost })).errors.some((m) => m.includes('cost')), JSON.stringify(cost));
  assert.deepEqual(check(withStep({ cost: { inputs: 0, wait: true } })).errors, []);
});
test('exception must be a declared type', () => {
  const d = withExceptions(withStep({ exception: 'ghost' }));
  assert.ok(check(d).errors.some((m) => m.includes('ghost')));
  assert.ok(!check(withExceptions(withStep({ exception: 'fail' }))).errors.some((m) => m.includes('exception')));
});
test('na needs a declared exception and why', () => {
  const d = withExceptions(base());
  d.scenarios.scenarios[0].na = [{ exception: 'ghost', why: T('x') }, { exception: 'fail' }];
  const e = check(d).errors;
  assert.ok(e.some((m) => m.includes('ghost')), e.join('\n'));
  assert.ok(e.some((m) => m.includes('why')), e.join('\n'));
});
test('an exception both drawn and in na is an error', () => {
  const d = withExceptions(withStep({ exception: 'fail' }));
  d.scenarios.scenarios[0].na = [{ exception: 'fail', why: T('x') }];
  assert.ok(check(d).errors.some((m) => m.includes('fail') && m.includes('na')));
});
test('ticketUrl must be a string when present', () => {
  const d = base(); d.scenarios.ticketUrl = 5;
  assert.ok(check(d).errors.some((m) => m.includes('ticketUrl')));
  d.scenarios.ticketUrl = 'https://x/browse/';
  assert.deepEqual(check(d).errors, []);
});
test('a missing exception is a hint, not an error', () => {
  const d = withExceptions(base());
  d.scenarios.scenarios[0].steps[1].exception = 'empty';
  const r = check(d);
  assert.equal(r.errors.length, 0);
  assert.equal(r.hints.length, 1);
  assert.ok(r.hints[0].includes('s1') && r.hints[0].includes('fail'));
  d.scenarios.scenarios[0].na = [{ exception: 'fail', why: T('x') }];
  assert.equal(check(d).hints.length, 0);
});
test('no exceptions declared gives no hints', () => {
  assert.deepEqual(check(base()).hints, []);
});
test('evidence label may be { zh, en } or a string; an empty label is an error', () => {
  const ev = (label) => check(withNote(pain({ evidence: [{ label, url: 'http://a' }] }))).errors;
  assert.deepEqual(ev(T('Ticket')), []);
  assert.deepEqual(ev('Ticket'), []);
  for (const bad of ['', '  ', { zh: '', en: '' }, { zh: 'x' }, undefined])
    assert.ok(ev(bad).some((m) => m.includes('evidence')), JSON.stringify(bad));
});
test('duplicate ids in exceptions are an error', () => {
  const d = base();
  d.scenarios.exceptions = [{ id: 'fail', name: T('Fail') }, { id: 'fail', name: T('Again') }];
  assert.ok(check(d).errors.some((m) => m.includes('"fail"') && m.includes('twice')));
});
