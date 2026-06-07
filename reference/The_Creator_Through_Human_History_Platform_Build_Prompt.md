# Build Prompt: The Creator Through Human History Knowledge Platform

## Role

You are a senior product engineer, systems architect, and UX designer. Build a polished, local-first research and content-management platform called:

# **The Creator Through Human History**

The platform will visually organize and operationalize a lifelong Islamic learning, research, and knowledge-distribution project. It is not a generic note-taking app. It is a structured workspace for studying the Creator, revelation, prophets, human purpose, the unseen, destiny, the afterlife, and the ways these themes can be carefully traced through human history.

The platform must be designed for decades of use. Build it with clarity, restraint, auditability, and migration readiness.

---

# 1. Mission and Product Thesis

The governing thesis is:

> **The Creator Through Human History** is a lifelong effort to help people recognize Allah through revelation, the signs in creation, the prophetic message, and a careful study of humanity's relationship with the Creator across history.

The platform must keep **The Creator** at the center. Religions, cultures, historical eras, civilizations, and content outputs are supporting layers. They are not the center of the product.

The platform should help the user:

1. Learn Islamic foundations in a disciplined sequence.
2. Build a durable source library and research archive.
3. Separate established revelation from historical context, interpretation, and speculation.
4. Track claims before publishing them.
5. Manage a two-year foundational content roadmap.
6. Convert research into shorts, long-form videos, publications, courses, books, timelines, and future platform assets.
7. Preserve a knowledge base that can continue to grow for 20-60+ years, in sha Allah.

---

# 2. Existing Files to Use as Source Material

Inspect the local workspace and locate these files before coding:

```text
The_Creator_Through_Human_History_Knowledge_Architecture.xlsx
The_Creator_Through_Human_History_Knowledge_Architecture_Manual.docx
```

The spreadsheet is the authoritative seed dataset and initial database specification. The manual explains the intended workflow.

Do **not** overwrite either file. Copy them into a safe `/reference` or `/data/imports` folder inside the new repository and preserve their original filenames.

If the exact paths differ, search the current working directory and `/mnt/data`.

---

# 3. Critical Governance Rules

These rules are non-negotiable.

## 3.1 Islamic Integrity

This platform is an internal research and content workflow tool. It is **not** a fatwa engine, not a substitute for scholars, and not a system for making definitive claims without evidence.

Build the product so that it actively encourages disciplined speech:

- Never treat speculation as established fact.
- Never invent Qur'an references, hadith references, source citations, historical dates, URLs, or scholar positions.
- Preserve a distinction between:
  1. What revelation clearly establishes.
  2. What a source explicitly states.
  3. Historical context.
  4. Interpretation.
  5. Open research questions.
  6. Speculative possibilities that must not be publicly stated as fact.
- Any sensitive theological, historical, or comparative-religion claim must be able to carry:
  - Confidence level
  - Sensitivity level
  - Citation locators
  - Source links
  - Scholar-review status
  - Allowed public wording
  - "Do not say" wording
- Historical connections must remain lightly seeded unless the evidence is strong.
- Do not force Qur'anic narratives into uncertain archaeological or civilizational mappings.
- Comparative religion must remain subordinate to Tawhid and foundational Islamic learning.

## 3.2 Product Restraint

Do not over-engineer the first release.

The first usable release should be a polished local-first single-user application with a clear path to a hosted multi-user version later.

Do not add unnecessary complexity:
- No microservices.
- No event bus.
- No Kubernetes.
- No premature AI agent framework.
- No complex authentication unless the local environment requires it.
- No deployment unless explicitly instructed later.

## 3.3 Safety and Preservation

- Do not deploy.
- Do not publish.
- Do not modify any live website.
- Do not delete original files.
- Do not overwrite original files without a backup.
- Do not invent credentials, URLs, API keys, addresses, analytics IDs, or legal text.
- Use placeholders where information is missing.
- Create regular Git commits.
- Maintain a `CHANGELOG.md` and `DECISION_LOG.md`.

---

# 4. Primary User

The initial product is for a single owner-researcher who is building a lifelong Islamic research and teaching archive.

