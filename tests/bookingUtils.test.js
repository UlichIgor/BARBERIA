import test from 'node:test';
import assert from 'node:assert/strict';
import { overlaps } from '../src/lib/bookingUtils.js';

test('detects overlapping numeric appointment slots',()=>{
  assert.equal(overlaps(600,630,615,645),true);
  assert.equal(overlaps(600,630,630,660),false);
  assert.equal(overlaps(600,630,570,600),false);
});
test('compares ISO timestamps by instant, not string formatting',()=>{
  assert.equal(overlaps('2026-11-30T10:00:00.000Z','2026-11-30T10:30:00.000Z','2026-11-30 10:15:00+00','2026-11-30 10:45:00+00'),true);
  assert.equal(overlaps('2026-11-30T10:00:00.000Z','2026-11-30T10:30:00.000Z','2026-11-30T10:30:00+00:00','2026-11-30T11:00:00+00:00'),false);
});
test('ignores malformed timestamps safely',()=>{
  assert.equal(overlaps('bad','also bad','2026-11-30T10:00:00Z','2026-11-30T10:30:00Z'),false);
});

import { dayHours, createStartTimes, OPEN_MINUTES, STEP_MINUTES } from '../src/lib/bookingSchedule.js';

test('weekday hours are 10:00-19:00 Monday through Friday', () => {
  for (const date of ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']) {
    assert.equal(dayHours(date), 19 * 60);
    assert.equal(createStartTimes(date, 30).at(0), '10:00');
    assert.equal(createStartTimes(date, 30).at(-1), '18:30');
  }
});

test('Saturday hours are 10:00-15:00 and no slot ends after closing', () => {
  assert.equal(dayHours('2026-12-05'), 15 * 60);
  assert.equal(createStartTimes('2026-12-05', 30).at(-1), '14:30');
  assert.equal(createStartTimes('2026-12-05', 60).at(-1), '14:00');
});

test('Sunday is closed and invalid dates return no slots', () => {
  assert.equal(dayHours('2026-12-06'), 0);
  assert.deepEqual(createStartTimes('2026-12-06'), []);
  assert.equal(dayHours('2026-02-30'), 0);
  assert.equal(dayHours('invalid'), 0);
});

test('slot interval remains 30 minutes', () => {
  assert.equal(OPEN_MINUTES, 600);
  assert.equal(STEP_MINUTES, 30);
});
