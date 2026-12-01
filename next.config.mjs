/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV === 'development';

const nextConfig = {
  basePath: '/tritikbdb',
  reactStrictMode: true,
  sassOptions: {
    silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'legacy-js-api'],
  },
  async redirects() {
    if (!isDev) return [];
    return [
      {
        source: '/',
        destination: '/tritikbdb',
        basePath: false,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
