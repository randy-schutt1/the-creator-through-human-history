/** Minimal .env loader for CLI scripts (no dotenv dependency). */
import fs from "node:fs";
import path from "node:path";

// Precedence: .env first, then .env.local overrides (Vercel pulls to .env.local).
for (const name of [".env", ".env.local"]) {
  const envPath = path.resolve(process.cwd(), name);
  if (!fs.existsSync(envPath)) continue;
  const text = fs.readFileSync(envPath, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    // .env.local overrides .env, but never clobber a real process env value.
    if (name === ".env.local" || !(key in process.env)) process.env[key] = val;
  }
}
