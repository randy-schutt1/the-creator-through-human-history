/**
 * Workbook → database mapping. The single source of truth the importer uses to
 * detect sheets, validate headers, and map cells to columns / relations.
 *
 * Verified against docs/WORKBOOK_HEADERS.md (Phase 0).
 */
import type { ModuleKey } from "@/server/schema";

export type ColMap = {
  header: string;
  field: string;
  int?: boolean;
  /** Relation to another module, resolved externalId → internal uuid on import. */
  rel?: { table: ModuleKey; multi?: boolean };
};

export type KeyStrategy = "externalId" | "roadmapWeek" | "lookup";

export type SheetMap = {
  sheet: string;
  module: ModuleKey;
  /** Header that holds the workbook's human ID, stored as externalId. */
  idHeader?: string;
  keyStrategy: KeyStrategy;
  columns: ColMap[];
};

export const SHEET_MAPS: SheetMap[] = [
  {
    sheet: "20_Lookups",
    module: "lookups",
    keyStrategy: "lookup",
    columns: [
      { header: "Category", field: "category" },
      { header: "Value", field: "value" },
      { header: "Description", field: "description" },
    ],
  },
  {
    sheet: "02_Taxonomy",
    module: "taxonomy",
    idHeader: "Taxonomy ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Level 1 Domain", field: "level1Domain" },
      { header: "Level 2 Category", field: "level2Category" },
      { header: "Level 3 Topic Family", field: "level3TopicFamily" },
      { header: "Definition", field: "definition" },
      { header: "Examples", field: "examples" },
      { header: "Default Historical Seed", field: "defaultHistoricalSeed" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "03_Topics",
    module: "topics",
    idHeader: "Topic ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Pillar", field: "pillar" },
      { header: "Topic", field: "topic" },
      { header: "Subtopic", field: "subtopic" },
      { header: "Central Question", field: "centralQuestion" },
      { header: "Learning Objective", field: "learningObjective" },
      { header: "Qur'an Anchor", field: "quranAnchor" },
      { header: "Hadith Anchor", field: "hadithAnchor" },
      { header: "Historical Seed", field: "historicalSeed" },
      { header: "Historical Seed Level", field: "historicalSeedLevel" },
      { header: "Sensitivity", field: "sensitivity" },
      { header: "Priority", field: "priority" },
      { header: "Research Status", field: "researchStatus" },
      { header: "Next Action", field: "nextAction" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "04_Source_Library",
    module: "sources",
    idHeader: "Source ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Source Type", field: "sourceType" },
      { header: "Title", field: "title" },
      { header: "Author / Collection", field: "authorOrCollection" },
      { header: "Scope", field: "scope" },
      { header: "Reliability Use", field: "reliabilityUse" },
      { header: "Location / URL", field: "locationOrUrl" },
      { header: "Acquired?", field: "acquired" },
      { header: "Reviewed?", field: "reviewed" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "05_Source_Notes",
    module: "sourceNotes",
    idHeader: "Note ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Source ID", field: "sourceId", rel: { table: "sources" } },
      { header: "Topic ID", field: "topicId", rel: { table: "topics" } },
      { header: "Citation / Locator", field: "citationLocator" },
      { header: "Note Type", field: "noteType" },
      { header: "Summary", field: "summary" },
      { header: "Direct Quote?", field: "isDirectQuote" },
      { header: "Quote / Extract", field: "quoteOrExtract" },
      { header: "Interpretation or Application", field: "interpretationOrApplication" },
      { header: "Confidence", field: "confidence" },
      { header: "Scholar Review Needed?", field: "scholarReviewNeeded" },
      { header: "Created", field: "createdDate" },
      { header: "Tags", field: "tags" },
    ],
  },
  {
    sheet: "06_Quran_Index",
    module: "quranIndex",
    idHeader: "Quran ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Surah", field: "surah" },
      { header: "Ayah Range", field: "ayahRange" },
      { header: "Arabic / Translation Note", field: "arabicOrTranslationNote" },
      { header: "Pillar", field: "pillar" },
      { header: "Topic ID", field: "topicId", rel: { table: "topics" } },
      { header: "Use Case", field: "useCase" },
      { header: "Tafsir Reviewed?", field: "tafsirReviewed" },
      { header: "Tafsir Source", field: "tafsirSource" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "07_Hadith_Index",
    module: "hadithIndex",
    idHeader: "Hadith ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Collection", field: "collection" },
      { header: "Reference", field: "reference" },
      { header: "Topic ID", field: "topicId", rel: { table: "topics" } },
      { header: "Pillar", field: "pillar" },
      { header: "Summary", field: "summary" },
      { header: "Grading / Status", field: "gradingOrStatus" },
      { header: "Primary URL", field: "primaryUrl" },
      { header: "Commentary Needed?", field: "commentaryNeeded" },
      { header: "Scholar Review Needed?", field: "scholarReviewNeeded" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "08_Timeline",
    module: "timeline",
    idHeader: "Timeline ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Order", field: "order", int: true },
      { header: "Period / Approximation", field: "periodOrApproximation" },
      { header: "Event / Era", field: "eventOrEra" },
      { header: "Category", field: "category" },
      { header: "Related Topic ID", field: "topicId", rel: { table: "topics" } },
      { header: "What Revelation Establishes", field: "revelationEstablished" },
      { header: "Historical Context", field: "historicalContext" },
      { header: "Confidence", field: "confidence" },
      { header: "Historical Seed Level", field: "historicalSeedLevel" },
      { header: "Content Use", field: "contentUse" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "09_Entities",
    module: "entities",
    idHeader: "Entity ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Entity Type", field: "entityType" },
      { header: "Name", field: "name" },
      { header: "Tradition / Context", field: "traditionOrContext" },
      { header: "Related Topic IDs", field: "relatedTopicIds", rel: { table: "topics", multi: true } },
      { header: "Primary Sources", field: "primarySources" },
      { header: "Research Notes", field: "researchNotes" },
      { header: "Sensitivity", field: "sensitivity" },
      { header: "Status", field: "status" },
    ],
  },
  {
    sheet: "10_Religions_Cultures",
    module: "religionsCultures",
    idHeader: "Tradition ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Tradition / Culture", field: "traditionOrCulture" },
      { header: "Research Question", field: "researchQuestion" },
      { header: "View of Supreme Reality / Creator", field: "viewOfSupremeReality" },
      { header: "Primary Sources to Consult", field: "primarySourcesToConsult" },
      { header: "Islamic Lens Topic IDs", field: "islamicLensTopicIds", rel: { table: "topics", multi: true } },
      { header: "Historical Period", field: "historicalPeriod" },
      { header: "Research Status", field: "researchStatus" },
      { header: "Sensitivity", field: "sensitivity" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "14_Publications",
    module: "publications",
    idHeader: "Publication ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Type", field: "type" },
      { header: "Title", field: "title" },
      { header: "Source Assets", field: "sourceAssets" },
      { header: "Status", field: "status" },
      { header: "Target Date", field: "targetDate" },
      { header: "Published Date", field: "publishedDate" },
      { header: "URL / Location", field: "urlOrLocation" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "15_Research_Queue",
    module: "researchQueue",
    idHeader: "Research ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Topic ID", field: "topicId", rel: { table: "topics" } },
      { header: "Question", field: "question" },
      { header: "Why It Matters", field: "whyItMatters" },
      { header: "Priority", field: "priority" },
      { header: "Status", field: "status" },
      { header: "Assigned To", field: "assignedTo" },
      { header: "Source Targets", field: "sourceTargets" },
      { header: "Scholar Question?", field: "scholarQuestion" },
      { header: "Due Date", field: "dueDate" },
      { header: "Outcome", field: "outcome" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "16_Claims_Register",
    module: "claims",
    idHeader: "Claim ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Topic ID", field: "topicId", rel: { table: "topics" } },
      { header: "Claim", field: "claim" },
      { header: "Claim Type", field: "claimType" },
      { header: "Source IDs", field: "sourceIds", rel: { table: "sources", multi: true } },
      { header: "Citation Locators", field: "citationLocators" },
      { header: "Confidence", field: "confidence" },
      { header: "Sensitivity", field: "sensitivity" },
      { header: "Scholar Review Status", field: "scholarReviewStatus" },
      { header: "Allowed Public Wording", field: "allowedPublicWording" },
      { header: "Do Not Say", field: "doNotSay" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "17_Decision_Log",
    module: "decisions",
    idHeader: "Decision ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Date", field: "date" },
      { header: "Decision", field: "decision" },
      { header: "Reason", field: "reason" },
      { header: "Compass / Taqwa Check", field: "compassOrTaqwaCheck" },
      { header: "What Is Preserved", field: "whatIsPreserved" },
      { header: "What Is Deferred or Rejected", field: "whatIsDeferredOrRejected" },
      { header: "Review Date", field: "reviewDate" },
      { header: "Status", field: "status" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "18_Weekly_Reviews",
    module: "weeklyReviews",
    idHeader: "Review ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Week Start", field: "weekStart" },
      { header: "Primary Learning Topic", field: "primaryLearningTopic" },
      { header: "What I Studied", field: "whatIStudied" },
      { header: "Weekly Output", field: "weeklyOutput" },
      { header: "Application Change", field: "applicationChange" },
      { header: "Character Check", field: "characterCheck" },
      { header: "Questions for Scholar", field: "questionsForScholar" },
      { header: "Next Week Topic", field: "nextWeekTopic" },
      { header: "Research Queue Updates", field: "researchQueueUpdates" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "19_104_Week_Roadmap",
    module: "roadmap",
    keyStrategy: "roadmapWeek",
    columns: [
      { header: "Week", field: "week", int: true },
      { header: "Phase", field: "phase" },
      { header: "Primary Pillar", field: "primaryPillar" },
      { header: "Weekly Topic", field: "weeklyTopic" },
      { header: "Learning Output", field: "learningOutput" },
      { header: "Shorts Target", field: "shortsTarget" },
      { header: "Longform Seed", field: "longformSeed" },
      { header: "Historical Seed", field: "historicalSeed" },
      { header: "Scholar Review?", field: "scholarReview" },
      { header: "Status", field: "status" },
    ],
  },
  {
    sheet: "21_Glossary",
    module: "glossary",
    idHeader: "Glossary ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Term", field: "term" },
      { header: "Arabic / Transliteration", field: "arabicOrTransliteration" },
      { header: "Category", field: "category" },
      { header: "Working Definition", field: "workingDefinition" },
      { header: "Primary Topic ID", field: "primaryTopicId", rel: { table: "topics" } },
      { header: "Source Needed?", field: "sourceNeeded" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "22_Content_Templates",
    module: "contentTemplates",
    idHeader: "Template ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Format", field: "format" },
      { header: "Template Name", field: "templateName" },
      { header: "Use When", field: "useWhen" },
      { header: "Structure", field: "structure" },
      { header: "Required Evidence", field: "requiredEvidence" },
      { header: "Historical Seed Rule", field: "historicalSeedRule" },
      { header: "CTA Style", field: "ctaStyle" },
      { header: "Notes", field: "notes" },
    ],
  },
];

