import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  test: {
    globals: true,
    pool: "forks",
    include: ["tests/**/*.test.ts"],
    // Tests run on in-memory PGlite (no DATABASE_URL ⇒ PGlite path).
  },
});
