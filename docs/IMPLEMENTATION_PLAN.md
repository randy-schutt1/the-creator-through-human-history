# Implementation Plan

Execution order follows the build prompt §18. Each phase ends with tests (where applicable)
and a git commit. **Mandatory stop-for-review** checkpoints are marked 🛑.

## Phase 0 — Audit & Plan  ✅ (this phase)

- [x] Inspect workbook + manual + build prompt + mockup.
- [x] Verify all 23 sheets and headers (`docs/WORKBOOK_HEADERS.md`).
- [x] Confirm the 4 layers / 22 modules.
- [x] Preserve source files in `reference/`, working copies in `data/imports/`.
- [x] Write `docs/ARCHITECTURE.md`, this plan, `FUTURE_ROADMAP.md`.
- [x] Init git; governance docs (`README`, `CHANGELOG`, `DECISION_LOG`, `.env.example`).
- [x] Create GitHub remote + push (`abdarrazzaq981/the-creator-through-human-history`, private).
- [x] Add root `start.sh` (Phase-0 guard until the app is scaffolded); reserve port **3023**.
- [x] Commit `chore: initialize local-first knowledge platform (phase 0)`.
- [ ] **Deferred to Phase 1 checkpoint:** wire Forge Portal `launcher.js` PROJECTS entry +
      `forges.js` card. The portal repo is currently mid-work on branch `codex/forge-resource-os`
      with uncommitted edits to those exact files; and the card can only be *verified to launch*
      once Phase 1 produces a runnable app. Wiring lands when both are clean.

## Phase 1 — Scaffold & Design System  🛑 STOP FOR VISUAL REVIEW

Build the calm research-command-center shell on **static data** (no DB yet):

- Next.js + Tailwind + shadcn/ui install; theme tokens (navy/charcoal, ivory/stone, muted
  teal accent, gold emphasis; green/amber/red state colors); light + dark mode.
- Noto Naskh Arabic + Inter wired; verify Arabic renders + copies correctly.
- App shell: collapsible left sidebar (Overview / Learn / Research / History / Publish /
  Governance), top bar, breadcrumbs.
- Command-palette shell (⌘K), global search box (non-functional placeholder).
- Reusable primitives: badges (confidence / sensitivity / scholar-review / research-status /
  content-status / seed-level), table primitive, form primitives, empty states, loading states.
- A **visually polished mock dashboard** matching the mockup (`reference/TCTHH platform.png`).
- Deliver: run instructions, screenshots, file list, commit hash. **Stop for review.**

## Phase 2 — Database & Importer

- Drizzle schema for all 22 tables + `import_history` (data model per build prompt §10).
- Migrations; `db:generate`, `db:migrate`.
- Repository layer (the only DB access path).
- Workbook importer service: sheet detection, header validation, Zod row parse, relation
  resolution, upsert-by-externalId, dry-run, unknown-column logging, ImportReport.
- V3 importer: enrich roadmap + seed Content Ideas/Shorts from `Version 3 Master Plan`.
- CLIs: `import:workbook`, `import:workbook:dry-run`, `db:seed`.
- Import the real workbook; verify counts vs `WORKBOOK_HEADERS.md`; spot-check key records.
- Import-history page. Tests (importer + integrity). Commit.

## Phase 3 — Learning & Research Core  🛑 STOP FOR REVIEW

- Dashboard wired to DB (current focus, roadmap progress, research/claims/content summaries,
  recently-updated, quick-add, calm charts).
- Topic Explorer (table/card toggle, filters, saved views) + Topic detail (tabbed).
- Source Library + Source detail; Source Notes (markdown, Arabic-safe, citation-prominent).
- Qur'an Index, Hadith Index (no fabricated data; review badges).
- Research Queue (table + kanban). Claims Register (color-coded risk, do-not-say box,
  blocked/review/approved states, change history).
- Search, filters, forms, validation, relation links. Tests. Commit.

## Phase 4 — History Layer  🛑 STOP FOR REVIEW

- Timeline (restrained; revelation-established vs historical-context clearly separated;
  honest approximations; seed-level + confidence filters; detail drawer).
- Entities (prophets/scholars/figures/civilizations/locations/texts/concepts).
- Religions & Cultures (subordinate framing note; research-first fields). Tests. Commit.

## Phase 5 — Distribution Layer  🛑 STOP FOR REVIEW

- Content Ideas; Shorts pipeline (kanban/table/calendar); Long-form pipeline (kanban/table/
  calendar; link to shorts); Publications; Content Templates.
- Readiness checklist + claims-warning guardrails (warn on blocked/unreviewed sensitive
  claims; warn when seed > Light in foundational phase). Tests. Commit.

## Phase 6 — Reviews, Roadmap & Backup

- 104-week Roadmap (timeline/table/calendar, progress, mark-complete, link to weekly review).
- Weekly Reviews form (workbook fields, reverse-chron list).
- Decision Log, Taxonomy tree, Glossary.
- Export: JSON backup, CSV per module, XLSX backup; restore-from-JSON (confirmations).
  CLIs `backup:json`, `export:csv`. Tests. Commit.

## Phase 7 — Polish & Documentation

- Responsive/accessibility/error/empty/loading/search/import/backup QA.
- Finalize README, CHANGELOG, DECISION_LOG, `docs/FINAL_REVIEW_REPORT.md`. No deploy.

## Test targets (build prompt §20)

Importer (sheet detection, header validation, upsert, dedup, dry-run, error report,
unknown-column log); data integrity (topic↔source, claim↔source, content-claim readiness
warning, roadmap↔weekly-review linkage, required-field validation); UI (search, filters,
kanban transitions, timeline filtering, import report, backup export); accessibility
(keyboard nav, focus, labels, contrast, Arabic rendering, responsive).

## Acceptance criteria

Tracked against build prompt §21 — the 18-point checklist closed out in
`docs/FINAL_REVIEW_REPORT.md` at the end of Phase 7.
