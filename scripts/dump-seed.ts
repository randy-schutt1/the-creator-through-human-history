/**
 * Dump the locally-seeded PGlite `tcthh` schema to INSERT statements, so the same
 * data can be loaded into Supabase via the MCP (no DB password needed).
 *   pnpm tsx scripts/dump-seed.ts
 * Writes data/seed/<table>.sql and prints a size summary.
 */
import "./load-env.ts";
import fs from "node:fs";
import path from "node:path";
import { getDb, getRawClient } from "@/server/db";

function lit(v: unknown): string {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "NULL";
  if (typeof v === "boolean") return v ? "1" : "0";
  return "'" + String(v).replace(/'/g, "''") + "'";
}

async function main() {
  getDb(); // force PGlite init
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = getRawClient() as any;

  const tablesRes = await client.query(
    "select table_name from information_schema.tables where table_schema = 'tcthh' order by table_name"
  );
  const tables: string[] = tablesRes.rows.map((r: { table_name: string }) => r.table_name);

  const outDir = path.resolve(process.cwd(), "data/seed");
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  let grandTotal = 0;
  const summary: string[] = [];
  for (const t of tables) {
    const res = await client.query(`select * from tcthh."${t}"`);
    const rows: Record<string, unknown>[] = res.rows;
    if (!rows.length) {
      summary.push(`${t}: 0 rows`);
      continue;
    }
    const cols = res.fields.map((f: { name: string }) => f.name) as string[];
    const colList = cols.map((c) => `"${c}"`).join(",");
    const lines: string[] = [];
    // Batch into multi-row INSERTs of up to 200 rows.
    for (let i = 0; i < rows.length; i += 200) {
      const chunk = rows.slice(i, i + 200);
      const values = chunk
        .map((r) => "(" + cols.map((c) => lit(r[c])).join(",") + ")")
        .join(",\n");
      lines.push(`INSERT INTO tcthh."${t}" (${colList}) VALUES\n${values};`);
    }
    const sql = lines.join("\n");
    fs.writeFileSync(path.join(outDir, `${t}.sql`), sql);
    grandTotal += sql.length;
    summary.push(`${t}: ${rows.length} rows, ${(sql.length / 1024).toFixed(1)} KB`);
  }

  console.log(summary.join("\n"));
  console.log(`\nTOTAL SQL: ${(grandTotal / 1024).toFixed(1)} KB across ${tables.length} files in ${outDir}`);
}

main().then(() => process.exit(0)).catch((e) => {
  console.error(e);
  process.exit(1);
});
