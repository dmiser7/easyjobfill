/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: false,
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });
    return config;
  },
  /*async headers() {
        return [
            {
                source: '/:path*',
                headers: [
                    {
                        key: 'x-custom-header',
                        value: 'my custom header value',
                    },
                ],
            },
        ];
    },
    async redirects() {
        return [
            {
                source: '/',
                destination: 'https://stackoverflow.com/posts/66662033',
                permanent: false,
                basePath: false
            },
        ]
    },*/
};

module.exports = config;