The user:
- Studies Islamic foundations.
- Wants to publish short-form and long-form educational content.
- Needs a system that prevents shallow, unverified, or overly speculative claims.
- Wants a visually compelling interface that is calmer and more intuitive than spreadsheets.
- Needs the platform to grow over decades without becoming chaotic.

Design for a serious researcher, teacher, and systems builder.

---

# 5. Recommended Technical Stack

Use a stable, production-capable stack that remains easy to run locally.

## Preferred Stack

- **Frontend and application framework:** Next.js with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Components:** shadcn/ui or an equivalent accessible component system
- **Database:** SQLite for local-first MVP
- **ORM:** Drizzle ORM or Prisma
- **Validation:** Zod
- **Tables:** TanStack Table or equivalent
- **Charts:** Recharts or equivalent
- **Workbook import/export:** a maintained XLSX library
- **Icons:** Lucide or equivalent
- **Testing:** Vitest and Playwright or equivalent
- **Package manager:** pnpm preferred, npm acceptable

## Architecture Requirement

Abstract the database layer so SQLite can later be migrated to PostgreSQL without rewriting the application.

Use environment variables and include `.env.example`.

If a technical blocker makes a different stable stack materially better, document the decision in `DECISION_LOG.md` before changing direction.

---

# 6. Repository Setup

Create a new project folder:

```text
the-creator-through-human-history
```

Initialize Git.

Create:

```text
README.md
CHANGELOG.md
DECISION_LOG.md
.env.example
docs/
reference/
data/
scripts/
src/
tests/
```

Copy the source workbook and operating manual into:

```text
reference/
```

Add a clear README with:
- Product purpose
- Setup instructions
- How to run locally
- How to seed the database from the workbook
- How to reset the local database safely
- How to back up data
- Current limitations
- Future migration path

Create commits at meaningful milestones with clear commit messages.

Examples:

```text
chore: initialize local-first knowledge platform
feat: add database schema and workbook importer
feat: build research dashboard and topic explorer
feat: add claims register and scholar review workflow
feat: add content studio and roadmap views
docs: add setup guide and architecture notes
```

---

# 7. Visual Direction

The interface should feel like a calm, premium research command center.

## 7.1 Design Character

Use a visual language that communicates:
- Reverence
- Clarity
- Depth
- Scholarship
- Long-horizon stewardship
- Quiet confidence

Avoid:
- Overly flashy gradients
- Gamified streaks
- Social-media dopamine patterns
- Busy dashboards
- Excessive animation
- Decorative Islamic motifs used without restraint

## 7.2 Color Direction

Use a refined palette:
- Deep navy or charcoal as the primary dark tone
- Warm ivory or soft stone background
- Muted teal as the main accent
- Muted gold only for subtle emphasis
- Green used carefully for verified or approved states
- Amber for review-needed states
- Red reserved for blocked or high-risk claims

Support:
- Light mode
- Dark mode
- Comfortable reading contrast

## 7.3 Typography

Use readable, elegant typography with strong hierarchy.

Requirements:
- Excellent support for Arabic Unicode.
- Arabic text must render correctly and remain copyable.
- Do not bundle unlicensed fonts.
- Use system-safe or properly licensed web fonts only if external font use is appropriate for the local build.
- Ensure line-height and spacing are comfortable for long-form reading.

## 7.4 Layout

Use:
- Left sidebar navigation
- Global search
- Command palette
- Breadcrumbs
- Detail pages with tabs
- Cards only when they add clarity
- Tables for operational views
- Timeline visualization for history
- Empty states with clear instructions
- Responsive behavior for desktop, tablet, and mobile

Prioritize desktop usability while keeping mobile usable for review and note capture.

---

# 8. Information Architecture

Build the application around four durable layers.

## Layer A: Doctrine and Learning

Purpose:
- Organize foundational Islamic learning.
- Keep Tawhid central.
- Track the user's current primary learning topic.

Includes:
- Taxonomy
- Topics
- Qur'an index
- Hadith index
- Glossary
- Weekly reviews
- 104-week roadmap

## Layer B: Research and Evidence

Purpose:
- Build a source-backed research archive.
- Capture notes.
- Track claims and confidence.

Includes:
- Source library
- Source notes
- Research queue
- Claims register
- Scholar-review workflow

## Layer C: History and Comparative Context

