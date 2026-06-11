/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["sweph", "geo-tz"],
  },
};

export default nextConfig;
