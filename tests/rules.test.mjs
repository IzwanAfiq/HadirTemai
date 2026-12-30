import { test } from 'node:test';
import assert from 'node:assert/strict';
import { distanceMeters, verifyLocation, malaysiaDateTime, isLate, isEarlyLeave, goHomeTime, weekdayOf } from '../lib/rules.mjs';

const school = { lat: 3.542205, lng: 103.224966, radiusM: 1000 };
// 1 degree of latitude ≈ 111.2 km
const north = (m) => school.lat + m / 111195;

test('distance is ~0 at the school and ~1 km one km north', () => {
  assert.ok(distanceMeters(school.lat, school.lng, school.lat, school.lng) < 0.01);
  const d = distanceMeters(school.lat, school.lng, north(1000), school.lng);
  assert.ok(Math.abs(d - 1000) < 2, `got ${d}`);
});

test('accepts inside 1 km', () => {
  assert.equal(verifyLocation({ school, lat: north(950), lng: school.lng, accuracy: 20 }).ok, true);
});

test('rejects outside 1 km', () => {
  const r = verifyLocation({ school, lat: north(1100), lng: school.lng, accuracy: 20 });
  assert.equal(r.ok, false);
  assert.match(r.error, /1\.10 km/);
});

test('rejects vague or missing GPS', () => {
  assert.equal(verifyLocation({ school, lat: school.lat, lng: school.lng, accuracy: 900 }).ok, false);
  assert.equal(verifyLocation({ school, lat: NaN, lng: school.lng, accuracy: 10 }).ok, false);
});

test('Malaysia date/time and lateness', () => {
  // 2026-12-03 23:30 UTC = 2026-12-04 07:30 in Malaysia (UTC+8)
  assert.deepEqual(malaysiaDateTime(new Date('2026-12-03T23:30:00Z')), { day: '2026-12-04', time: '07:30', weekday: 5 });
  assert.equal(isLate('07:25', '07:26'), false);
  assert.equal(isLate('07:26', '07:26'), true);
  assert.equal(isLate('08:00', '07:26'), true);
});

test('going-home times and leaving early', () => {
  // 2026-12-28 is a Monday
  assert.deepEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'].map(weekdayOf), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((d) => goHomeTime(d)), ['13:35', '13:35', '13:05', '13:35', '11:35', null, null]);
  assert.equal(isEarlyLeave('13:34', 1), true);
  assert.equal(isEarlyLeave('13:35', 1), false);
  assert.equal(isEarlyLeave('13:10', 3), false);
  assert.equal(isEarlyLeave('13:04', 3), true);
  assert.equal(isEarlyLeave('11:30', 5), true);
  assert.equal(isEarlyLeave('11:35', 5), false);
  assert.equal(isEarlyLeave('09:00', 6), false); // Saturday: no going-home time
});
