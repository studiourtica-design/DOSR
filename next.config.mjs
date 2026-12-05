/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Character photos go through a server action. Vercel itself caps request bodies at 4.5 MB.
    serverActions: { bodySizeLimit: '4mb' },
  },
};

export default nextConfig;
