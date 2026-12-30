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

/** Date (YYYY-MM-DD) and time (HH:MM) in Malaysia for a given instant. */
export function malaysiaDateTime(date = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false,
    }).formatToParts(date).map((x) => [x.type, x.value]),
  );
  return { day: `${p.year}-${p.month}-${p.day}`, time: `${p.hour === '24' ? '00' : p.hour}:${p.minute}` };
}

/** True if a check-in at HH:MM is after the late threshold HH:MM. */
export function isLate(time, lateAfter) {
  return time > lateAfter;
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
