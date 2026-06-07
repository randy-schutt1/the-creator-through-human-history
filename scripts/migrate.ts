/**
 * Apply Drizzle migrations to the configured Postgres database.
 *   DATABASE_URL=postgres://… pnpm db:migrate
 */
import "./load-env.ts";
import { getDb, getDriver } from "@/server/db";

async function main() {
  const driver = getDriver();
  const db = getDb();
  console.log(`Applying migrations from ./drizzle (driver: ${driver}) …`);
  if (driver === "postgres") {
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await migrate(db as any, { migrationsFolder: "./drizzle" });
  } else {
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await migrate(db as any, { migrationsFolder: "./drizzle" });
  }
  console.log("✓ Migrations applied.");
  process.exit(0);
}

main().catch((e) => {
  console.error("Migration failed:", e);
  process.exit(1);
});
