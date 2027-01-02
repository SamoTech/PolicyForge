import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  basePath: '/tools/policyforge',
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
