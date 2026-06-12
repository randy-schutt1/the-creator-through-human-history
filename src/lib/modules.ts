/**
 * Declarative module registry — drives generic list tables, detail pages, and
 * create/edit forms across the platform. Bespoke views (dashboard, topic detail
 * tabs, claims risk, kanban, timeline, roadmap) layer on top of this data.
 */
import type { ModuleKey } from "@/server/schema";

export type FieldKind =
  | "text"
  | "textarea"
  | "arabic"
  | "number"
  | "date"
  | "url"
  | "lookup"
  | "select"
  | "relation"
  | "readonly";

export type Field = {
  name: string;
  label: string;
  kind: FieldKind;
  lookup?: string; // lookup category for kind:"lookup"
  options?: string[]; // inline options for kind:"select"
  rel?: { module: ModuleKey; multi?: boolean };
  help?: string;
  span2?: boolean; // full-width in the form grid
  badge?: boolean; // render as a tone badge in detail/list
};

export type ModuleConfig = {
  key: ModuleKey;
  route: string;
  title: string;
  singular: string;
  arabic?: string;
  description?: string;
  titleField: string;
  subtitleField?: string;
  searchKeys: string[];
  columns: string[];
  facets?: { field: string; lookup?: string }[];
  fields: Field[];
};

const YESNO = ["Yes", "No"];

