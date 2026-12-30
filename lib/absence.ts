export const ABSENCE_TYPES = ['CUTI TANPA REKOD', 'CUTI SAKIT', 'MC'] as const;
export const OTHER = 'SEBAB-SEBAB LAIN';

/** One line for reports: "CUTI SAKIT · Tempat: Klinik Pekan · Masa: 8.00 pagi". */
export function absenceNote(r: { absent_reason: string | null; absent_place?: string | null; absent_time?: string | null }) {
  if (!r.absent_reason) return null;
  return [r.absent_reason, r.absent_place && `Tempat: ${r.absent_place}`, r.absent_time && `Masa: ${r.absent_time}`].filter(Boolean).join(' · ');
}
