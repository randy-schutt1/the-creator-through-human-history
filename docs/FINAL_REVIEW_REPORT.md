# Final Review Report — The Creator Through Human History

**Date:** 2026-06-07 · **Build:** Local-first MVP, Phases 0–7 complete · **Status:** Not deployed (by design)

---

## 1. What was built

A polished, local-first research and knowledge-distribution platform that keeps **the
Creator at the center** and helps a single owner-researcher study Islamic foundations,
build a source-backed archive, govern what may be said publicly, and convert verified
understanding into teaching.

### The four layers (all implemented)

- **A — Doctrine & Learning:** Topics (explorer + tabbed detail), Qur'an Index, Hadith
  Index, Glossary, 104-Week Roadmap, Weekly Reviews.
- **B — Research & Evidence:** Source Library, Source Notes (Arabic-safe), Research Queue
  (table + kanban), Claims Register (allowed-wording vs do-not-say, blocked/review/approved).
- **C — History & Comparative Context:** Timeline (revelation-vs-context separation),
  Entities, Religions & Cultures (subordinate-framing notice).
- **D — Knowledge Distribution:** Content Ideas, Shorts Pipeline (table + board),
  Long-Form Pipeline, Publications, Content Templates — with a production-readiness
  checklist and claims guardrails.

### Cross-cutting

- Calm "research command center" UI: navy/ivory/teal/gold palette, light + dark mode,
  Noto Naskh Arabic (RTL, selectable) + Inter, collapsible sidebar, mobile nav drawer,
  breadcrumbs, ⌘K command palette, global search across 15 modules.
- Config-driven CRUD (one declarative registry drives list tables, detail pages, and forms).
- Deterministic workbook importer (sheet detection, header validation, two-pass relation
  resolution, upsert, dry-run, unknown-column logging, import report + history).
- Backup: JSON + CSV-zip + XLSX exports; guarded restore-from-JSON.
- Governance baked into the schema: every claim carries confidence, sensitivity, citation
  locators, scholar-review status, allowed wording, and "do not say" wording.

## 2. What remains / intentionally deferred

Deferred per build prompt §22 (documented in [`FUTURE_ROADMAP.md`](FUTURE_ROADMAP.md), not
built): multi-user/auth, full-text/semantic search,
any AI-assisted drafting/citation/synthesis, public site, mobile app, PDF/OCR,
Qur'an/hadith APIs, i18n.

**One workspace-contract item left to the user:** the Forge Portal entries were added to
the working tree of `forge/portfolio/forge-portal` (launcher `PROJECTS['tcthh']` + an "Ilm
& Mastery Forge" card) but **not committed**, because that repo currently has unrelated
in-progress work on branch `codex/forge-resource-os`. The card launches the app locally via
`start.sh`; the user should commit the portal edits when that branch settles.

## 3. Known limitations

- Single-user, local, no authentication; not deployed.
- Topic↔roadmap-week name linking from the Version 3 import is best-effort (≈6/104 weeks
  matched the 20 seed topics by name); unmatched are logged, not invented.
- Kanban boards render all cards (the Shorts board holds 728 seeded "Idea" cards); the
  table view with filters is the default and primary view at that scale.
- Qur'an/hadith text and gradings are intentionally never auto-filled.

## 4. How to run the app

```bash
pnpm install
cp .env.example .env
pnpm db:migrate      # create the Postgres/PGlite schema
pnpm db:seed         # import both workbooks
pnpm dev             # http://localhost:3023
# or: ./start.sh
```

## 5. How to import data

```bash
pnpm import:workbook:dry-run   # preview the report, no writes
pnpm import:workbook           # apply (upsert-safe; re-runnable)
```
Or use the **Import & Backup** page (`/admin`) — dry-run or apply, with a per-sheet report
and import history. Imports upsert by workbook ID; re-running never duplicates.

## 6. How to back up data

```bash
pnpm backup:json     # full JSON snapshot to data/backups/
pnpm export:csv      # one CSV per module
```
Or from `/admin`: JSON / CSV-zip / XLSX downloads, and restore-from-JSON (replace-all,
confirmation-gated). Reset locally by deleting `data/pglite/` and re-running migrate + seed.
The original workbooks in `reference/` are never modified.

## 7. Verification performed

- `pnpm typecheck` — clean.
- `pnpm build` — production build succeeds for all routes.
- `pnpm lint` and `pnpm typecheck` — clean.
- `pnpm test` — 14 tests pass (importer sheet detection / header validation / upsert /
  dedup / dry-run / unknown-column logging; data integrity; CRUD round-trip).
- `pnpm test:e2e` — 7 desktop/mobile checks pass; one desktop-only mobile-nav case skips.
- Seed verified: 303 Knowledge-Architecture rows + 1456 Version-3 rows; re-import is
  upsert-safe (0 new, all updates, identical counts).
- All 24 navigation routes return HTTP 200 with expected content.
- `./start.sh` launches the app and serves the dashboard at :3023.
- Visual review (screenshots): dashboard (light + structure), topics explorer, timeline
  revelation/context split, roadmap grid, mobile nav drawer.

## 8. Acceptance criteria (build prompt §21)

All 18 met for the local MVP: runs locally with documented commands; workbook imports
safely; seed data visible; dashboard polished and useful; topics browse/filter/create/edit/
link; sources + notes managed; Qur'an/hadith tracked without fabrication; claims governed
with confidence/sensitivity/citation/wording/review; timeline separates revelation from
context; comparative religion visually subordinate; content flows idea → shorts/long-form;
roadmap + weekly reviews usable; data backs up; no original file modified; no deployment;
README/CHANGELOG/DECISION_LOG current; tests pass; this report delivered.

## 9. Commit history (summary)

```
chore: initialize local-first knowledge platform (phase 0)
chore: add start.sh launcher and reserve port 3023
feat: scaffold app shell and design system with mock dashboard (phase 1)
feat: database schema, repositories, and workbook importer (phase 2)
feat: learning & research core — dashboard, topics, sources, claims (phase 3)
feat: history layer — timeline, entities, religions & cultures (phase 4)
feat: distribution layer — content studio & pipelines (phase 5)
feat: reviews, roadmap, governance & backup (phase 6)
feat: polish, mobile nav, forge portal wiring & final docs (phase 7)
```

Repository: `github.com/abdarrazzaq981/the-creator-through-human-history` (private).
