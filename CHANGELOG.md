# Changelog

All notable changes to this project. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/). Dates are ISO-8601.

## [Unreleased]

### Studio — workbook importer retargeted to `videos` — 2026-06-12
- The workbook importer no longer writes the retired `content_ideas`/`shorts`/`longform`
  tables. The Content Ideas / Shorts / Long-Form sheets are merged and transformed into
  `videos` (a dedicated `importVideoSheets` step; V3 seeds one video per title), sharing the
  migration's field/stage mapping via `src/server/import/video-merge.ts`. Idempotent —
  reconciled by source external id in `videos.migratedFrom`, so re-imports update the migrated
  rows instead of duplicating them (live dry-run: 0 imported / all updated vs. the 734 videos).
  Closes the DL-009 gap (now DL-010).

### Studio — video-production cockpit — 2026-06-12
- **Unified `videos` table** (+ `video_references` join) replacing Content Ideas, Shorts, and
  Long-Form. Idempotent, backup-first migration merged **734 videos** (729 shorts + their
  ideas, 4 standalone ideas, 1 long-form); counts reconciled, provenance kept in `migratedFrom`.
- **Studio** surface: **Today** (recordings due, readiness checklist, mark-recorded),
  **Calendar** (month/week, record + publish layers, drag-to-reschedule, quick-add, unscheduled
  rail), **Pipeline** (kanban by Video Stage, partial-update moves), and a **video card**
  (inline-edit header, markdown Script + teleprompter, Research tab with a scoped reference
  picker + external-link flow, claims guardrails strip).
- **AI script drafting** (phase 1): drafts only from attached references, marks uncertainty
  with `[VERIFY]`, honours each claim's "do not say", never auto-publishes; explicit insert.
- **Search**: Postgres full-text (generated `search_vector` + GIN) for videos/notes/claims
  with a word-match fallback; `videos` added to global search, old modules removed.
- New lookups `Video Format` / `Video Stage`; dashboard content charts + "Recording today"
  tile now read from `videos`; Playwright daily-loop E2E (create → card → advance → schedule
  → delete) and auth-gate credentials wired into the test runner. New SQL under `migrations/`.

### Reliability, Postgres & E2E — 2026-06-07
- Migrated the data layer to a dedicated Postgres `tcthh` schema, with Supabase-compatible
  postgres-js for hosted use and persistent PGlite locally.
- Added working ESLint configuration and desktop/mobile Playwright smoke coverage.
- Upgraded Next.js from 15.1.3 to the security-patched 15.1.11 release.
- Fixed mobile command-palette labeling, dialog accessibility warnings, and CLI database
  connections that prevented seed/import/backup/export commands from exiting.

### Phase 7 — Polish, Wiring & Docs — 2026-06-07
- Mobile navigation drawer (the sidebar was desktop-only) for tablet/phone usability.
- Production build verified across all routes; full nav sweep (24 routes) green.
- Fixed `start.sh` arg bug; verified it launches the app at :3023.
- Forge Portal wired in the working tree (launcher `tcthh` entry + Ilm-forge card)
  — left uncommitted as the portal repo has unrelated in-progress work.
- Final docs: `docs/FINAL_REVIEW_REPORT.md`; README status → MVP complete.

### Phase 6 — Reviews, Roadmap & Backup — 2026-06-07
- 104-Week Roadmap: progress header, 104-cell grid + table views, mark-complete
  with optimistic updates, V3-enriched fields.
- Weekly Reviews (structured form with character/application checks), Decision Log
  (compass/taqwa check), Glossary (Arabic-safe), and a hierarchical Taxonomy tree.
- Backup completed: JSON + CSV-zip + XLSX exports, and a guarded restore-from-JSON
  flow (replace-all confirmation). Settings page with governing principles.

### Phase 5 — Distribution Layer — 2026-06-07
- Content Ideas, Shorts Pipeline (Table + Board), Long-Form Pipeline (Table +
  Board), Publications, and Content Templates.
- Content detail pages carry a **production-readiness checklist** and claims
  guardrails: blocked-claim and unreviewed-sensitive-claim warnings, plus a
  "seed exceeds Light during foundational phase" caution — so nothing reads as
  ready just because a row exists (build prompt §17).
- Kanban boards move cards across stages with optimistic updates.

### Phase 4 — History Layer — 2026-06-07
- Timeline: bespoke vertical chronology with a clear visual split between "what
  revelation establishes" (teal) and "historical context" (muted); category +
  revelation-basis filters; honest-approximation notice; detail pages.
