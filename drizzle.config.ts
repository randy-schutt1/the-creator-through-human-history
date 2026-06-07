import type { Config } from "drizzle-kit";

export default {
  schema: "./src/server/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  schemaFilter: ["tcthh"],
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      process.env.POSTGRES_URL ??
      process.env.POSTGRES_PRISMA_URL ??
      "postgres://localhost:5432/postgres",
  },
} satisfies Config;
