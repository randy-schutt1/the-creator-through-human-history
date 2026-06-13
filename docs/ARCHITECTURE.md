# Architecture — The Creator Through Human History

> A local-first research and knowledge-distribution platform for a lifelong Islamic
> learning project. Allah (the Creator) is the center; religions, civilizations, eras,
> and content outputs are supporting layers, never the subject.

This document is the durable architectural reference. It is written in Phase 0 (before
application code) and updated as decisions are made. Material decisions are also recorded
in [`../DECISION_LOG.md`](../DECISION_LOG.md).

---

## 1. Product thesis (one sentence)

Help people recognize Allah through revelation, the signs in creation, and the prophetic
message — by giving a single researcher a disciplined workspace that **separates established
revelation from interpretation, context, and speculation**, governs what may be said
publicly, and converts verified understanding into teaching.

## 2. Governing constraints (non-negotiable)

These come from the build prompt §3 and the Operating Manual. They shape the schema and UI,
not just policy:

1. **Evidence levels are first-class.** Every claim-bearing record can carry: confidence,
   sensitivity, citation locators, source links, scholar-review status, allowed public
   wording, and "do not say" wording. These are columns, not afterthoughts.
2. **Never fabricate.** The system must never auto-fill Qur'an text, hadith gradings,
   citations, dates, URLs, or scholar positions from the model or the internet. Empty is
   honest; invented is forbidden. Importers log unknown data rather than guessing.
3. **History is seeded lightly.** Historical-seed level is a controlled value
   (None/Light/Moderate/Deep). Content guardrails warn when seed exceeds "Light" during the
   foundational phase.
4. **Comparative religion is subordinate.** It is reachable but visually and structurally
   downstream of Tawhid and foundational learning.
5. **Preservation over cleverness.** No destructive action without confirmation + backup.
   Original source files are never modified.

## 3. The four durable layers

| Layer | Purpose | Modules |
|---|---|---|
| **A — Doctrine & Learning** | Organize foundational Islamic learning; keep Tawhid central. | Taxonomy, Topics, Qur'an Index, Hadith Index, Glossary, Roadmap, Weekly Reviews |
| **B — Research & Evidence** | Source-backed archive; govern claims. | Source Library, Source Notes, Research Queue, Claims Register |
| **C — History & Comparative Context** | Lightly connect foundations to history; avoid speculation inflation. | Timeline, Entities, Religions & Cultures |
| **D — Knowledge Distribution** | Convert learning into teaching, idea → posted. | **Studio** (unified `videos`: Today · Calendar · Pipeline · table + the video card), Publications, Content Templates |

Cross-cutting: Dashboard, Global Search + Command Palette, Decision Log, Import/Backup, Settings.

### 3.1 Studio (the video-production cockpit)

Layer D was unified into one **`videos`** table (with a **`video_references`** join) and
a Studio surface, replacing the former Content Ideas / Shorts / Long-Form modules
(migrated; the old tables remain read-only for the importer + backup — see DL-009):

- `/studio` **Today** — videos due to record today + overdue, each with a readiness
  checklist and a one-click "Mark recorded".
- `/studio/calendar` — month/week grid plotting **record date** and **publish date** as
  toggleable layers; drag to reschedule; quick-add; an unscheduled rail.
