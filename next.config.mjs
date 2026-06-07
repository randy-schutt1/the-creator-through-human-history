/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // DB drivers are server-only; keep them external to the server bundle.
  serverExternalPackages: ["postgres", "@electric-sql/pglite"],
  // Ship the seed workbooks inside the /admin function so the in-app importer can
  // seed the hosted database (build prompt §12.15; deployment seeding).
  outputFileTracingIncludes: {
    "/admin": ["./data/imports/**"],
    "/admin/**": ["./data/imports/**"],
  },
};

export default nextConfig;
