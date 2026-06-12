# Studio Uplift — Execution Spec

**Status:** Approved for implementation (decisions made with the user 2026-06-11).
**Executor:** This spec is written for a developer agent to implement. All architectural decisions are already made — do not re-litigate them. If something is genuinely ambiguous, ask; otherwise follow this document.

---

## 1. Goal

Transform the content side of the app from three fragmented modules (Content Ideas, Shorts, Long-Form) into a **video-production cockpit** called **Studio**. The user's daily loop must become:

> Open app → see today's recordings → open a video card → script + research + references are all there → record → mark Recorded → done.

And the weekly planning loop:

> Open calendar → drag topics around → click any day to add a topic → click any video to open its full card in a slide-over.

## 2. Approved decisions (do not change)

1. **Merge** `content_ideas` + `shorts` + `longform` into one `videos` table, with data migration. The old modules/routes are retired.
2. Calendar plots **both record date and publish date** (color-coded, toggleable layers).
3. Phase-1 AI feature: **script drafting from attached research only** (assistive draft, never auto-published, sources only from the user's stored notes/references). Title/hook suggestions and source summarization are deferred.
4. The kanban survives as a **Pipeline tab inside Studio**, sharing the same card.
5. Build on the existing stack and patterns: Next.js App Router, supabase-js backend through `src/server/repositories`, `tcthh` Postgres schema, declarative module registry (`src/lib/modules.ts`), shadcn/ui, existing badge/tone system. **Do not reintroduce Drizzle/postgres-js** — the data layer is supabase-js (see DECISION_LOG and recent commits).

## 3. Governing constraints (inherited, non-negotiable)

- Never fabricate Qur'an text, hadith gradings, citations, or scholar positions. AI output is an assistive draft only and must be labeled as such in the UI.
- The existing claims guardrail (blocked claims warn before publication) must surface on the video card and the Today view.
- Single-user, local-first remains the deployment model.
- Repository layer is the only DB access path. camelCase in app ↔ snake_case in DB via `TABLE_META`.

---

## 4. Data model

### 4.1 New table: `tcthh.videos`

Standard columns (`id` UUID, `external_id`, `created_at`, `updated_at`) plus:

| Column (app camelCase) | Type | Notes |
|---|---|---|
| `format` | text | `Short` \| `Long-Form` (lookup category `Video Format`) |
| `topicId` | uuid | FK → topics (nullable) |
| `title` | text | Working/final title |
| `altTitles` | text | JSON array of alternate title options |
| `hook` | text | Opening hook |
| `coreTakeaway` | text | |
| `script` | text | **Markdown script body — the centerpiece field** |
| `cta` | text | Call to action |
| `recordingNotes` | text | B-roll, visuals, setting notes |
| `stage` | text | Production stage lookup (see 4.3) |
| `priority` | text | P0–P3 (existing lookup) |
| `pillar` | text | Existing Pillar lookup |
| `audienceLevel` | text | Carried from content_ideas |
| `historicalSeedLevel` | text | Existing lookup |
| `scholarReview` | text | Existing Scholar Review Status lookup |
| `platform` | text | YouTube / TikTok / Instagram / Multiple (carried from shorts) |
| `recordDate` | text | ISO date — when to film |
| `publishDate` | text | ISO date — when it goes live |
| `publishedUrl` | text | |
| `views` / `saves` / `shares` / `comments` | integer | Carried from shorts |
| `targetLength` | text | Carried from longform |
| `purpose` | text | Carried from longform |
| `relatedVideoIds` | text | JSON array of video UUIDs |
| `notes` | text | |

### 4.2 New table: `tcthh.video_references`

The join that makes the research workflow work. One row per attached reference:

| Column | Type | Notes |
|---|---|---|
| `videoId` | uuid | FK → videos |
| `refTable` | text | `sources` \| `source_notes` \| `quran_index` \| `hadith_index` \| `claims` |
| `refId` | uuid | ID in that table |
| `citationLocator` | text | Page/timestamp/ayah etc. (optional) |
| `note` | text | Why this reference matters for this video (optional) |
| `sortOrder` | integer | Display order on the card |

External ad-hoc links are NOT a separate mechanism: "Add link" on the card creates a `sources` row (sourceType Website) and then attaches it here — so everything lands in the library.

### 4.3 New lookup values

- Category `Video Format`: `Short`, `Long-Form`.
- Category `Video Stage` (replaces Content Status / Script Status for videos): `Idea`, `Researching`, `Scripted`, `Ready to Record`, `Recorded`, `Editing`, `Scheduled`, `Posted`, `On Hold`, `Canceled`.
  - Kanban column order = this order, with `On Hold`/`Canceled` collapsed at the end.
  - "Ready to post" in the user's vocabulary = `Editing` complete → `Scheduled` (has publishDate) or stage `Recorded`/`Editing` with publishDate unset = "unposted".

### 4.4 Migration (one-time, idempotent script)

Write a migration script under `src/server/import/` patterns (or a dedicated `scripts/migrate-videos.ts` runnable via pnpm):

1. `content_ideas` → videos with stage `Idea` (or `Researching` if researchStatus = In Progress), format from `format` field best-effort (default Short).
2. `shorts` → videos, format `Short`, stage mapped from `scriptStatus`, carry recordDate/publishDate/metrics/platform. If a short has `ideaId`, merge with the idea row (idea fields fill blanks) and do not create a duplicate video.
3. `longform` → videos, format `Long-Form`, stage mapped from outline/research status, carry targetLength/purpose.
4. Preserve `external_id` provenance: prefix migrated ids (`VID-` new sequence; keep original externalId in `notes` or a `migratedFrom` suffix is acceptable — keep it simple and documented).
5. Old tables: keep in DB (read-only, removed from nav and MODULES) for one release; document in CHANGELOG. The workbook importer mappings for those sheets should now target `videos`. If that's too invasive for phase 1, keep importer writing to old tables and note it as a known gap in the report — do NOT silently break the importer.
6. Run a JSON backup automatically before migrating.

---

## 5. UI / Routes

New nav group **Studio** replaces the current Publish group's ideas/shorts/longform entries (`publications` and `templates` stay where they are):

- `/studio` — **Today** (default): videos with recordDate = today + overdue ready-to-record; each shows a readiness checklist (script present, references attached ≥1, no blocked claims on topic, scholar review if sensitivity ≥ Moderate). Big "open card" affordance; quick stage advance (Ready to Record → Recorded).
- `/studio/calendar` — Month + week views. Videos plotted on recordDate (one color) and publishDate (another); layer toggles. Drag-and-drop updates the date (optimistic). Click empty day → quick-add (title + format + which date). Side rail lists unscheduled videos (stage ≤ Ready to Record, no recordDate), draggable onto days.
- `/studio/pipeline` — Kanban by `Video Stage`, reusing `kanban.tsx`, with format/priority/pillar filters.
- `/studio/videos` — Table view (module registry list), facets: format, stage, pillar, priority, scholar review.

**Video card** — a slide-over (Sheet) opened from any of the above without losing context, plus a full page at `/studio/videos/[id]` for deep work. Sections:

1. Header: title (inline edit), format + stage badges, record/publish date pickers, priority.
2. **Script tab**: markdown editor (textarea + preview is fine for phase 1; no heavy editor dependency), hook, CTA, recording notes. A "Focus / teleprompter" mode: large-type, full-screen script render.
3. **Research tab**: attached references list (grouped by type, with citation locators) + **reference picker**: search box that queries sources, source_notes, quran_index, hadith_index, claims (reuse `searchAll` machinery, scoped) and attaches with one click. "Add external link" flow per 4.2.
4. **Guardrails strip**: if linked topic has blocked claims → red banner (reuse existing logic); scholar review status badge; claim "do not say" excerpts surfaced read-only when claims are attached.
5. **AI panel** (phase-1 scope only): "Draft script" button → server action calls OpenRouter (existing `src/server/ai/openrouter.ts`) with ONLY: video title/hook/takeaway + the text of attached references/notes + topic central question. Prompt must instruct: use only the provided material, never invent citations or hadith gradings, mark uncertain points with `[VERIFY]`. Output streams/lands into a draft area; user explicitly clicks "Insert into script". Persistent label: "AI draft — verify before use." If no references attached, the button is disabled with an explanatory tooltip.

**Dashboard**: update the existing dashboard's content charts/counts to read from `videos`; add a "Recording today" tile linking to `/studio`.

**Search**: add `videos` to the 15-module global search (title, hook, script, externalId). Remove ideas/shorts/longform from search registry.

### Search uplift (small but real)

Upgrade `searchAll` to Postgres full-text (`to_tsvector`/`websearch_to_tsquery`) via a supabase RPC or `.textSearch()` for the heavy text modules (videos.script, source_notes, claims). Keep the existing word-match as fallback for the in-memory test backend.

---

## 6. Implementation order (commit at each checkpoint, branch `feat/studio`)

1. **Schema + lookups + repository wiring** for `videos` and `video_references`; MODULES registry entry; basic CRUD pages via existing module framework. Tests: repo round-trip.
2. **Migration script** + backup-before-migrate; run it; verify counts vs old tables; retire old modules from nav/search/MODULES.
3. **Video card** (slide-over + full page): script tab, research tab w/ reference picker, guardrails strip.
4. **Calendar** (`/studio/calendar`): month/week, dual-date plotting, drag-reschedule, quick-add, unscheduled rail. Prefer a lightweight self-built grid over adding FullCalendar; if a library is truly needed, justify in DECISION_LOG.
5. **Today view + Pipeline tab**; dashboard updates; teleprompter mode.
6. **AI script drafting** server action + panel.
7. **Search uplift** (FTS) + add videos to global search.
8. Docs: update ARCHITECTURE.md, CHANGELOG.md, add DECISION_LOG entry for the merge; E2E checks for calendar drag, card open, stage advance.

Acceptance = the two loops in §1 work end-to-end in the browser, existing tests pass, migrated counts reconcile.
