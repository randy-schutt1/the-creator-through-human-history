# Decision Log

Durable engineering decisions for this build. (Distinct from the in-app **Decision Log**
module, which records the user's project/research decisions.) Append-only; newest at top.

---

### DL-010 — Workbook importer retargeted to `videos` (closes the DL-009 gap)
**Date:** 2026-06-12 · **Status:** Accepted
DL-009 left the workbook importer writing to the retired `content_ideas`/`shorts`/`longform`
tables. Retargeted it: the Content Ideas / Shorts / Long-Form sheets are now merged and
transformed into `videos` by a dedicated `importVideoSheets` step (generic engine untouched
for the other 19 sheets), and the V3 importer seeds one `videos` row per title instead of an
idea + short. The field/stage/format mapping is shared with the one-time migration via a new
`src/server/import/video-merge.ts` (the migration script now imports the same builders), so
both writers produce identical rows. **Idempotency:** reconciled by the source external id
embedded in `videos.migratedFrom` as a `(EXT)` token — works against rows written by either
the migration (`short=<uuid>(V3-W001-S1)`) or the importer (`short=(V3-W001-S1)`), so a
re-import updates the migrated row rather than duplicating it. The legacy tables are no longer
written at all. Verified by a live dry-run: every video source row reconciles to **0 imported
/ all updated** against the existing 734 videos; in-memory tests cover the merge, idempotency,
and migration-format reconciliation.

### DL-009 — Studio: merge Content Ideas / Shorts / Long-Form into one `videos` table
**Date:** 2026-06-12 · **Status:** Accepted
The content side was three fragmented modules. Merged them into a single **`videos`** table
(+ a **`video_references`** join) behind a **Studio** cockpit (Today / Calendar / Pipeline /
card), per the approved Studio Uplift spec. Rationale: the daily loop is one object — open
today's recording, see script + research on one card, mark recorded — which three tables made
awkward. **Migration** (`scripts/migrate-videos.ts`, idempotent, backup-first): 729 shorts
merged with their linked idea, 4 unreferenced ideas, 1 long-form → **734 videos**, provenance
in `videos.migratedFrom`, counts reconciled. The old `content_ideas`/`shorts`/`longform`
tables are **kept in the DB, read-only** (dropped from nav/MODULES/search/routes) so the
workbook importer and backups keep working — retargeting the importer to `videos` is a
**known deferred gap** (noted, not silently broken). New lookups: `Video Format`, `Video Stage`.
Schema is applied via committed, idempotent SQL under `migrations/` AND the Supabase MCP.
FTS (generated `search_vector` + GIN) added for the heavy text modules with a word-match
fallback for the in-memory test backend. Phase-1 AI drafts **only** from attached references,
labelled "verify before use", never auto-published.

### DL-008 — Postgres (Supabase) for deployment; PGlite locally
**Date:** 2026-06-07 · **Status:** Accepted
To deploy on Vercel (serverless, ephemeral read-only FS), the local-file SQLite store had
to move to a hosted database. Chose the user's **Supabase** "Personal Projects" Postgres,
isolated under a dedicated **`tcthh` schema** (never `public`). The DB layer was migrated
from SQLite (libsql) to Postgres: Drizzle `pg-core` + `pgSchema('tcthh')`, `postgres-js`
client. Local dev and the test suite use **PGlite** (embedded Postgres — on-disk locally,
in-memory for tests) so development stays offline and fast on the *same dialect*. Only the
`src/server/db` + `schema` modules changed; repositories, importer, and UI were untouched —
exactly what the repository-layer abstraction (DL-001) was for.

### DL-007 — Deploy to Vercel (overrides the build prompt's "do not deploy")
**Date:** 2026-06-07 · **Status:** Accepted
The build prompt said "do not deploy … unless explicitly instructed later." The user gave
that explicit instruction. Deploying on Vercel, fronting the Supabase Postgres (DL-008).
GitHub repo remains private.

### DL-006 — SQLite driver: @libsql/client instead of better-sqlite3
**Date:** 2026-06-07 · **Status:** Accepted
The architecture originally named `better-sqlite3`. Switched to Drizzle's **libsql**
dialect (`@libsql/client`, local `file:` URL) to avoid node-gyp native-build fragility on
Node 25 — it ships broad prebuilds and installed cleanly. Same on-disk SQLite semantics,
same repository abstraction, and libsql's `file:`→remote story keeps the future hosted/
Postgres path equally open. No app-code impact (DB access stays behind the repository layer).

### DL-005 — Build in place; full workspace wiring incl. GitHub remote
**Date:** 2026-06-07 · **Status:** Accepted
The app is built in the existing `apps/The-Creator-Through-Human-History/` folder (source
files moved into `reference/`). Per the workspace `apps/CLAUDE.md` mandatory contract, the
project gets a GitHub remote (`github.com/abdarrazzaq981/the-creator-through-human-history`),
a Forge Portal launcher entry + card, and a root `start.sh`. **This is wiring, not
deployment** — the build prompt's "do not deploy / do not publish" rule is still honored: no
hosting, no live site, no public release. *Confirmed by user.*

### DL-004 — Seed the "Version 3 Master Architecture" workbook
**Date:** 2026-06-07 · **Status:** Accepted
In addition to the Knowledge Architecture workbook, the V3 Master Plan (104 weeks × 7
pre-written short-form titles + long-form/book-chapter/course-module mapping) is imported to
enrich the roadmap and pre-populate Content Ideas / Shorts at the "Idea" stage. The titles
are research concepts, not verified content — they enter with **empty evidence fields** and
inherit no confidence/scholar status. *Confirmed by user.*

### DL-003 — Arabic typography: Noto Naskh Arabic + Inter
**Date:** 2026-06-07 · **Status:** Accepted
Noto Naskh Arabic (SIL Open Font License) is bundled for Arabic — licensed for
redistribution, excellent Unicode coverage, renders as real selectable/copyable text (not
images). Inter for Latin UI. Satisfies build prompt §7.3 ("no unlicensed fonts", "Arabic
must render correctly and remain copyable").

### DL-002 — ORM: Drizzle over Prisma
**Date:** 2026-06-07 · **Status:** Accepted
The build prompt allows either. Drizzle chosen for the strongest SQLite↔PostgreSQL parity
(the required future migration path), lighter runtime, SQL-first migrations, and full
TypeScript inference without a separate generate step at runtime. App-generated UUIDs and
ISO-8601 text timestamps keep data portable across dialects.

### DL-001 — Local-first SQLite, Next.js App Router, single process
**Date:** 2026-06-07 · **Status:** Accepted
Per build prompt §5. SQLite via `better-sqlite3`, one Next.js process, no server infra, no
auth for the single-user MVP. DB access isolated behind a repository layer so Postgres is a
later swap, not a rewrite.
