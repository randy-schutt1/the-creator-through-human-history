/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // libsql/drizzle are server-only; keep them external to the server bundle.
  serverExternalPackages: ["@libsql/client", "libsql"],
};

export default nextConfig;
