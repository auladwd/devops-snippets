/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone', // cPanel Node.js deployment-এর জন্য দরকার
  images: {
    domains: ['lh3.googleusercontent.com'],
  },
};

module.exports = nextConfig;