Purpose:
- Lightly connect Islamic foundations to historical eras and cultures.
- Avoid speculation inflation.

Includes:
- Timeline
- Entities
- Religions and cultures
- Confidence labels
- Historical-seed levels

## Layer D: Knowledge Distribution

Purpose:
- Convert learning into useful public teaching.
- Track content from idea to publication.

Includes:
- Content ideas
- Shorts pipeline
- Long-form pipeline
- Publications
- Content templates
- Future book and course mapping

---

# 9. Workbook-to-Database Mapping

The spreadsheet contains the following sheets. Import and preserve their meaning.

| Workbook Sheet | Database Module | Purpose |
|---|---|---|
| `00_START_HERE` | Reference only | Orientation |
| `01_Dashboard` | Dashboard | Existing summary logic and inspiration |
| `02_Taxonomy` | Taxonomy | Hierarchical classification |
| `03_Topics` | Topics | Main subject database |
| `04_Source_Library` | Sources | Books, PDFs, websites, collections |
| `05_Source_Notes` | Source Notes | Research excerpts and synthesis |
| `06_Quran_Index` | Qur'an Index | Ayah-level anchors |
| `07_Hadith_Index` | Hadith Index | Hadith-level anchors |
| `08_Timeline` | Timeline | Historical and prophetic chronology |
| `09_Entities` | Entities | Prophets, scholars, locations, civilizations, texts |
| `10_Religions_Cultures` | Religions and Cultures | Comparative-religion research |
| `11_Content_Ideas` | Content Ideas | Teaching and content concepts |
| `12_Shorts_Pipeline` | Shorts Pipeline | Short-form content production |
| `13_Longform_Pipeline` | Long-form Pipeline | Long-form production |
| `14_Publications` | Publications | Books, courses, essays, timelines, platform assets |
| `15_Research_Queue` | Research Queue | Open questions and tasks |
| `16_Claims_Register` | Claims Register | Evidence and public-wording governance |
| `17_Decision_Log` | Decision Log | Durable project decisions |
| `18_Weekly_Reviews` | Weekly Reviews | Learning accountability |
| `19_104_Week_Roadmap` | Roadmap | Two-year foundational curriculum |
| `20_Lookups` | Lookup Values | Status dropdowns and system options |
| `21_Glossary` | Glossary | Working definitions |
| `22_Content_Templates` | Content Templates | Reusable distribution structures |

The importer must:
1. Read the workbook.
2. Detect each sheet by exact name.
3. Validate headers.
4. Import seeded rows into the database.
5. Avoid duplicate imports.
6. Generate a clear import report:
   - Imported
   - Updated
   - Skipped
   - Failed validation
7. Preserve workbook IDs where present.
8. Allow safe re-import using an upsert strategy.
9. Include a dry-run mode.
10. Store import timestamp and import source.

Do not silently discard unknown columns. Log them clearly.

---

# 10. Core Data Model

Build normalized tables for the following entities. Use stable internal UUIDs while preserving imported workbook IDs as external IDs.

## 10.1 Taxonomy

Fields:
- id
- externalId
- level1Domain
- level2Category
- level3TopicFamily
- definition
- examples
- defaultHistoricalSeed
- notes
- createdAt
- updatedAt

## 10.2 Topics

Fields:
- id
- externalId
- pillar
- topic
- subtopic
- centralQuestion
- learningObjective
- quranAnchor
- hadithAnchor
- historicalSeed
- historicalSeedLevel
- sensitivity
- priority
- researchStatus
- nextAction
- notes
- relatedTaxonomyId
- createdAt
- updatedAt

## 10.3 Sources

Fields:
- id
- externalId
- sourceType
- title
- authorOrCollection
- scope
- reliabilityUse
- locationOrUrl
- acquired
- reviewed
- notes
- createdAt
- updatedAt

## 10.4 Source Notes

Fields:
- id
- externalId
- sourceId
- topicId
- citationLocator
- noteType
- summary
- isDirectQuote
- quoteOrExtract
- interpretationOrApplication
- confidence
- scholarReviewNeeded
- createdDate
- tags
- createdAt
- updatedAt

## 10.5 Qur'an Index

