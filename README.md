# The Creator Through Human History

> *"The purpose is not to become known. The purpose is to make the Creator known."*

A **local-first** research and knowledge-distribution platform for a lifelong Islamic
learning project. It keeps **Allah (the Creator)** at the center and gives a single
researcher a disciplined workspace to study foundations, build a source-backed archive,
**govern what may be said publicly**, and convert verified understanding into teaching —
without letting speed or visibility outrun knowledge.

It is **not** a fatwa engine, not a substitute for scholars, and never fabricates Qur'an
text, hadith gradings, citations, dates, or scholar positions.

---

## Status

🟢 **MVP complete — Phases 0–7.** All four layers are built and wired to Postgres:
embedded, persistent PGlite for local use and Supabase-compatible hosted Postgres when a
Postgres `DATABASE_URL` is configured. Production build, lint, 14 data tests, and 7
desktop/mobile E2E checks pass.

See [`docs/FINAL_REVIEW_REPORT.md`](docs/FINAL_REVIEW_REPORT.md) for the full review,
[`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) for the phase plan, and
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the architecture.

## The four layers

- **A — Doctrine & Learning:** Taxonomy, Topics, Qur'an Index, Hadith Index, Glossary,
  104-Week Roadmap, Weekly Reviews.
- **B — Research & Evidence:** Source Library, Source Notes, Research Queue, Claims Register.
- **C — History & Comparative Context:** Timeline, Entities, Religions & Cultures.
- **D — Knowledge Distribution:** Content Ideas, Shorts Pipeline, Long-form Pipeline,
  Publications, Content Templates.

## Tech stack

Next.js (App Router) · TypeScript · Tailwind · shadcn/ui · Postgres / PGlite ·
Drizzle ORM · Zod · TanStack Table · Recharts · SheetJS · Vitest + Playwright · pnpm.
The same Postgres schema runs locally and against Supabase. Rationale in
[`DECISION_LOG.md`](DECISION_LOG.md).

## Repository layout

```
reference/   Untouched original source files (workbooks, manual, build prompt, UI mockup)
data/        imports/ (workbooks the importer reads) · pglite/ (local, gitignored) · backups/
docs/        Architecture, plan, header inventory, future roadmap, final review report
scripts/     import / seed / backup / export CLIs (added in later phases)
src/         Next.js app, components, server (db/schema/repositories/services), lib
tests/       Vitest + Playwright
```

## Setup

```bash
pnpm install
cp .env.example .env
pnpm db:migrate     # create the Postgres/PGlite schema
pnpm db:seed        # import both workbooks
pnpm dev            # http://localhost:3023  (or ./start.sh)
```

### Commands

```bash
pnpm dev                       # run the app locally
pnpm lint                      # lint
pnpm typecheck                 # TypeScript check
pnpm test                      # unit / integration (Vitest)
pnpm test:e2e                  # end-to-end (Playwright)
pnpm db:generate               # generate Drizzle migrations
pnpm db:migrate                # apply migrations
pnpm db:seed                   # seed from the workbooks
pnpm import:workbook           # import the Knowledge Architecture workbook
pnpm import:workbook:dry-run   # validate an import without writing
pnpm backup:json               # full JSON backup
pnpm export:csv                # CSV export per module
```

## Seeding the database (from Phase 2 on)

The importer reads `data/imports/*.xlsx`, detects each sheet by exact name, validates
headers, parses rows, resolves workbook IDs to internal UUIDs, and **upserts** — safe to
re-run. Use `pnpm import:workbook:dry-run` first to see an import report (imported / updated
/ skipped / failed / unknown columns) without touching the database. Unknown columns are
**logged, never silently discarded**.

## Resetting & backing up (from Phase 6 on)

- **Backup:** `pnpm backup:json` writes a timestamped JSON snapshot to `data/backups/`.
  CSV/XLSX exports are also available. Destructive actions always confirm first.
- **Reset local PGlite:** delete `data/pglite/` and re-run
  `pnpm db:migrate && pnpm db:seed`.
- The original workbooks in `reference/` are never modified.

## Limitations (MVP)

Single-user, local, no authentication, no deployment. No AI drafting, no external Qur'an/
hadith fetching, no public site. Deferred features are in
[`docs/FUTURE_ROADMAP.md`](docs/FUTURE_ROADMAP.md).

## Governance (non-negotiable)

The platform actively encourages disciplined speech: it separates what revelation
establishes from what a source states, from interpretation, from open questions, from
speculation. Sensitive claims carry confidence, sensitivity, citations, scholar-review
status, allowed public wording, and "do not say" wording. Comparative religion stays
subordinate to Tawhid. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) §2.
