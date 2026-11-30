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