Fields:
- id
- externalId
- surah
- ayahRange
- arabicOrTranslationNote
- pillar
- topicId
- useCase
- tafsirReviewed
- tafsirSource
- notes
- createdAt
- updatedAt

## 10.6 Hadith Index

Fields:
- id
- externalId
- collection
- reference
- topicId
- pillar
- summary
- gradingOrStatus
- primaryUrl
- commentaryNeeded
- scholarReviewNeeded
- notes
- createdAt
- updatedAt

## 10.7 Timeline

Fields:
- id
- externalId
- order
- periodOrApproximation
- eventOrEra
- category
- topicId
- revelationEstablished
- historicalContext
- confidence
- historicalSeedLevel
- contentUse
- notes
- createdAt
- updatedAt

## 10.8 Entities

Fields:
- id
- externalId
- entityType
- name
- traditionOrContext
- relatedTopicIds
- primarySources
- researchNotes
- sensitivity
- status
- createdAt
- updatedAt

## 10.9 Religions and Cultures

Fields:
- id
- externalId
- traditionOrCulture
- researchQuestion
- viewOfSupremeRealityOrCreator
- primarySourcesToConsult
- islamicLensTopicIds
- historicalPeriod
- researchStatus
- sensitivity
- notes
- createdAt
- updatedAt

## 10.10 Content Ideas

Fields:
- id
- externalId
- pillar
- topicId
- workingTitle
- hook
- coreTakeaway
- historicalSeed
- seedLevel
- format
- audienceLevel
- priority
- researchStatus
- contentStatus
- callToAction
- notes
- createdAt
- updatedAt

## 10.11 Shorts Pipeline

Fields:
- id
- externalId
- ideaId
- topicId
- title
- platform
- scriptStatus
- researchStatus
- scholarReview
- recordDate
- publishDate
- publishedUrl
- views
- saves
- shares
- comments
- createdAt
- updatedAt

## 10.12 Long-form Pipeline

Fields:
- id
- externalId
- topicId
- workingTitle
- purpose
- primarySources
- outlineStatus
- researchStatus
- scholarReview
- targetLength
- publishDate
- publishedUrl
- relatedShortIds
- notes
- createdAt
- updatedAt

## 10.13 Publications

Fields:
- id
- externalId
- type
- title
- sourceAssets
- status
- targetDate
- publishedDate
- urlOrLocation
- notes
- createdAt
- updatedAt

## 10.14 Research Queue

Fields:
- id
- externalId
- topicId
- question
- whyItMatters
- priority
- status
- assignedTo
- sourceTargets
- scholarQuestion
- dueDate
- outcome
- notes
- createdAt
- updatedAt

## 10.15 Claims Register

Fields:
- id
- externalId
- topicId
- claim
- claimType
- sourceIds
- citationLocators
- confidence
- sensitivity
- scholarReviewStatus
- allowedPublicWording
- doNotSay
- notes
- createdAt
- updatedAt

## 10.16 Decision Log

Fields:
- id
- externalId
- date
- decision
- reason
- compassOrTaqwaCheck
- whatIsPreserved
- whatIsDeferredOrRejected
- reviewDate
- status
- notes
- createdAt
- updatedAt

## 10.17 Weekly Reviews

Fields:
- id
- externalId
- weekStart
- primaryLearningTopic
- whatIStudied
- weeklyOutput
- applicationChange
- characterCheck
- questionsForScholar
- nextWeekTopic
- researchQueueUpdates
- notes
- createdAt
- updatedAt

## 10.18 Roadmap

Fields:
- id
- week
- phase
- primaryPillar
- weeklyTopic
- learningOutput
- shortsTarget
- longformSeed
- historicalSeed
- scholarReview
- status
- createdAt
- updatedAt

## 10.19 Glossary

Fields:
- id
- externalId
- term
- arabicOrTransliteration
- category
- workingDefinition
- primaryTopicId
- sourceNeeded
- notes
- createdAt
- updatedAt

## 10.20 Content Templates

Fields:
- id
- externalId
- format
- templateName
- useWhen
- structure
- requiredEvidence
- historicalSeedRule
- ctaStyle
- notes
- createdAt
- updatedAt

## 10.21 Lookup Values

Fields:
- id
- category
- value
- description
- sortOrder
- active
- createdAt
- updatedAt

## 10.22 Import History

