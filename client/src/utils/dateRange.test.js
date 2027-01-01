import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayOf, presetRange, rangeProblem, readRange } from './dateRange.js';

const read = (query) => readRange(new URLSearchParams(query), '2027-01-31');

test('presets end today and include both days', () => {
  assert.deepEqual(presetRange('7d', '2027-01-07'), { from: '2027-01-01', to: '2027-01-07' });
  assert.deepEqual(presetRange('30d', '2027-01-30'), { from: '2027-01-01', to: '2027-01-30' });
  assert.deepEqual(presetRange('3m', '2027-04-15'), { from: '2027-01-16', to: '2027-04-15' });
  assert.equal(presetRange('6m', '2027-01-15').from, '2026-07-16');
  assert.equal(presetRange('3m', '2027-05-31').from, '2027-03-01', 'February is shorter');
});

test('today is the day in Cairo', () => {
  assert.equal(dayOf('2027-01-01T21:59:00Z'), '2027-01-01');
  assert.equal(dayOf('2027-01-01T22:00:00Z'), '2027-01-02');
});

test('the address keeps the range, and a wrong one becomes the last 30 days', () => {
  assert.deepEqual(read('from=2026-12-01&to=2026-12-31'), { preset: 'custom', from: '2026-12-01', to: '2026-12-31' });
  assert.equal(read('range=6m').preset, '6m');
  for (const query of ['', 'range=9y', 'from=2026-12-01', 'from=2026-12-31&to=2026-12-01', 'from=2026-02-30&to=2026-03-01']) {
    assert.deepEqual(read(query), { preset: '30d', from: '2027-01-02', to: '2027-01-31' }, query);
  }
});

test('a custom range says what is wrong', () => {
  assert.equal(rangeProblem('2026-01-01', ''), 'missing');
  assert.equal(rangeProblem('2026-01-02', '2026-01-01'), 'order');
  assert.equal(rangeProblem('2020-01-01', '2026-01-01'), 'too_long');
  assert.equal(rangeProblem('2026-01-01', '2026-01-01'), null);
});
