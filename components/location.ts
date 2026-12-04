'use client';
export type Fix = { lat: number; lng: number; accuracy: number };

/** Gets a GPS fix, waiting up to ~15 s for an accurate one. */
export function getLocation(): Promise<Fix> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Peranti ini tidak menyokong lokasi.'));
    let best: Fix | null = null;
    const done = (fix: Fix | null, err?: string) => {
      navigator.geolocation.clearWatch(watch);
      clearTimeout(timer);
      if (fix) resolve(fix); else reject(new Error(err ?? 'Lokasi tidak diperoleh.'));
    };
    const watch = navigator.geolocation.watchPosition(
      (p) => {
        const fix = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy };
        if (!best || fix.accuracy < best.accuracy) best = fix;
        if (fix.accuracy <= 50) done(fix);
      },
      (e) => done(null, e.code === e.PERMISSION_DENIED
        ? 'Akses lokasi ditolak. Benarkan lokasi untuk laman ini dalam tetapan pelayar.'
        : 'Lokasi tidak diperoleh. Hidupkan GPS dan cuba lagi.'),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
    );
    const timer = setTimeout(() => done(best, 'Lokasi tidak diperoleh. Hidupkan GPS dan cuba lagi.'), 15000);
  });
}
