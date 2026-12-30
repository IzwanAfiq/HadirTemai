// Pure rules shared by the server and the tests.

/** Distance in metres between two lat/lng points (haversine). */
export function distanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export const GPS_ACCURACY_MAX_M = 300;  // reject very vague phone locations

/** Date (YYYY-MM-DD), time (HH:MM) and weekday (1 = Monday … 7 = Sunday) in Malaysia. */
export function malaysiaDateTime(date = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false,
    }).formatToParts(date).map((x) => [x.type, x.value]),
  );
  const weekday = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday];
  return { day: `${p.year}-${p.month}-${p.day}`, time: `${p.hour === '24' ? '00' : p.hour}:${p.minute}`, weekday };
}

/** Weekday (1 = Monday … 7 = Sunday) of a YYYY-MM-DD date. */
export function weekdayOf(day) {
  const d = new Date(`${day}T00:00:00Z`).getUTCDay();
  return d === 0 ? 7 : d;
}

/** Late when checking in at or after lateFrom (both HH:MM): 07:26 is late, 07:25 is not. */
export function isLate(time, lateFrom) {
  return time >= lateFrom;
}

export const DEFAULT_GO_HOME = { 1: '13:35', 2: '13:35', 3: '13:05', 4: '13:35', 5: '11:35' };

/** Going-home time (HH:MM) for a weekday, or null on days with no set time. */
export function goHomeTime(weekday, goHome = DEFAULT_GO_HOME) {
  return goHome?.[weekday] ?? null;
}

/** Leaving early when checking out before the day's going-home time. */
export function isEarlyLeave(time, weekday, goHome = DEFAULT_GO_HOME) {
  const t = goHomeTime(weekday, goHome);
  return !!t && time < t;
}

/** Parses an ID list like "01, 18-21, 24-28" into a Set of numbers. */
export function parseIds(text) {
  const out = new Set();
  for (const part of String(text ?? '').split(',')) {
    const m = /^\s*(\d{1,3})\s*(?:-\s*(\d{1,3}))?\s*$/.exec(part);
    if (!m) continue;
    const a = Number(m[1]), b = m[2] ? Number(m[2]) : a;
    for (let i = Math.min(a, b); i <= Math.max(a, b); i++) out.add(i);
  }
  return out;
}

/**
 * The time rules for one staff member. Special groups (school.groups) are checked first:
 * a group with noTimes has no late or leave-early rules at all.
 * Returns { lateFrom: 'HH:MM' | null, goHome: { '1'..'5': 'HH:MM' } | null, group: name | null }.
 */
export function scheduleFor(school, staffId) {
  const n = Number(staffId);
  for (const g of school.groups ?? []) {
    if (!parseIds(g.ids).has(n)) continue;
    if (g.noTimes) return { lateFrom: null, goHome: null, group: g.name ?? null };
    return { lateFrom: g.lateFrom || school.lateFrom, goHome: g.goHome || school.goHome, group: g.name ?? null };
  }
  return { lateFrom: school.lateFrom, goHome: school.goHome, group: null };
}

/**
 * Checks the location sent with a check-in/out. Returns { ok, error?, distanceM }.
 * school: { lat, lng, radiusM }
 */
export function verifyLocation({ school, lat, lng, accuracy }) {
  if (![lat, lng, accuracy].every((n) => typeof n === 'number' && Number.isFinite(n))) {
    return { ok: false, error: 'Lokasi tidak sah. Sila benarkan akses lokasi.' };
  }
  const distanceM = distanceMeters(school.lat, school.lng, lat, lng);
  if (accuracy > GPS_ACCURACY_MAX_M) {
    return { ok: false, distanceM, error: `Lokasi kurang tepat (±${Math.round(accuracy)} m). Hidupkan GPS dan cuba di kawasan terbuka.` };
  }
  if (distanceM > school.radiusM) {
    return { ok: false, distanceM, error: `Anda berada ${(distanceM / 1000).toFixed(2)} km dari sekolah. Mesti dalam ${(school.radiusM / 1000).toFixed(1)} km.` };
  }
  return { ok: true, distanceM };
}
