/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      // The site lives under /en and /id. Visitors to the bare domain land on English.
      { source: "/", destination: "/en", permanent: false },
      // "Insights" was renamed to "Publications".
      { source: "/:locale(en|id)/insights", destination: "/:locale/publications", permanent: true },
    ];
  },
};

export default nextConfig;
