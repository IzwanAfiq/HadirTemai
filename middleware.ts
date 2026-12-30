import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, readSession } from '@/lib/session';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await readSession(req.cookies.get(COOKIE)?.value);
  const isApi = pathname.startsWith('/api/');
  if (!session) {
    if (isApi) return NextResponse.json({ error: 'Sila log masuk.' }, { status: 401 });
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if ((pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) && !session.admin) {
    if (isApi) return NextResponse.json({ error: 'Akses admin sahaja.' }, { status: 403 });
    return NextResponse.redirect(new URL('/hadir', req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/hadir/:path*', '/profil/:path*', '/admin/:path*', '/api/((?!auth/|setup|relief/).*)'],
};
