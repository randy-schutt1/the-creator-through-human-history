# Changelog

All notable changes to this project. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/). Dates are ISO-8601.

## [Unreleased]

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
