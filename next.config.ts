import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['@web5/api', '@web5/credentials'],
};

export default nextConfig;