Fields:
- id
- fileName
- importedAt
- dryRun
- importedCount
- updatedCount
- skippedCount
- errorCount
- reportJson

---

# 11. Main Navigation

Create a refined left-sidebar navigation with these groups.

## Overview
- Dashboard
- Global Search

## Learn
- Topics
- Qur'an Index
- Hadith Index
- Glossary
- 104-Week Roadmap
- Weekly Reviews

## Research
- Source Library
- Source Notes
- Research Queue
- Claims Register

## History
- Timeline
- Entities
- Religions and Cultures

## Publish
- Content Ideas
- Shorts Pipeline
- Long-Form Pipeline
- Publications
- Content Templates

## Governance
- Decision Log
- Taxonomy
- Import and Backup
- Settings

The navigation should support collapse/expand behavior.

---

# 12. Required Pages and Features

## 12.1 Dashboard

Build a visual dashboard that answers:

- What is the current primary learning topic?
- What should I work on next?
- What claims are blocked or awaiting scholar review?
- What research tasks are open?
- What content is ready to script, record, publish, or repurpose?
- How far am I into the 104-week roadmap?
- What changed in the last seven days?

Include:
- Current learning focus card
- Roadmap progress
- Research queue summary
- Claims risk summary
- Content pipeline summary
- Source-library summary
- Recently updated items
- Quick-add buttons
- One calm chart for topic distribution
- One chart for content status
- One chart for research status

Avoid vanity metrics dominating the dashboard.

## 12.2 Topic Explorer

Build a searchable topic explorer.

Features:
- Table and card view toggle
- Filters:
  - Pillar
  - Priority
  - Research status
  - Sensitivity
  - Historical-seed level
- Sort
- Saved views
- Create/edit topic
- Click into topic detail page

Topic detail page should include tabs:
- Overview
- Qur'an
- Hadith
- Sources
- Notes
- Timeline
- Claims
- Research Queue
- Content
- Related Entities
- Activity

Include a prominent field for:
- Central question
- Learning objective
- Next action
- Confidence and sensitivity indicators

## 12.3 Qur'an Index

Features:
- Search by surah, ayah range, pillar, topic, use case
- Arabic-safe display
- Tafsir-reviewed badge
- Link to topic detail
- Quick-add Qur'an anchor
- Optional notes panel
- Filter items that still need tafsir review

Do not auto-fill Qur'an text or translations from the internet unless explicitly requested later.

## 12.4 Hadith Index

Features:
- Filter by collection, topic, pillar, grading/status
- Scholar-review-needed badge
- Commentary-needed badge
- Primary URL field
- Link to topic detail
- Quick-add hadith anchor

Do not fabricate grading or references.

## 12.5 Source Library and Source Notes

Source library:
- Search, filter, sort
- Review status
- Acquisition status
- Source type
- Reliability-use field
- Source detail page with linked notes and topics

Source notes:
- Support summary notes, direct quotes, interpretation, and application
- Direct quotes must display citation locator prominently
- Notes can be tagged
- Confidence level
- Scholar-review-needed flag
- Markdown-capable note body
- Preserve Arabic Unicode

## 12.6 Claims Register

This is one of the most important parts of the platform.

Build:
- Claims table with color-coded risk labels
- Filters for:
  - Confidence
  - Sensitivity
  - Scholar-review status
  - Topic
  - Claim type
- Quick view panel
- Claim detail page
- Source linking
- Citation locators
- Allowed public wording
- "Do not say" warning box
- Blocked state
- Review-needed state
- Approved state
- Change history

Publishing-related workflows should warn the user when a content item relies on a blocked or unreviewed sensitive claim.

## 12.7 Research Queue

Build:
- Table
- Kanban view
- Filters
- Priority
- Status
- Due date
- Assigned to
- Scholar-question indicator
- Related topic
- Outcome field
- Quick-create research question

Suggested columns:
- Backlog
- Next Up
- In Research
- Awaiting Scholar
- Complete
- Deferred

## 12.8 Timeline

Create a visually compelling but restrained timeline.

Features:
- Horizontal or vertical timeline view
- Filter by:
  - Prophetic history
  - Revelation-established
  - Historical context
  - Civilization
  - Religion/culture
  - Confidence
  - Historical-seed level
