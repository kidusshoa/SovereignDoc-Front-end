import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@web5/api', '@web5/credentials'],
  },
};

export default nextConfig;
