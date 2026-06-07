# Verified Workbook Header Inventory

Captured in Phase 0 directly from the source workbooks. The importer's header validator is
built against this. Sheet names must match **exactly** (including the numeric prefix).
`00_START_HERE` and `01_Dashboard` are orientation/summary sheets — reference only, not
imported as data tables.

## Knowledge Architecture workbook

`reference/The_Creator_Through_Human_History_Knowledge_Architecture.xlsx`

| Sheet | Module | Seed rows | Headers |
|---|---|---|---|
| `02_Taxonomy` | Taxonomy | 13 | Taxonomy ID · Level 1 Domain · Level 2 Category · Level 3 Topic Family · Definition · Examples · Default Historical Seed · Notes |
| `03_Topics` | Topics | 20 | Topic ID · Pillar · Topic · Subtopic · Central Question · Learning Objective · Qur'an Anchor · Hadith Anchor · Historical Seed · Historical Seed Level · Sensitivity · Priority · Research Status · Next Action · Notes |
| `04_Source_Library` | Sources | 9 | Source ID · Source Type · Title · Author / Collection · Scope · Reliability Use · Location / URL · Acquired? · Reviewed? · Notes |
| `05_Source_Notes` | Source Notes | 3 | Note ID · Source ID · Topic ID · Citation / Locator · Note Type · Summary · Direct Quote? · Quote / Extract · Interpretation or Application · Confidence · Scholar Review Needed? · Created · Tags |
| `06_Quran_Index` | Qur'an Index | 10 | Quran ID · Surah · Ayah Range · Arabic / Translation Note · Pillar · Topic ID · Use Case · Tafsir Reviewed? · Tafsir Source · Notes |
| `07_Hadith_Index` | Hadith Index | 3 | Hadith ID · Collection · Reference · Topic ID · Pillar · Summary · Grading / Status · Primary URL · Commentary Needed? · Scholar Review Needed? · Notes |
| `08_Timeline` | Timeline | 7 | Timeline ID · Order · Period / Approximation · Event / Era · Category · Related Topic ID · What Revelation Establishes · Historical Context · Confidence · Historical Seed Level · Content Use · Notes |
| `09_Entities` | Entities | 6 | Entity ID · Entity Type · Name · Tradition / Context · Related Topic IDs · Primary Sources · Research Notes · Sensitivity · Status |
| `10_Religions_Cultures` | Religions & Cultures | 6 | Tradition ID · Tradition / Culture · Research Question · View of Supreme Reality / Creator · Primary Sources to Consult · Islamic Lens Topic IDs · Historical Period · Research Status · Sensitivity · Notes |
| `11_Content_Ideas` | Content Ideas | 5 | Idea ID · Pillar · Topic ID · Working Title · Hook · Core Takeaway · Historical Seed · Seed Level · Format · Audience Level · Priority · Research Status · Content Status · CTA · Notes |
| `12_Shorts_Pipeline` | Shorts Pipeline | 1 | Short ID · Idea ID · Topic ID · Title · Platform · Script Status · Research Status · Scholar Review? · Record Date · Publish Date · Published URL · Views · Saves · Shares · Comments · Repurpose Next? · Notes |
| `13_Longform_Pipeline` | Long-form Pipeline | 1 | Longform ID · Topic ID · Working Title · Purpose · Primary Sources · Outline Status · Research Status · Scholar Review? · Target Length · Publish Date · Published URL · Related Shorts · Notes |
| `14_Publications` | Publications | 2 | Publication ID · Type · Title · Source Assets · Status · Target Date · Published Date · URL / Location · Notes |
| `15_Research_Queue` | Research Queue | 3 | Research ID · Topic ID · Question · Why It Matters · Priority · Status · Assigned To · Source Targets · Scholar Question? · Due Date · Outcome · Notes |
| `16_Claims_Register` | Claims Register | 3 | Claim ID · Topic ID · Claim · Claim Type · Source IDs · Citation Locators · Confidence · Sensitivity · Scholar Review Status · Allowed Public Wording · Do Not Say · Notes |
| `17_Decision_Log` | Decision Log | 2 | Decision ID · Date · Decision · Reason · Compass / Taqwa Check · What Is Preserved · What Is Deferred or Rejected · Review Date · Status · Notes |
| `18_Weekly_Reviews` | Weekly Reviews | 1 | Review ID · Week Start · Primary Learning Topic · What I Studied · Weekly Output · Application Change · Character Check · Questions for Scholar · Next Week Topic · Research Queue Updates · Notes |
| `19_104_Week_Roadmap` | Roadmap | 104 | Week · Phase · Primary Pillar · Weekly Topic · Learning Output · Shorts Target · Longform Seed · Historical Seed · Scholar Review? · Status |
| `20_Lookups` | Lookup Values | 93 | Category · Value · Description |
| `21_Glossary` | Glossary | 6 | Glossary ID · Term · Arabic / Transliteration · Category · Working Definition · Primary Topic ID · Source Needed? · Notes |
| `22_Content_Templates` | Content Templates | 5 | Template ID · Format · Template Name · Use When · Structure · Required Evidence · Historical Seed Rule · CTA Style · Notes |