- Detail drawer for each event
- Explicit display of:
  - What revelation establishes
  - Historical context
  - Confidence
  - Notes
- Clear visual separation between established revelation and broader historical context

Do not use speculative dates as if they are certain. Display approximations honestly.

## 12.9 Religions and Cultures

Build a research-oriented comparison view.

Features:
- Search and filter
- Table view
- Detail pages
- Research question
- View of supreme reality or creator
- Primary sources to consult
- Islamic lens topic links
- Historical period
- Research status
- Sensitivity
- Notes

Add a prominent note:
> Comparative study remains subordinate to Islamic foundations. Record what a source states before adding interpretation.

## 12.10 Entities

Build entity pages for:
- Prophets
- Scholars
- Historical figures
- Civilizations
- Locations
- Texts
- Concepts

Each page should show:
- Context
- Related topics
- Related sources
- Timeline references
- Research notes
- Sensitivity
- Status

## 12.11 Content Studio

Create an integrated content workspace.

### Content Ideas
- Search/filter/sort
- Pillar
- Topic
- Working title
- Hook
- Core takeaway
- Historical seed
- Seed level
- Format
- Audience level
- Priority
- Research status
- Content status
- CTA
- Notes

### Shorts Pipeline
Views:
- Kanban
- Table
- Calendar

Stages:
- Idea
- Researching
- Ready to Script
- Scripted
- Ready to Record
- Recorded
- Editing
- Ready to Publish
- Published
- Repurpose

Fields:
- Platform
- Publish date
- URL
- Views
- Saves
- Shares
- Comments

### Long-Form Pipeline
Views:
- Kanban
- Table
- Calendar

Stages:
- Seed
- Researching
- Outline
- Script
- Record
- Edit
- Review
- Publish
- Repurpose

Support linking long-form videos to related shorts.

### Publications
Track:
- Books
- Courses
- Essays
- Timelines
- Research papers
- Interactive platform assets
- Future curriculum modules

## 12.12 104-Week Roadmap

Build a two-year roadmap page.

Features:
- Progress bar
- Current week
- Upcoming weeks
- Filter by pillar and phase
- Status
- Learning output
- Shorts target
- Long-form seed
- Historical seed
- Scholar-review requirement
- Mark week complete
- Link to weekly review

Provide:
- Timeline view
- Table view
- Calendar-style view

## 12.13 Weekly Reviews

Build a structured review form using the workbook fields.

Prompt the user to record:
- Primary learning topic
- What was studied
- Weekly output
- Application change
- Character check
- Questions for scholar
- Next week's topic
- Research-queue updates
- Notes

Show previous reviews in reverse chronological order.

## 12.14 Taxonomy and Glossary

Taxonomy:
- Hierarchical tree
- Search
- Add/edit categories
- Link related topics

Glossary:
- Searchable term library
- Arabic/transliteration support
- Working-definition label
- Source-needed flag
- Topic links

## 12.15 Import, Export, and Backup

Build an admin page for:
- Import workbook
- Dry-run import
- View import history
- Download import report
- Export JSON backup
- Export CSV per module
- Export XLSX backup if practical
- Restore from JSON backup
- Manual local backup instructions

Always preserve data. Use confirmations before destructive operations.

---

# 13. Global Search

Add a global search bar and command palette.

Search across:
- Topics
- Sources
- Source notes
- Qur'an references
- Hadith references
- Timeline
- Entities
- Religions and cultures
- Claims
- Research queue
- Content ideas
- Shorts
- Long-form videos
- Publications
- Glossary

Search results should show entity type, title, snippet, and direct navigation.

Keyboard shortcut:
```text
Cmd/Ctrl + K
```

---

# 14. Forms and Interaction Standards

All create/edit workflows should use:
- Clear labels
- Inline validation
- Good empty states
- Autosave only if reliable
- Explicit save if autosave is not implemented
- Toast confirmation
- Cancel behavior
- Unsaved-changes warning

Use badges consistently for:
- Confidence
- Sensitivity
- Scholar review
- Research status
- Content status
- Historical-seed level

Add tooltips that explain potentially unfamiliar workflow fields.

---

# 15. Confidence, Sensitivity, and Historical-Seed Design

