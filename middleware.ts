import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, readSession, canViewReports } from '@/lib/session';

// Report pages and downloads: admin or moderator. Everything else under /admin: admin only.
const REPORT_PAGES = ['/admin', '/admin/bulanan', '/admin/individu'];
const REPORT_APIS = ['/api/admin/export'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await readSession(req.cookies.get(COOKIE)?.value);
  const isApi = pathname.startsWith('/api/');
  if (!session) {
    if (isApi) return NextResponse.json({ error: 'Sila log masuk.' }, { status: 401 });
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    const path = pathname.replace(/\/+$/, '') || '/';
    const reportOnly = REPORT_PAGES.includes(path) || REPORT_APIS.includes(path);
    const allowed = session.admin || (reportOnly && canViewReports(session));
    if (!allowed) {
      if (isApi) return NextResponse.json({ error: 'Akses admin sahaja.' }, { status: 403 });
      return NextResponse.redirect(new URL(canViewReports(session) ? '/admin' : '/hadir', req.url));
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/hadir/:path*', '/profil/:path*', '/admin/:path*', '/api/((?!auth/|setup|relief/).*)'],
};
