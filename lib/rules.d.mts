export function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number;
export const GPS_ACCURACY_MAX_M: number;
export function malaysiaDateTime(date?: Date): { day: string; time: string; weekday: number };
export function weekdayOf(day: string): number;
export function isLate(time: string, lateFrom: string): boolean;
export type GoHome = Record<number | string, string>;
export const DEFAULT_GO_HOME: GoHome;
export function goHomeTime(weekday: number, goHome?: GoHome): string | null;
export function isEarlyLeave(time: string, weekday: number, goHome?: GoHome): boolean;
export function verifyLocation(args: {
  school: { lat: number; lng: number; radiusM: number }; lat: number; lng: number; accuracy: number;
}): { ok: boolean; error?: string; distanceM?: number };
