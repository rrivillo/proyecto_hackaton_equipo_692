/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable static export for development with DynamoDB API routes
  // Re-enable for production static builds: output: 'export',
  reactStrictMode: true,
};

module.exports = nextConfig;
