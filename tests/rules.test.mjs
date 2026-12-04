import { test } from 'node:test';
import assert from 'node:assert/strict';
import { distanceMeters, verifyPresence, malaysiaDateTime, isLate } from '../lib/rules.mjs';

const school = { lat: 3.542205, lng: 103.224966, radiusM: 1000 };
const face = Array.from({ length: 128 }, (_, i) => (i % 7) / 10);
const near = (d) => face.map((v, i) => (i === 0 ? v + d : v));
// 1 degree of latitude ≈ 111.2 km
const north = (m) => school.lat + m / 111195;

test('distance is ~0 at the school and ~1 km one km north', () => {
  assert.ok(distanceMeters(school.lat, school.lng, school.lat, school.lng) < 0.01);
  const d = distanceMeters(school.lat, school.lng, north(1000), school.lng);
  assert.ok(Math.abs(d - 1000) < 2, `got ${d}`);
});

test('accepts inside 1 km with a matching face', () => {
  const r = verifyPresence({ school, registered: [face], lat: north(950), lng: school.lng, accuracy: 20, descriptor: near(0.1) });
  assert.equal(r.ok, true);
});

test('rejects outside 1 km', () => {
  const r = verifyPresence({ school, registered: [face], lat: north(1100), lng: school.lng, accuracy: 20, descriptor: face });
  assert.equal(r.ok, false);
  assert.match(r.error, /1\.10 km/);
});

test('rejects a different face', () => {
  const r = verifyPresence({ school, registered: [face], lat: school.lat, lng: school.lng, accuracy: 20, descriptor: near(0.7) });
  assert.equal(r.ok, false);
  assert.match(r.error, /Wajah tidak sepadan/);
});

test('rejects vague GPS, missing face and unregistered staff', () => {
  assert.equal(verifyPresence({ school, registered: [face], lat: school.lat, lng: school.lng, accuracy: 900, descriptor: face }).ok, false);
  assert.equal(verifyPresence({ school, registered: [face], lat: school.lat, lng: school.lng, accuracy: 10, descriptor: [1, 2] }).ok, false);
  assert.equal(verifyPresence({ school, registered: null, lat: school.lat, lng: school.lng, accuracy: 10, descriptor: face }).ok, false);
});

test('Malaysia date/time and lateness', () => {
  // 2026-12-03 23:30 UTC = 2026-12-04 07:30 in Malaysia (UTC+8)
  assert.deepEqual(malaysiaDateTime(new Date('2026-12-03T23:30:00Z')), { day: '2026-12-04', time: '07:30' });
  assert.equal(isLate('07:30', '07:30'), false);
  assert.equal(isLate('07:31', '07:30'), true);
});
