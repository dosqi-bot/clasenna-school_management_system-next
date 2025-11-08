/* @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://clasenna.tetrabit.my.id/api/:path*',
      },
    ]
  },
}

module.exports = nextConfig