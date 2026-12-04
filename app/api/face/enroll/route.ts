import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { apiSession } from '@/lib/auth';
import { isDescriptor, faceDistance } from '@/lib/rules.mjs';

// Saves 3 face samples for the logged-in staff member. Only allowed when no
// face is registered yet; an admin must reset it before it can change.
export async function POST(req: Request) {
  const s = await apiSession();
  if (!s) return NextResponse.json({ error: 'Sila log masuk.' }, { status: 401 });
  const { descriptors } = await req.json().catch(() => ({}));
  if (!Array.isArray(descriptors) || descriptors.length < 3 || descriptors.length > 5 || !descriptors.every(isDescriptor)) {
    return NextResponse.json({ error: 'Data wajah tidak lengkap. Cuba lagi.' }, { status: 400 });
  }
  // All samples must be the same person.
  for (let i = 1; i < descriptors.length; i++) {
    if (faceDistance(descriptors[0], descriptors[i]) > 0.55) {
      return NextResponse.json({ error: 'Gambar-gambar wajah tidak konsisten. Pastikan hanya anda dalam kamera dan cuba lagi.' }, { status: 400 });
    }
  }
  const updated = await sql`UPDATE staff SET face_descriptors = ${sql.json(descriptors)}
                            WHERE id = ${s.id} AND face_descriptors IS NULL RETURNING id`;
  if (!updated.length) return NextResponse.json({ error: 'Wajah sudah didaftarkan. Minta admin set semula jika perlu.' }, { status: 409 });
  return NextResponse.json({ ok: true });
}
