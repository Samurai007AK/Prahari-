/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  images: {
    unoptimized: true,
  },
  basePath: process.env.NODE_ENV === 'production' ? '/Prahari-' : '',
  assetPrefix: process.env.NODE_ENV === 'production' ? '/Prahari-/' : '',
}

module.exports = nextConfig