## Lookup categories (from `20_Lookups`)

These drive every status/badge dropdown — the system uses the workbook as the authority:

- **Pillar**: Tawhid · Fitrah · Prophets · Revelation · Angels · Destiny · Afterlife · Human Purpose · Signs in Creation · Comparative Lens · Seerah · Methodology
- **Research Status**: Inbox · Planned · In Research · Needs Verification · Scholar Review · Approved for Basic Teaching · Published · Archived
- **Content Status**: Idea · Researching · Drafting · Recorded · Editing · Scheduled · Published · Repurpose · Archived
- **Source Type**: Qur'an · Hadith · Tafsir · Seerah · Aqeedah · Fiqh · Islamic History · Comparative Religion · Primary Historical Source · Academic Secondary Source · Scholar Lecture · Personal Reflection
- **Confidence**: Unverified · Low · Medium · High · Primary Text Verified · Scholar Reviewed
- **Priority**: P0 - Foundation · P1 - High · P2 - Medium · P3 - Later
- **Platform**: TikTok · Instagram Reels · YouTube Shorts · YouTube Long Form · Podcast · Newsletter · Book · Course · Website · Documentary
- **Content Format**: Short · Long Form · Thread · Carousel · Newsletter · Book Chapter · Course Lesson · Timeline Entry · Glossary Entry · Research Note
- **Claim Sensitivity**: Low · Medium · High · Requires Scholar Review
- **Historical Seed Level**: None · Light · Moderate · Deep
- **Religion Tradition**: Islam · Judaism · Christianity · Zoroastrianism · Hindu Traditions · Buddhist Traditions · Sikhism · Ancient Mesopotamian Traditions · Ancient Egyptian Traditions · Greco-Roman Traditions · Indigenous Traditions · Modern Secularism · Atheism · Agnosticism

> Note: the build prompt §15 suggests slightly different label wording for some scales
> (e.g. confidence "Established by revelation"). **The workbook values above are authoritative**
> where they exist (build prompt §15 explicitly defers to the lookup sheet). New lookup values
> are added only when necessary and logged in DECISION_LOG.

## Version 3 Master Architecture workbook

`reference/The_Creator_Through_Human_History_Version3_Master_Architecture.xlsx`

Single sheet `Version 3 Master Plan`, 104 rows. Headers:

> Week · Pillar · Weekly Topic · 7 Video Titles · Quran Study · Hadith Study ·
> Historical Thread · Comparative Lens · Long Form Video · Future Book Chapter · Course Module

Used to enrich the roadmap and seed Content Ideas / Shorts (7 titles × 104 weeks = 728
short-form concepts) per DL-004. These titles are *concepts to research*, not verified
content — they enter the pipeline at the "Idea" stage with empty evidence fields.
