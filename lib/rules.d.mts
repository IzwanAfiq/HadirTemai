export function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number;
export function faceDistance(a: number[], b: number[]): number;
export function bestFaceDistance(d: number[], registered: number[][]): number;
export const FACE_MATCH_MAX: number;
export const GPS_ACCURACY_MAX_M: number;
export function isDescriptor(d: unknown): d is number[];
export function malaysiaDateTime(date?: Date): { day: string; time: string };
export function isLate(time: string, lateAfter: string): boolean;
export function verifyPresence(args: {
  school: { lat: number; lng: number; radiusM: number };
  registered: number[][] | null; lat: number; lng: number; accuracy: number; descriptor: unknown;
}): { ok: boolean; error?: string; distanceM?: number; faceDist?: number };
