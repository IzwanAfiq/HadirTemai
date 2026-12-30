/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['exceljs'],
  async headers() {
    return [{
      source: '/(.*)',
      headers: [
        { key: 'Permissions-Policy', value: 'camera=(), geolocation=(self)' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'same-origin' },
      ],
    }];
  },
};
export default nextConfig;
