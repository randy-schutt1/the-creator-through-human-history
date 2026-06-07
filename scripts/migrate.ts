/**
 * Apply Drizzle migrations to the local SQLite database.
 *   pnpm db:migrate
 */
import "./load-env.ts";
import { migrate } from "drizzle-orm/libsql/migrator";
import { getDb } from "@/server/db";

async function main() {
  const db = getDb();
  console.log("Applying migrations from ./drizzle …");
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("✓ Migrations applied.");
}

main().catch((e) => {
  console.error("Migration failed:", e);
  process.exit(1);
});