export const MODULES: Partial<Record<ModuleKey, ModuleConfig>> = {
  topics: {
    key: "topics",
    route: "/topics",
    title: "Topics",
    singular: "Topic",
    description:
      "The master registry of subjects to study and teach. Keep Tawhid central; let learning govern distribution.",
    titleField: "topic",
    subtitleField: "subtopic",
    searchKeys: ["topic", "subtopic", "centralQuestion", "externalId", "pillar"],
    columns: ["externalId", "topic", "pillar", "priority", "researchStatus", "historicalSeedLevel", "sensitivity"],
    facets: [
      { field: "pillar", lookup: "Pillar" },
      { field: "priority", lookup: "Priority" },
      { field: "researchStatus", lookup: "Research Status" },
      { field: "sensitivity", lookup: "Claim Sensitivity" },
      { field: "historicalSeedLevel", lookup: "Historical Seed Level" },
    ],
    fields: [
      { name: "pillar", label: "Pillar", kind: "lookup", lookup: "Pillar", badge: true },
      { name: "topic", label: "Topic", kind: "text", span2: true },
      { name: "subtopic", label: "Subtopic", kind: "text" },
      { name: "priority", label: "Priority", kind: "lookup", lookup: "Priority", badge: true },
      { name: "centralQuestion", label: "Central question", kind: "textarea", span2: true, help: "The single question this topic answers." },
      { name: "learningObjective", label: "Learning objective", kind: "textarea", span2: true },
      { name: "quranAnchor", label: "Qur'an anchor", kind: "text" },
      { name: "hadithAnchor", label: "Hadith anchor", kind: "text" },
      { name: "historicalSeed", label: "Historical seed", kind: "textarea", span2: true, help: "How (lightly) this connects to human history." },
      { name: "historicalSeedLevel", label: "Historical seed level", kind: "lookup", lookup: "Historical Seed Level", badge: true },
      { name: "sensitivity", label: "Sensitivity", kind: "lookup", lookup: "Claim Sensitivity", badge: true },
      { name: "researchStatus", label: "Research status", kind: "lookup", lookup: "Research Status", badge: true },
      { name: "nextAction", label: "Next action", kind: "textarea", span2: true },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  sources: {
    key: "sources",
    route: "/sources",
    title: "Source Library",
    singular: "Source",
    description: "Books, PDFs, websites, lectures, and collections. Track reliability and review status.",
    titleField: "title",
    subtitleField: "authorOrCollection",
    searchKeys: ["title", "authorOrCollection", "sourceType", "scope", "externalId"],
    columns: ["externalId", "title", "sourceType", "authorOrCollection", "reviewed", "acquired"],
    facets: [
      { field: "sourceType", lookup: "Source Type" },
      { field: "reviewed" },
      { field: "acquired" },
    ],
    fields: [
      { name: "title", label: "Title", kind: "text", span2: true },
      { name: "sourceType", label: "Source type", kind: "lookup", lookup: "Source Type", badge: true },
      { name: "authorOrCollection", label: "Author / collection", kind: "text" },
      { name: "scope", label: "Scope", kind: "textarea", span2: true },
      { name: "reliabilityUse", label: "Reliability / use", kind: "textarea", span2: true, help: "How this source may responsibly be used." },
      { name: "locationOrUrl", label: "Location / URL", kind: "url", span2: true },
      { name: "acquired", label: "Acquired?", kind: "select", options: YESNO },
      { name: "reviewed", label: "Reviewed?", kind: "select", options: YESNO },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  sourceNotes: {
    key: "sourceNotes",
    route: "/notes",
    title: "Source Notes",
    singular: "Source Note",
    description: "Atomic research notes tied to a source and topic, with confidence and review flags. Arabic is preserved.",
    titleField: "summary",
    searchKeys: ["summary", "quoteOrExtract", "citationLocator", "tags", "externalId"],
    columns: ["externalId", "summary", "noteType", "confidence", "isDirectQuote", "scholarReviewNeeded"],
    facets: [
      { field: "confidence", lookup: "Confidence" },
      { field: "noteType" },
      { field: "scholarReviewNeeded" },
    ],
    fields: [
      { name: "sourceId", label: "Source", kind: "relation", rel: { module: "sources" } },
      { name: "topicId", label: "Topic", kind: "relation", rel: { module: "topics" } },
      { name: "noteType", label: "Note type", kind: "select", options: ["Summary", "Direct Quote", "Interpretation", "Application"] },
      { name: "citationLocator", label: "Citation / locator", kind: "text", help: "Page, chapter, ayah, or hadith number. Required for direct quotes." },
      { name: "summary", label: "Summary", kind: "textarea", span2: true },
      { name: "isDirectQuote", label: "Direct quote?", kind: "select", options: YESNO },
      { name: "quoteOrExtract", label: "Quote / extract", kind: "arabic", span2: true, help: "Exact wording. Arabic is preserved and selectable." },
      { name: "interpretationOrApplication", label: "Interpretation / application", kind: "textarea", span2: true },
      { name: "confidence", label: "Confidence", kind: "lookup", lookup: "Confidence", badge: true },
      { name: "scholarReviewNeeded", label: "Scholar review needed?", kind: "select", options: YESNO },
      { name: "tags", label: "Tags", kind: "text", span2: true },
    ],
  },

  quranIndex: {
    key: "quranIndex",
    route: "/quran",
    title: "Qur'an Index",
    singular: "Qur'an Anchor",
    arabic: "القرآن",
    description: "Ayah-level anchors organized by topic and use case. Qur'an text is never auto-filled from the internet.",
    titleField: "surah",
    subtitleField: "ayahRange",
    searchKeys: ["surah", "ayahRange", "useCase", "pillar", "externalId"],
    columns: ["externalId", "surah", "ayahRange", "pillar", "useCase", "tafsirReviewed"],
    facets: [
      { field: "pillar", lookup: "Pillar" },
      { field: "tafsirReviewed" },
    ],
    fields: [
      { name: "surah", label: "Surah", kind: "text" },
      { name: "ayahRange", label: "Ayah range", kind: "text" },
      { name: "arabicOrTranslationNote", label: "Arabic / translation note", kind: "arabic", span2: true, help: "Optional. Do not paste full translations unless you have verified them." },
      { name: "pillar", label: "Pillar", kind: "lookup", lookup: "Pillar", badge: true },
      { name: "topicId", label: "Topic", kind: "relation", rel: { module: "topics" } },
      { name: "useCase", label: "Use case", kind: "textarea", span2: true },
      { name: "tafsirReviewed", label: "Tafsir reviewed?", kind: "select", options: YESNO },
      { name: "tafsirSource", label: "Tafsir source", kind: "text" },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  hadithIndex: {
    key: "hadithIndex",
    route: "/hadith",
    title: "Hadith Index",
    singular: "Hadith Anchor",
    arabic: "الحديث",
    description: "Hadith-level anchors by collection, grading, and topic. Grading is never fabricated.",
    titleField: "reference",
    subtitleField: "collection",
    searchKeys: ["reference", "collection", "summary", "pillar", "externalId"],
    columns: ["externalId", "collection", "reference", "pillar", "gradingOrStatus", "scholarReviewNeeded"],
    facets: [
      { field: "collection" },
      { field: "pillar", lookup: "Pillar" },
      { field: "scholarReviewNeeded" },
    ],
    fields: [
      { name: "collection", label: "Collection", kind: "text" },
      { name: "reference", label: "Reference", kind: "text", help: "e.g. Bukhari 1, Muslim 8. Do not invent references." },
      { name: "topicId", label: "Topic", kind: "relation", rel: { module: "topics" } },
      { name: "pillar", label: "Pillar", kind: "lookup", lookup: "Pillar", badge: true },
      { name: "summary", label: "Summary", kind: "textarea", span2: true },
      { name: "gradingOrStatus", label: "Grading / status", kind: "text", help: "Only record a grading you can cite." },
      { name: "primaryUrl", label: "Primary URL", kind: "url", span2: true },
      { name: "commentaryNeeded", label: "Commentary needed?", kind: "select", options: YESNO },
      { name: "scholarReviewNeeded", label: "Scholar review needed?", kind: "select", options: YESNO },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  researchQueue: {
    key: "researchQueue",
    route: "/research",
    title: "Research Queue",
    singular: "Research Question",
    description: "Open questions requiring study, evidence, or scholar review.",
    titleField: "question",
    searchKeys: ["question", "whyItMatters", "outcome", "externalId"],
    columns: ["externalId", "question", "priority", "status", "scholarQuestion", "dueDate"],
    facets: [
      { field: "status" },
      { field: "priority", lookup: "Priority" },
      { field: "scholarQuestion" },
    ],
    fields: [
      { name: "question", label: "Question", kind: "textarea", span2: true },
      { name: "topicId", label: "Topic", kind: "relation", rel: { module: "topics" } },
      { name: "whyItMatters", label: "Why it matters", kind: "textarea", span2: true },
      { name: "priority", label: "Priority", kind: "lookup", lookup: "Priority", badge: true },
      { name: "status", label: "Status", kind: "select", options: ["Backlog", "Next Up", "In Research", "Awaiting Scholar", "Complete", "Deferred"], badge: true },
      { name: "assignedTo", label: "Assigned to", kind: "text" },
      { name: "sourceTargets", label: "Source targets", kind: "textarea", span2: true },
      { name: "scholarQuestion", label: "Scholar question?", kind: "select", options: YESNO },
      { name: "dueDate", label: "Due date", kind: "date" },
      { name: "outcome", label: "Outcome", kind: "textarea", span2: true },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  claims: {
    key: "claims",
    route: "/claims",
    title: "Claims Register",
    singular: "Claim",
    description:
      "The most important safeguard: what may be said publicly, how confidently, and what must not be said.",
    titleField: "claim",
    searchKeys: ["claim", "claimType", "allowedPublicWording", "externalId"],
    columns: ["externalId", "claim", "claimType", "confidence", "sensitivity", "scholarReviewStatus"],
    facets: [
      { field: "confidence", lookup: "Confidence" },
      { field: "sensitivity", lookup: "Claim Sensitivity" },
      { field: "scholarReviewStatus", lookup: "Scholar Review Status" },
      { field: "claimType" },
    ],
    fields: [
      { name: "claim", label: "Claim", kind: "textarea", span2: true },
      { name: "topicId", label: "Topic", kind: "relation", rel: { module: "topics" } },
      { name: "claimType", label: "Claim type", kind: "select", options: ["Doctrinal", "Historical", "Comparative", "Interpretive", "Methodological"] },
      { name: "sourceIds", label: "Sources", kind: "relation", rel: { module: "sources", multi: true } },
      { name: "citationLocators", label: "Citation locators", kind: "textarea", span2: true },
      { name: "confidence", label: "Confidence", kind: "lookup", lookup: "Confidence", badge: true },
      { name: "sensitivity", label: "Sensitivity", kind: "lookup", lookup: "Claim Sensitivity", badge: true },
      { name: "scholarReviewStatus", label: "Scholar review status", kind: "lookup", lookup: "Scholar Review Status", badge: true },
      { name: "allowedPublicWording", label: "Allowed public wording", kind: "textarea", span2: true, help: "The exact phrasing safe to publish." },
      { name: "doNotSay", label: "Do NOT say", kind: "textarea", span2: true, help: "Wording that would overstate or mislead. Never publish this." },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },
  // ── History layer (Phase 4) ────────────────────────────────────────────────
  entities: {
    key: "entities",
    route: "/entities",
    title: "Entities",
    singular: "Entity",
    description: "Prophets, scholars, figures, civilizations, locations, texts, and concepts that recur across the work.",
    titleField: "name",
    subtitleField: "entityType",
    searchKeys: ["name", "entityType", "traditionOrContext", "researchNotes", "externalId"],
    columns: ["externalId", "name", "entityType", "traditionOrContext", "sensitivity", "status"],
    facets: [
      { field: "entityType" },
      { field: "sensitivity", lookup: "Claim Sensitivity" },
      { field: "status" },
    ],
    fields: [
      { name: "name", label: "Name", kind: "text", span2: true },
      { name: "entityType", label: "Entity type", kind: "select", options: ["Prophet", "Scholar", "Historical Figure", "Civilization", "Location", "Text", "Concept"], badge: true },
      { name: "traditionOrContext", label: "Tradition / context", kind: "text" },
      { name: "relatedTopicIds", label: "Related topics", kind: "relation", rel: { module: "topics", multi: true } },
      { name: "primarySources", label: "Primary sources", kind: "textarea", span2: true },
      { name: "researchNotes", label: "Research notes", kind: "textarea", span2: true },
      { name: "sensitivity", label: "Sensitivity", kind: "lookup", lookup: "Claim Sensitivity", badge: true },
      { name: "status", label: "Status", kind: "lookup", lookup: "Research Status", badge: true },
    ],
  },

  religionsCultures: {
    key: "religionsCultures",
    route: "/religions",
    title: "Religions & Cultures",
    singular: "Tradition",
    description: "A controlled queue for later comparative study. Record what a source states before adding interpretation.",
    titleField: "traditionOrCulture",
    subtitleField: "historicalPeriod",
    searchKeys: ["traditionOrCulture", "researchQuestion", "viewOfSupremeReality", "notes", "externalId"],
    columns: ["externalId", "traditionOrCulture", "historicalPeriod", "researchStatus", "sensitivity"],
    facets: [
      { field: "traditionOrCulture", lookup: "Religion Tradition" },
      { field: "researchStatus", lookup: "Research Status" },
      { field: "sensitivity", lookup: "Claim Sensitivity" },
    ],
    fields: [
      { name: "traditionOrCulture", label: "Tradition / culture", kind: "lookup", lookup: "Religion Tradition", badge: true, span2: true },
      { name: "researchQuestion", label: "Research question", kind: "textarea", span2: true },
      { name: "viewOfSupremeReality", label: "View of the Supreme Reality / Creator", kind: "textarea", span2: true, help: "Record the tradition's own stated view before any Islamic-lens commentary." },
      { name: "primarySourcesToConsult", label: "Primary sources to consult", kind: "textarea", span2: true },
      { name: "islamicLensTopicIds", label: "Islamic-lens topics", kind: "relation", rel: { module: "topics", multi: true } },
      { name: "historicalPeriod", label: "Historical period", kind: "text" },
      { name: "researchStatus", label: "Research status", kind: "lookup", lookup: "Research Status", badge: true },
      { name: "sensitivity", label: "Sensitivity", kind: "lookup", lookup: "Claim Sensitivity", badge: true },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  timeline: {
    key: "timeline",
    route: "/timeline",
    title: "Timeline",
    singular: "Timeline Event",
    description: "Prophetic and historical chronology. Revelation-established material is kept visibly distinct from historical context.",
    titleField: "eventOrEra",
    subtitleField: "periodOrApproximation",
    searchKeys: ["eventOrEra", "periodOrApproximation", "revelationEstablished", "historicalContext", "category", "externalId"],
    columns: ["order", "eventOrEra", "periodOrApproximation", "category", "confidence", "historicalSeedLevel"],
    facets: [
      { field: "category" },
      { field: "confidence", lookup: "Confidence" },
      { field: "historicalSeedLevel", lookup: "Historical Seed Level" },
    ],
    fields: [
      { name: "order", label: "Order", kind: "number" },
      { name: "eventOrEra", label: "Event / era", kind: "text", span2: true },
      { name: "periodOrApproximation", label: "Period / approximation", kind: "text", help: "State approximations honestly — never present a speculative date as certain." },
      { name: "category", label: "Category", kind: "select", options: ["Prophetic History", "Revelation", "Civilization", "Religion / Culture", "Modern", "Other"], badge: true },
      { name: "topicId", label: "Topic", kind: "relation", rel: { module: "topics" } },
      { name: "revelationEstablished", label: "What revelation establishes", kind: "textarea", span2: true, help: "Only what the Qur'an/authentic Sunnah clearly establishes." },
      { name: "historicalContext", label: "Historical context", kind: "textarea", span2: true, help: "Separate from revelation; cite where possible." },
      { name: "confidence", label: "Confidence", kind: "lookup", lookup: "Confidence", badge: true },
      { name: "historicalSeedLevel", label: "Historical seed level", kind: "lookup", lookup: "Historical Seed Level", badge: true },
      { name: "contentUse", label: "Content use", kind: "textarea", span2: true },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },
  // ── Distribution layer (Phase 5) ───────────────────────────────────────────
  contentIdeas: {
    key: "contentIdeas",
    route: "/ideas",
    title: "Content Ideas",
    singular: "Content Idea",
    description: "Working titles, hooks, and takeaways. Foundational teaching comes before advanced comparison.",
    titleField: "workingTitle",
    searchKeys: ["workingTitle", "hook", "coreTakeaway", "pillar", "externalId"],
    columns: ["externalId", "workingTitle", "pillar", "format", "priority", "contentStatus", "seedLevel"],
    facets: [
      { field: "pillar", lookup: "Pillar" },
      { field: "format", lookup: "Content Format" },
      { field: "contentStatus", lookup: "Content Status" },
      { field: "priority", lookup: "Priority" },
      { field: "seedLevel", lookup: "Historical Seed Level" },
    ],
    fields: [
      { name: "workingTitle", label: "Working title", kind: "text", span2: true },
      { name: "pillar", label: "Pillar", kind: "lookup", lookup: "Pillar", badge: true },
      { name: "topicId", label: "Topic", kind: "relation", rel: { module: "topics" } },
      { name: "hook", label: "Hook", kind: "textarea", span2: true },
      { name: "coreTakeaway", label: "Core takeaway", kind: "textarea", span2: true },
      { name: "historicalSeed", label: "Historical seed", kind: "textarea", span2: true },
      { name: "seedLevel", label: "Seed level", kind: "lookup", lookup: "Historical Seed Level", badge: true },
      { name: "format", label: "Format", kind: "lookup", lookup: "Content Format", badge: true },
      { name: "audienceLevel", label: "Audience level", kind: "select", options: ["Foundational", "Intermediate", "Advanced"] },
      { name: "priority", label: "Priority", kind: "lookup", lookup: "Priority", badge: true },
      { name: "researchStatus", label: "Research status", kind: "lookup", lookup: "Research Status", badge: true },
      { name: "contentStatus", label: "Content status", kind: "lookup", lookup: "Content Status", badge: true },
      { name: "callToAction", label: "Call to action", kind: "textarea", span2: true },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  shorts: {
    key: "shorts",
    route: "/shorts",
    title: "Shorts Pipeline",
    singular: "Short",
    description: "Short-form production pipeline, idea to published.",
    titleField: "title",
    searchKeys: ["title", "platform", "notes", "externalId"],
    columns: ["externalId", "title", "platform", "scriptStatus", "researchStatus", "scholarReview"],
    facets: [
      { field: "scriptStatus" },
      { field: "platform", lookup: "Platform" },
      { field: "researchStatus", lookup: "Research Status" },
    ],
    fields: [
      { name: "title", label: "Title", kind: "text", span2: true },
      { name: "ideaId", label: "Content idea", kind: "relation", rel: { module: "contentIdeas" } },
      { name: "topicId", label: "Topic", kind: "relation", rel: { module: "topics" } },
      { name: "platform", label: "Platform", kind: "lookup", lookup: "Platform", badge: true },
      { name: "scriptStatus", label: "Stage", kind: "select", options: ["Idea", "Researching", "Ready to Script", "Scripted", "Ready to Record", "Recorded", "Editing", "Ready to Publish", "Published", "Repurpose"], badge: true },
      { name: "researchStatus", label: "Research status", kind: "lookup", lookup: "Research Status", badge: true },
      { name: "scholarReview", label: "Scholar review", kind: "lookup", lookup: "Scholar Review Status", badge: true },
      { name: "recordDate", label: "Record date", kind: "date" },
      { name: "publishDate", label: "Publish date", kind: "date" },
      { name: "publishedUrl", label: "Published URL", kind: "url", span2: true },
      { name: "views", label: "Views", kind: "number" },
      { name: "saves", label: "Saves", kind: "number" },
      { name: "shares", label: "Shares", kind: "number" },
      { name: "comments", label: "Comments", kind: "number" },
      { name: "repurposeNext", label: "Repurpose next?", kind: "select", options: YESNO },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  longform: {
    key: "longform",
    route: "/longform",
    title: "Long-Form Pipeline",
    singular: "Long-Form Video",
    description: "Deeper videos and lectures, seed to published. Link related shorts.",
    titleField: "workingTitle",
    searchKeys: ["workingTitle", "purpose", "notes", "externalId"],
    columns: ["externalId", "workingTitle", "outlineStatus", "researchStatus", "scholarReview", "targetLength"],
    facets: [
      { field: "outlineStatus" },
      { field: "researchStatus", lookup: "Research Status" },
    ],
    fields: [
      { name: "workingTitle", label: "Working title", kind: "text", span2: true },
      { name: "topicId", label: "Topic", kind: "relation", rel: { module: "topics" } },
      { name: "purpose", label: "Purpose", kind: "textarea", span2: true },
      { name: "primarySources", label: "Primary sources", kind: "textarea", span2: true },
      { name: "outlineStatus", label: "Stage", kind: "select", options: ["Seed", "Researching", "Outline", "Script", "Record", "Edit", "Review", "Publish", "Repurpose"], badge: true },
      { name: "researchStatus", label: "Research status", kind: "lookup", lookup: "Research Status", badge: true },
      { name: "scholarReview", label: "Scholar review", kind: "lookup", lookup: "Scholar Review Status", badge: true },
      { name: "targetLength", label: "Target length", kind: "text" },
      { name: "publishDate", label: "Publish date", kind: "date" },
      { name: "publishedUrl", label: "Published URL", kind: "url", span2: true },
      { name: "relatedShortIds", label: "Related shorts", kind: "relation", rel: { module: "shorts", multi: true } },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  videos: {
    key: "videos",
    route: "/studio/videos",
    title: "Videos",
    singular: "Video",
    description:
      "The unified video-production registry — every short and long-form piece, idea to posted, with script, references, and dates on one card.",
    titleField: "title",
    searchKeys: ["title", "hook", "coreTakeaway", "script", "externalId"],
    columns: ["externalId", "title", "format", "stage", "pillar", "priority", "recordDate", "publishDate"],
    facets: [
      { field: "format", lookup: "Video Format" },
      { field: "stage", lookup: "Video Stage" },
      { field: "pillar", lookup: "Pillar" },
      { field: "priority", lookup: "Priority" },
      { field: "scholarReview", lookup: "Scholar Review Status" },
    ],
    fields: [
      { name: "title", label: "Title", kind: "text", span2: true },
      { name: "format", label: "Format", kind: "lookup", lookup: "Video Format", badge: true },
      { name: "stage", label: "Stage", kind: "lookup", lookup: "Video Stage", badge: true },
      { name: "topicId", label: "Topic", kind: "relation", rel: { module: "topics" } },
      { name: "pillar", label: "Pillar", kind: "lookup", lookup: "Pillar", badge: true },
      { name: "priority", label: "Priority", kind: "lookup", lookup: "Priority", badge: true },
      { name: "hook", label: "Hook", kind: "textarea", span2: true },
      { name: "coreTakeaway", label: "Core takeaway", kind: "textarea", span2: true },
      { name: "script", label: "Script", kind: "textarea", span2: true, help: "Markdown script body — the centerpiece. The video card gives this a focused editor + teleprompter." },
      { name: "cta", label: "Call to action", kind: "textarea", span2: true },
      { name: "recordingNotes", label: "Recording notes", kind: "textarea", span2: true, help: "B-roll, visuals, setting." },
      { name: "altTitles", label: "Alternate titles", kind: "textarea", span2: true, help: "One per line." },
      { name: "audienceLevel", label: "Audience level", kind: "select", options: ["Foundational", "Intermediate", "Advanced"] },
      { name: "historicalSeedLevel", label: "Historical seed level", kind: "lookup", lookup: "Historical Seed Level", badge: true },
      { name: "scholarReview", label: "Scholar review", kind: "lookup", lookup: "Scholar Review Status", badge: true },
      { name: "platform", label: "Platform", kind: "lookup", lookup: "Platform", badge: true },
      { name: "recordDate", label: "Record date", kind: "date" },
      { name: "publishDate", label: "Publish date", kind: "date" },
      { name: "publishedUrl", label: "Published URL", kind: "url", span2: true },
      { name: "targetLength", label: "Target length", kind: "text" },
      { name: "purpose", label: "Purpose", kind: "textarea", span2: true },
      { name: "views", label: "Views", kind: "number" },
      { name: "saves", label: "Saves", kind: "number" },
      { name: "shares", label: "Shares", kind: "number" },
      { name: "comments", label: "Comments", kind: "number" },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  publications: {
    key: "publications",
    route: "/publications",
    title: "Publications",
    singular: "Publication",
    description: "Books, courses, essays, timelines, research papers, and platform assets.",
    titleField: "title",
    searchKeys: ["title", "type", "notes", "externalId"],
    columns: ["externalId", "title", "type", "status", "targetDate", "publishedDate"],
    facets: [
      { field: "type" },
      { field: "status" },
    ],
    fields: [
      { name: "title", label: "Title", kind: "text", span2: true },
      { name: "type", label: "Type", kind: "select", options: ["Book", "Course", "Essay", "Timeline", "Research Paper", "Platform Asset", "Curriculum Module"], badge: true },
      { name: "sourceAssets", label: "Source assets", kind: "textarea", span2: true },
      { name: "status", label: "Status", kind: "lookup", lookup: "Content Status", badge: true },
      { name: "targetDate", label: "Target date", kind: "date" },
      { name: "publishedDate", label: "Published date", kind: "date" },
      { name: "urlOrLocation", label: "URL / location", kind: "url", span2: true },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  contentTemplates: {
    key: "contentTemplates",
    route: "/templates",
    title: "Content Templates",
    singular: "Template",
    description: "Reusable distribution structures with required-evidence and historical-seed rules.",
    titleField: "templateName",
    subtitleField: "format",
    searchKeys: ["templateName", "useWhen", "structure", "externalId"],
    columns: ["externalId", "templateName", "format", "useWhen"],
    facets: [{ field: "format", lookup: "Content Format" }],
    fields: [
      { name: "templateName", label: "Template name", kind: "text", span2: true },
      { name: "format", label: "Format", kind: "lookup", lookup: "Content Format", badge: true },
      { name: "useWhen", label: "Use when", kind: "textarea", span2: true },
      { name: "structure", label: "Structure", kind: "textarea", span2: true },
      { name: "requiredEvidence", label: "Required evidence", kind: "textarea", span2: true },
      { name: "historicalSeedRule", label: "Historical seed rule", kind: "textarea", span2: true },
      { name: "ctaStyle", label: "CTA style", kind: "text", span2: true },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },
  // ── Reviews, roadmap & governance (Phase 6) ────────────────────────────────
  weeklyReviews: {
    key: "weeklyReviews",
    route: "/reviews",
    title: "Weekly Reviews",
    singular: "Weekly Review",
    description: "Learning output, application change, character check, and scholar questions — recorded each week.",
    titleField: "primaryLearningTopic",
    subtitleField: "weekStart",
    searchKeys: ["primaryLearningTopic", "whatIStudied", "weeklyOutput", "externalId"],
    columns: ["weekStart", "primaryLearningTopic", "weeklyOutput", "nextWeekTopic"],
    facets: [],
    fields: [
      { name: "weekStart", label: "Week starting", kind: "date" },
      { name: "primaryLearningTopic", label: "Primary learning topic", kind: "text" },
      { name: "whatIStudied", label: "What I studied", kind: "textarea", span2: true },
      { name: "weeklyOutput", label: "Weekly output", kind: "textarea", span2: true },
      { name: "applicationChange", label: "Application change", kind: "textarea", span2: true, help: "What changed in practice — knowledge that doesn't change action is incomplete." },
      { name: "characterCheck", label: "Character check", kind: "textarea", span2: true, help: "Did knowledge increase humility, or pride/argument? Recalibrate if needed." },
      { name: "questionsForScholar", label: "Questions for scholar", kind: "textarea", span2: true },
      { name: "nextWeekTopic", label: "Next week's topic", kind: "text" },
      { name: "researchQueueUpdates", label: "Research queue updates", kind: "textarea", span2: true },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  decisions: {
    key: "decisions",
    route: "/decisions",
    title: "Decision Log",
    singular: "Decision",
    description: "Material project decisions and their reasoning, with a compass / taqwa check.",
    titleField: "decision",
    subtitleField: "date",
    searchKeys: ["decision", "reason", "externalId"],
    columns: ["externalId", "date", "decision", "status", "reviewDate"],
    facets: [{ field: "status" }],
    fields: [
      { name: "date", label: "Date", kind: "date" },
      { name: "decision", label: "Decision", kind: "textarea", span2: true },
      { name: "reason", label: "Reason", kind: "textarea", span2: true },
      { name: "compassOrTaqwaCheck", label: "Compass / taqwa check", kind: "textarea", span2: true, help: "Does this serve making the Creator known, or personal recognition?" },
      { name: "whatIsPreserved", label: "What is preserved", kind: "textarea", span2: true },
      { name: "whatIsDeferredOrRejected", label: "What is deferred or rejected", kind: "textarea", span2: true },
      { name: "reviewDate", label: "Review date", kind: "date" },
      { name: "status", label: "Status", kind: "select", options: ["Active", "Superseded", "Revisit", "Closed"], badge: true },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  glossary: {
    key: "glossary",
    route: "/glossary",
    title: "Glossary",
    singular: "Term",
    description: "Working definitions of key terms, with Arabic and transliteration.",
    titleField: "term",
    subtitleField: "category",
    searchKeys: ["term", "arabicOrTransliteration", "workingDefinition", "category", "externalId"],
    columns: ["externalId", "term", "arabicOrTransliteration", "category", "sourceNeeded"],
    facets: [{ field: "category" }, { field: "sourceNeeded" }],
    fields: [
      { name: "term", label: "Term", kind: "text" },
      { name: "arabicOrTransliteration", label: "Arabic / transliteration", kind: "arabic" },
      { name: "category", label: "Category", kind: "text" },
      { name: "workingDefinition", label: "Working definition", kind: "textarea", span2: true, help: "A working definition is provisional — flag if a sourced definition is needed." },
      { name: "primaryTopicId", label: "Primary topic", kind: "relation", rel: { module: "topics" } },
      { name: "sourceNeeded", label: "Source needed?", kind: "select", options: YESNO },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  taxonomy: {
    key: "taxonomy",
    route: "/taxonomy",
    title: "Taxonomy",
    singular: "Taxonomy Entry",
    description: "The governing classification for doctrine, history, comparative study, and methodology.",
    titleField: "level3TopicFamily",
    subtitleField: "level2Category",
    searchKeys: ["level1Domain", "level2Category", "level3TopicFamily", "definition", "externalId"],
    columns: ["externalId", "level1Domain", "level2Category", "level3TopicFamily", "defaultHistoricalSeed"],
    facets: [{ field: "level1Domain" }, { field: "defaultHistoricalSeed", lookup: "Historical Seed Level" }],
    fields: [
      { name: "level1Domain", label: "Level 1 — Domain", kind: "text" },
      { name: "level2Category", label: "Level 2 — Category", kind: "text" },
      { name: "level3TopicFamily", label: "Level 3 — Topic family", kind: "text" },
      { name: "definition", label: "Definition", kind: "textarea", span2: true },
      { name: "examples", label: "Examples", kind: "textarea", span2: true },
      { name: "defaultHistoricalSeed", label: "Default historical seed", kind: "lookup", lookup: "Historical Seed Level", badge: true },
      { name: "notes", label: "Notes", kind: "textarea", span2: true },
    ],
  },

  roadmap: {
    key: "roadmap",
    route: "/roadmap",
    title: "104-Week Roadmap",
    singular: "Roadmap Week",
    description: "The two-year foundation roadmap with light historical weaving.",
    titleField: "weeklyTopic",
    searchKeys: ["weeklyTopic", "primaryPillar", "phase", "learningOutput"],
    columns: ["week", "phase", "primaryPillar", "weeklyTopic", "status"],
    facets: [
      { field: "primaryPillar", lookup: "Pillar" },
      { field: "phase" },
      { field: "status" },
    ],
    fields: [
      { name: "week", label: "Week", kind: "number" },
      { name: "phase", label: "Phase", kind: "text" },
      { name: "primaryPillar", label: "Primary pillar", kind: "lookup", lookup: "Pillar", badge: true },
      { name: "weeklyTopic", label: "Weekly topic", kind: "text", span2: true },
      { name: "learningOutput", label: "Learning output", kind: "textarea", span2: true },
      { name: "shortsTarget", label: "Shorts target", kind: "text" },
      { name: "longformSeed", label: "Long-form seed", kind: "textarea", span2: true },
      { name: "historicalSeed", label: "Historical seed", kind: "textarea", span2: true },
      { name: "comparativeLens", label: "Comparative lens", kind: "textarea", span2: true },
      { name: "futureBookChapter", label: "Future book chapter", kind: "text", span2: true },
      { name: "courseModule", label: "Course module", kind: "text" },
      { name: "scholarReview", label: "Scholar review?", kind: "select", options: YESNO },
      { name: "status", label: "Status", kind: "select", options: ["Not Started", "In Progress", "Complete"], badge: true },
    ],
  },
};

export function moduleConfig(key: ModuleKey): ModuleConfig | undefined {
  return MODULES[key];
}
