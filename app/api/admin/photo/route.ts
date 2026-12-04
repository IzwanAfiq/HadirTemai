import { sql } from '@/lib/db';
import { apiSession } from '@/lib/auth';

// Returns the selfie saved with an attendance record: ?id=123&type=in|out
export async function GET(req: Request) {
  if (!(await apiSession(true))) return new Response('Akses admin sahaja.', { status: 403 });
  const url = new URL(req.url);
  const id = Number(url.searchParams.get('id'));
  const type = url.searchParams.get('type') === 'out' ? 'out' : 'in';
  if (!Number.isInteger(id)) return new Response('Tidak sah', { status: 400 });
  const [row] = await sql<{ photo: string | null }[]>`SELECT ${sql(type === 'out' ? 'out_photo' : 'in_photo')} AS photo FROM attendance WHERE id = ${id}`;
  if (!row?.photo) return new Response('Tiada gambar', { status: 404 });
  const buf = Buffer.from(row.photo.split(',')[1], 'base64');
  return new Response(buf, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=3600' } });
}
