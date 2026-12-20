/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["next-mdx-remote"],
  async redirects() {
    return [
      { source: "/projects", destination: "/eibut", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.md": { condition: { query: "?raw" }, type: "text" },
      "*.mdx": { condition: { query: "?raw" }, type: "text" },
    },
  },
};

export default nextConfig;