/**
 * The former Content Ideas / Shorts / Long-Form sheets. Since the Studio uplift
 * (DL-009) these no longer map 1:1 to a table — they are merged and transformed
 * into the unified `videos` table by a dedicated importer step (see
 * `importVideoSheets`), not the generic engine. Field names here are the SOURCE
 * shapes the video builders expect; `kind` selects the builder.
 */
export type VideoSheetMap = SheetMap & { kind: "idea" | "short" | "longform" };

export const VIDEO_SHEET_MAPS: VideoSheetMap[] = [
  {
    sheet: "11_Content_Ideas",
    kind: "idea",
    module: "videos",
    idHeader: "Idea ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Pillar", field: "pillar" },
      { header: "Topic ID", field: "topicId" },
      { header: "Working Title", field: "workingTitle" },
      { header: "Hook", field: "hook" },
      { header: "Core Takeaway", field: "coreTakeaway" },
      { header: "Historical Seed", field: "historicalSeed" },
      { header: "Seed Level", field: "seedLevel" },
      { header: "Format", field: "format" },
      { header: "Audience Level", field: "audienceLevel" },
      { header: "Priority", field: "priority" },
      { header: "Research Status", field: "researchStatus" },
      { header: "Content Status", field: "contentStatus" },
      { header: "CTA", field: "callToAction" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "12_Shorts_Pipeline",
    kind: "short",
    module: "videos",
    idHeader: "Short ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Idea ID", field: "ideaId" },
      { header: "Topic ID", field: "topicId" },
      { header: "Title", field: "title" },
      { header: "Platform", field: "platform" },
      { header: "Script Status", field: "scriptStatus" },
      { header: "Research Status", field: "researchStatus" },
      { header: "Scholar Review?", field: "scholarReview" },
      { header: "Record Date", field: "recordDate" },
      { header: "Publish Date", field: "publishDate" },
      { header: "Published URL", field: "publishedUrl" },
      { header: "Views", field: "views", int: true },
      { header: "Saves", field: "saves", int: true },
      { header: "Shares", field: "shares", int: true },
      { header: "Comments", field: "comments", int: true },
      { header: "Repurpose Next?", field: "repurposeNext" },
      { header: "Notes", field: "notes" },
    ],
  },
  {
    sheet: "13_Longform_Pipeline",
    kind: "longform",
    module: "videos",
    idHeader: "Longform ID",
    keyStrategy: "externalId",
    columns: [
      { header: "Topic ID", field: "topicId" },
      { header: "Working Title", field: "workingTitle" },
      { header: "Purpose", field: "purpose" },
      { header: "Primary Sources", field: "primarySources" },
      { header: "Outline Status", field: "outlineStatus" },
      { header: "Research Status", field: "researchStatus" },
      { header: "Scholar Review?", field: "scholarReview" },
      { header: "Target Length", field: "targetLength" },
      { header: "Publish Date", field: "publishDate" },
      { header: "Published URL", field: "publishedUrl" },
      { header: "Related Shorts", field: "relatedShortIds" },
      { header: "Notes", field: "notes" },
    ],
  },
];

/** Sheets that are orientation/summary only — never imported as data. */
export const REFERENCE_ONLY_SHEETS = ["00_START_HERE", "01_Dashboard"];
