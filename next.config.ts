import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['mongoose'],
  // Hide the floating Next.js dev badge; it overlapped the mobile bottom navigation.
  devIndicators: false,
};

export default nextConfig;
