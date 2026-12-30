import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'HadirTemai · SK Temai',
    short_name: 'HadirTemai',
    description: 'Kehadiran guru & kakitangan SK Temai',
    start_url: '/',
    display: 'standalone',
    background_color: '#F4F7F7',
    theme_color: '#0D9488',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
