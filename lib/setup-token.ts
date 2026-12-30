import { timingSafeEqual } from 'node:crypto';

export const tokenOk = (given: string) => {
  const expected = process.env.SETUP_TOKEN ?? '';
  if (expected.length < 12) return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
};
