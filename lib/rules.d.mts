export function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number;
export const GPS_ACCURACY_MAX_M: number;
export function malaysiaDateTime(date?: Date): { day: string; time: string };
export function isLate(time: string, lateAfter: string): boolean;
export function verifyLocation(args: {
  school: { lat: number; lng: number; radiusM: number }; lat: number; lng: number; accuracy: number;
}): { ok: boolean; error?: string; distanceM?: number };