- `/studio/pipeline` — kanban by **Video Stage** (partial-update moves), filterable.
- `/studio/videos/[id]` — the **video card**: Script (markdown + teleprompter), Research
  (scoped reference picker over sources/notes/Qur'an/hadith/claims), guardrails strip,
  and an AI draft tab that drafts **only** from attached references (`[VERIFY]`-marked,
  never auto-published). Search uses Postgres FTS for the heavy text (videos/notes/claims).

## 4. Technical stack

Resolved per build prompt §5, with project-specific choices logged in DECISION_LOG.

| Concern | Choice | Rationale |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Spec default; SSR/RSC; one process to run locally. |
| Styling | **Tailwind CSS** | Spec default. |
| Components | **shadcn/ui** (Radix + Tailwind) | Accessible primitives; calm/custom-themeable. |
| Database | **Postgres** via Supabase; **PGlite** locally/tests | One dialect across hosted, local, and test environments. (DL-008) |
| ORM | **Drizzle ORM** | Type-safe, SQL-first migrations with a dedicated `tcthh` schema. |
| Validation | **Zod** | Shared schema validation for forms + importer. |
| Tables | **TanStack Table** | Headless, supports the operational table views. |
| Charts | **Recharts** | A few calm dashboard charts only. |
| Workbook I/O | **SheetJS (`xlsx`)** + `exceljs` for styled export | Read seed workbooks; write XLSX backups. |
| Icons | **Lucide** | Restrained, consistent. |
| Arabic typography | **Noto Naskh Arabic** (SIL OFL) + **Inter** (Latin) | Licensed for bundling; excellent Arabic Unicode; text stays copyable. (DL-003) |
| Testing | **Vitest** (unit/integration) + **Playwright** (e2e) | Spec default. |
| Package manager | **pnpm** | Spec preferred; present locally. |

### 4.1 Database abstraction

- All DB access goes through a **repository layer** (`src/server/repositories/*`). The app
  never imports the Drizzle client directly from UI/route code.
- Drizzle's Postgres dialect is isolated behind `src/server/db/index.ts`. A Postgres
  `DATABASE_URL` selects postgres-js; local development otherwise uses persistent PGlite.
- Tests use a fresh in-memory PGlite database while exercising the same Postgres schema.
- Tables live under the dedicated `tcthh` schema. Dates remain ISO-8601 text and UUIDs are
  app-generated (`crypto.randomUUID()`).

## 5. Identity model

- **Internal id**: app-generated UUID (`id`), stable forever, the primary key everywhere.
- **External id**: the workbook's human ID (`externalId`, e.g. `TOP-001`, `CLAIM-002`).
  Preserved exactly, used as the **upsert key** on re-import, surfaced in the UI for
  continuity with the spreadsheet the user already knows.
- Relationships in the workbook are expressed by external IDs (e.g. a note's `Topic ID` =
  `TOP-001`). The importer resolves these to internal UUID foreign keys, and **logs**
  (never invents) any unresolved reference.

## 6. Importer architecture

A deterministic, re-runnable pipeline (build prompt §9) — this is exactly the kind of
repeatable work that must be code, not model improvisation.

```
xlsx file ──▶ sheet detector (exact name match)
          ──▶ per-sheet header validator (against expected header map)
          ──▶ row → Zod parse → normalized record
          ──▶ relation resolver (externalId → uuid, log misses)
          ──▶ upsert by externalId (dry-run aware)
          ──▶ ImportReport { imported, updated, skipped, failedValidation, unknownColumns }
          ──▶ persisted to import_history
```

Properties: exact sheet detection, header validation, upsert (no duplicate imports),
**dry-run mode**, unknown-column logging (never silent discard), preserved workbook IDs,
import timestamp + source recorded. Two source workbooks are supported:

- **Knowledge Architecture** workbook → 22 module tables (the authoritative seed). Since
  DL-009 the Content Ideas / Shorts / Long-Form sheets are merged + transformed into the
  unified **`videos`** table by a dedicated step (`importVideoSheets`, shared mapping in
  `video-merge.ts`), reconciled by source external id in `videos.migratedFrom` so re-imports
  update the migrated rows rather than duplicating them. The legacy tables are no longer written.
- **Version 3 Master Architecture** workbook → enriches the 104-week roadmap and seeds one
  `videos` row per title from its 7-titles-per-week plan (formerly Content Ideas + Shorts). (DL-004, DL-009)

See [`WORKBOOK_HEADERS.md`](WORKBOOK_HEADERS.md) for the verified sheet→header inventory the
validator is built against.

## 7. Directory layout

```
the-creator-through-human-history/   (this folder — built in place)
├── reference/        # untouched original source files (workbooks, manual, build prompt, mockup)
├── data/
│   ├── imports/      # working copies of the source workbooks the importer reads
│   ├── pglite/       # local embedded Postgres data (gitignored)
│   └── backups/      # generated exports (gitignored)
├── docs/             # ARCHITECTURE, IMPLEMENTATION_PLAN, FUTURE_ROADMAP, FINAL_REVIEW_REPORT, headers
├── scripts/          # import / seed / backup / export CLIs
├── src/
│   ├── app/          # Next.js App Router (routes, layouts)
│   ├── components/   # UI primitives + composed views
│   ├── server/
│   │   ├── db/       # drizzle client + dialect isolation
│   │   ├── schema/   # drizzle table definitions
│   │   ├── repositories/  # the only DB access layer
│   │   └── services/ # importer, backup, search
│   └── lib/          # shared utils, lookups, zod schemas
└── tests/            # vitest + playwright
```

## 8. What is explicitly out of scope for the MVP

Per build prompt §22: multi-user, auth, hosted deploy, semantic/full-text search service,
any AI-assisted drafting/citation/synthesis, public website, mobile app, PDF/OCR,
Qur'an/hadith APIs, i18n. These live in [`FUTURE_ROADMAP.md`](FUTURE_ROADMAP.md) and are not
built unless explicitly requested. **No deployment occurs in this build.**

## 9. Phasing

Execution follows the build prompt's phase plan; see
[`IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md). Mandatory stop-for-review checkpoints
after Phase 1 (visual direction), Phase 3, Phase 4, and Phase 5.
