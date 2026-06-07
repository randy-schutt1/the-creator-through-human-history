import type { Config } from "drizzle-kit";
import path from "node:path";

const url = process.env.DATABASE_URL ?? "./data/app.db";
const resolved = url.startsWith("file:") || url.includes("://")
  ? url
  : "file:" + path.resolve(process.cwd(), url);

export default {
  schema: "./src/server/schema/index.ts",
  out: "./drizzle",
  dialect: "sqlite",
  dbCredentials: { url: resolved },
} satisfies Config;
