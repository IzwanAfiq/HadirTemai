import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = { title: 'HadirTemai', description: 'Kehadiran guru & kakitangan SK Temai' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0D9488', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms">
      <body>{children}</body>
    </html>
  );
}