Create central lookup-driven values so the system remains consistent.

## Confidence Levels
Suggested values:
- Established by revelation
- Strongly supported
- Supported
- Tentative
- Open question
- Do not publish as fact

## Sensitivity Levels
Suggested values:
- Low
- Moderate
- High
- Scholar review recommended
- Scholar review required

## Historical Seed Levels
Suggested values:
- None
- Light
- Moderate
- Deep
- Advanced research only

## Scholar Review Status
Suggested values:
- Not needed
- Not reviewed
- Review requested
- Reviewed with notes
- Approved for public wording
- Blocked from publication

Use the workbook lookup sheet as the authority where values already exist. Add new lookup values only when necessary and document changes.

---

# 16. Seeded Starter Experience

After the initial workbook import, the application should not feel empty.

The seed data should visibly surface:
- Tawhid
- Rububiyyah
- Uloohiyyah
- Names and Attributes of Allah
- Fitrah
- Human purpose
- Revelation
- Prophets
- Angels
- Qadr
- The afterlife
- Signs in creation
- Comparative-religion methodology
- Levels of certainty

The initial timeline should surface:
- Adam عليه السلام
- Nuh عليه السلام
- Ibrahim عليه السلام
- Musa عليه السلام
- Isa عليه السلام
- Muhammad ﷺ

The dashboard should guide the user toward foundational study before deep comparative-religion research.

---

# 17. Content Production Guardrails

When creating or editing content ideas:

- Show linked sources.
- Show related claims.
- Warn when a claim is sensitive or awaiting review.
- Warn when the historical-seed level exceeds "Light" during the foundational phase.
- Encourage simple foundational teaching before advanced comparison.
- Do not allow the system to imply that a content idea is ready merely because it exists.

Add a readiness checklist:
- Topic understood
- Qur'an anchors reviewed
- Hadith anchors reviewed where relevant
- Sources linked
- Claims checked
- Historical language appropriately cautious
- Scholar review completed if required
- CTA appropriate
- Script ready

---

# 18. Phase-Based Execution Plan

Work in phases. Do not attempt to build everything in one uncontrolled pass.

## Phase 0: Audit and Plan

Before coding:
1. Inspect the workbook.
2. Inspect the manual.
3. List the workbook sheets and headers.
4. Confirm the application modules.
5. Write a concise architecture note in:
   ```text
   docs/ARCHITECTURE.md
   ```
6. Create:
   ```text
   docs/IMPLEMENTATION_PLAN.md
   ```
7. Commit.

## Phase 1: Scaffold and Design System

Build:
- App shell
- Sidebar
- Top bar
- Theme support
- Breadcrumbs
- Command palette shell
- Reusable badges
- Table primitives
- Form primitives
- Empty states
- Loading states

Create a visually polished mock dashboard using static data.

Then stop and provide:
- Local run instructions
- Screenshot or design-review instructions
- List of completed files
- Git commit hash

Do not continue until the user reviews the visual direction.

## Phase 2: Database and Importer

Build:
- Database schema
- Migrations
- Workbook importer
- Dry-run mode
- Upsert logic
- Import report
- Seed command
- Import-history page

Then:
- Import the workbook
- Verify counts
- Verify key records
- Add tests
- Commit

## Phase 3: Learning and Research Core

Build:
- Dashboard connected to database
- Topic explorer and topic detail
- Source library
- Source notes
- Qur'an index
- Hadith index
- Research queue
- Claims register

Add:
- Search
- Filters
- Forms
- Validation
- Relation links
- Tests
- Commit

Stop for user review.

## Phase 4: History Layer

Build:
- Timeline
- Entities
- Religions and cultures
- Confidence separation
- Historical-seed level filters
- Detail drawers/pages
- Tests
- Commit

Stop for user review.

## Phase 5: Distribution Layer

Build:
- Content ideas
- Shorts pipeline
- Long-form pipeline
- Publications
- Templates
- Readiness checklist
- Claims warning
- Tests
- Commit

Stop for user review.

## Phase 6: Reviews, Roadmap, and Backup

Build:
- 104-week roadmap
- Weekly reviews
- Decision log
- Taxonomy
- Glossary
- Export
- JSON backup
- CSV export
- Restore flow
- Tests
- Commit

