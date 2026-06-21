/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Body size limit for Server Actions / route handlers (upload size guard).
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