- Entities (prophets, scholars, figures, civilizations, locations, texts,
  concepts) with related-topic links.
- Religions & Cultures with a prominent "comparative study is subordinate to
  Islamic foundations" notice and research-first fields.

### Phase 3 — Learning & Research Core — 2026-06-07
- Config-driven CRUD system: a declarative module registry drives generic list
  tables (TanStack, faceted filters, global search), detail pages (relation
  resolution), and create/edit forms (validation, unsaved-changes guard, toasts).
- Dashboard wired to the database: current focus, roadmap progress, live counts,
  and three calm charts computed from real data.
- Topic Explorer + bespoke tabbed Topic detail (Overview / Qur'an / Hadith /
  Sources / Notes / Timeline / Claims / Research / Content / Entities) with a
  blocked-claims guardrail banner.
- Source Library, Source Notes (Arabic-safe), Qur'an Index, Hadith Index — all
  with no-fabrication guidance in field help text.
- Research Queue with Table + Kanban (drag-to-move, optimistic updates).
- Claims Register + bespoke claim detail: allowed-wording vs "Do NOT say" boxes,
  blocked / review / approved banners, supporting-source links.
- Global Search across 15 modules + ⌘K command palette wired through.
- 14 tests pass (importer + data integrity + CRUD round-trip).

### Phase 2 — Database & Importer — 2026-06-07
- Drizzle schema for all 22 modules + `import_history`; libsql client with dialect
  isolation; generated + applied migrations (`pnpm db:generate` / `db:migrate`).
- Repository layer — the sole DB access path (UI never imports Drizzle directly).
- Workbook importer: exact sheet detection, header validation, Zod-free typed row
  parsing, two-pass relation resolution (externalId → UUID, multi-valued as JSON),
  upsert-by-externalId, dry-run mode, unknown-column logging, structured ImportReport.
- Version 3 importer (DL-004): enriches the 104-week roadmap and seeds 728 Content
  Ideas + 728 Shorts at the "Idea" stage with empty evidence fields.
- CLIs: `import:workbook`, `import:workbook:dry-run`, `db:seed`, `backup:json`,
  `export:csv`. Supplemental Scholar-Review-Status lookups seeded.
- Import & Backup admin page: import panel (dry-run/apply), import history table,
  JSON backup + CSV-zip export routes.
- Verified: seed loads 303 KA rows + 1456 V3 rows; re-import is upsert-safe (0 new,
  all updates); 9 importer/integrity tests pass (`pnpm test`).

### Phase 1 — Scaffold & Design System — 2026-06-07
- Next.js 15 (App Router) + TypeScript + Tailwind + Radix primitives scaffolded.
- Design system: navy/ivory/teal/gold palette with light + dark tokens; Inter +
  Noto Naskh Arabic fonts (Arabic renders RTL and stays selectable).
- App shell: collapsible grouped sidebar, top bar with breadcrumbs + global search
  trigger, ⌘K command palette, theme toggle.
- UI primitives: Button, Badge (+ tone-mapped ValueBadge), Card, Input, Textarea,
  Label, Select, Tabs, Tooltip, Dialog, Table, DataTable (TanStack), EmptyState,
  Skeleton, PageHeader, Field, NoticeBox, CountStat.
- Central lookup vocabulary + badge-tone mapping (`src/lib/lookups.ts`).
- Polished mock dashboard on static fixture data (current focus, roadmap progress,
  stat tiles, three calm charts, claims risk, recent activity, content pipeline).
- Verified locally: builds, runs on :3023, renders at HTTP 200, screenshot matches
  the design mockup. Driver switched to libsql (DL-002 note); SQLite driver TBD in P2.

### Phase 0 — Audit & Plan — 2026-06-07
- Audited the build prompt, Operating Manual, and both source workbooks.
- Verified all 23 workbook sheets and their headers against the spec data model
  (`docs/WORKBOOK_HEADERS.md`).
- Preserved the 5 original source files in `reference/`; placed working copies of the two
  workbooks in `data/imports/`.
- Established repository scaffold (`docs/  reference/  data/  scripts/  src/  tests/`).
- Wrote `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/FUTURE_ROADMAP.md`.
- Recorded foundational engineering decisions in `DECISION_LOG.md` (DL-001…DL-005).
- Initialized git.