## Phase 7: Polish and Documentation

Complete:
- Responsive QA
- Accessibility review
- Error states
- Empty states
- Loading states
- Search QA
- Import QA
- Backup QA
- README
- CHANGELOG
- DECISION_LOG
- Local setup documentation
- Final review report

Do not deploy.

---

# 19. Required Scripts

Add commands similar to:

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm import:workbook
pnpm import:workbook:dry-run
pnpm backup:json
pnpm export:csv
```

Document the exact commands in README.

---

# 20. Testing Requirements

At minimum, test:

## Importer
- Correct sheet detection
- Correct header validation
- Upsert behavior
- Duplicate prevention
- Dry-run behavior
- Error report behavior
- Unknown-column logging

## Data Integrity
- Topic-source relationships
- Claims-source relationships
- Content-claim readiness warning
- Roadmap weekly review linkage
- Required-field validation

## UI
- Global search
- Topic filters
- Claims filtering
- Research queue Kanban transitions
- Content pipeline transitions
- Timeline filtering
- Import report display
- Backup export

## Accessibility
- Keyboard navigation
- Focus states
- Labels
- Contrast
- Arabic rendering
- Responsive layout

---

# 21. Acceptance Criteria

The MVP is complete only when:

1. The app runs locally with documented commands.
2. The workbook can be imported safely.
3. Existing seed data is visible.
4. The dashboard is visually polished and useful.
5. Topics can be browsed, filtered, created, edited, and linked.
6. Sources and notes can be managed.
7. Qur'an and hadith anchors can be tracked without fabricated data.
8. Claims can be governed with confidence, sensitivity, citation, wording, and scholar-review fields.
9. Timeline events clearly separate revelation-established material from historical context.
10. Comparative-religion research is visually subordinate to foundational learning.
11. Content ideas can flow into shorts and long-form pipelines.
12. Roadmap and weekly reviews are usable.
13. Data can be backed up.
14. No original source file is modified.
15. No deployment occurs.
16. README, CHANGELOG, and DECISION_LOG are current.
17. Tests pass.
18. The final local review report states:
    - What was built
    - What remains
    - What was intentionally deferred
    - Known limitations
    - How to run the app
    - How to import data
    - How to back up data
    - Git commit history summary

---

# 22. Future Enhancements: Defer Until After MVP

Document these in `docs/FUTURE_ROADMAP.md`, but do not build unless instructed:

- Multi-user accounts
- Scholar reviewer accounts
- Approval workflows with comments
- PostgreSQL migration
- Hosted deployment
- Full-text search service
- Semantic search
- AI-assisted note synthesis
- AI-assisted citation checking
- AI-assisted content drafting
- Interactive public timeline
- Public educational website
- Mobile app
- File attachments and PDF annotation
- OCR pipeline
- Qur'an and hadith APIs
- Citation-style export
- Book manuscript builder
- Course builder
- Research graph visualization
- Public content analytics ingestion
- Social scheduling integrations
- Automated backups
- GitHub Actions CI/CD
- Internationalization
- Haitian Creole and other translation layers

---

# 23. Final Deliverables

At the end of the completed local build, provide:

```text
README.md
CHANGELOG.md
DECISION_LOG.md
docs/ARCHITECTURE.md
docs/IMPLEMENTATION_PLAN.md
docs/FUTURE_ROADMAP.md
docs/FINAL_REVIEW_REPORT.md
.env.example
database schema and migrations
workbook import script
backup and export scripts
tests
complete local application
```

Also provide:
- Exact local run instructions
- Exact import instructions
- Exact backup instructions
- Summary of commits
- Screenshots or instructions for reviewing each major screen locally

---

# 24. Operating Instruction for Claude Code or Codex

Execute autonomously but deliberately.

Do not ask for permission for ordinary implementation decisions that are already resolved by this prompt.

Pause only:
- At the required visual-review checkpoints
- If a blocker materially changes architecture
- If a decision risks overwriting source data
- If required files cannot be found
- If a choice would weaken the governance rules

When pausing, provide:
1. What was completed
2. What changed
3. What decision is needed
4. Recommended path
5. Tradeoffs
6. Git commit hash
7. Exact command to run the current build

Start with **Phase 0**.
