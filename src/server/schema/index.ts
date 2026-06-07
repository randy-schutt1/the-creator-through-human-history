/**
 * Drizzle schema — the 22 module tables (build prompt §10) + import_history.
 *
 * Conventions:
 *  - `id`         internal app-generated UUID, primary key, stable forever.
 *  - `externalId` the workbook's human ID (e.g. TOP-001); the upsert key on import.
 *  - Single-valued relations store the **internal UUID** (resolved on import).
 *  - Multi-valued relations store a JSON array of internal UUIDs as text.
 *  - Timestamps are ISO-8601 text (UTC) for clean SQLite↔Postgres portability.
 *
 * The dialect is SQLite (libsql). No SQLite-only types are used in business logic.
 */
import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

const ts = () => text("created_at").default(sql`(current_timestamp)`);

/** Columns every module row carries. */
const base = {
  id: text("id").primaryKey(),
  externalId: text("external_id"),
  createdAt: text("created_at").notNull().default(sql`(current_timestamp)`),
  updatedAt: text("updated_at").notNull().default(sql`(current_timestamp)`),
};

export const taxonomy = sqliteTable("taxonomy", {
  ...base,
  level1Domain: text("level1_domain"),
  level2Category: text("level2_category"),
  level3TopicFamily: text("level3_topic_family"),
  definition: text("definition"),
  examples: text("examples"),
  defaultHistoricalSeed: text("default_historical_seed"),
  notes: text("notes"),
});

export const topics = sqliteTable("topics", {
  ...base,
  pillar: text("pillar"),
  topic: text("topic"),
  subtopic: text("subtopic"),
  centralQuestion: text("central_question"),
  learningObjective: text("learning_objective"),
  quranAnchor: text("quran_anchor"),
  hadithAnchor: text("hadith_anchor"),
  historicalSeed: text("historical_seed"),
  historicalSeedLevel: text("historical_seed_level"),
  sensitivity: text("sensitivity"),
  priority: text("priority"),
  researchStatus: text("research_status"),
  nextAction: text("next_action"),
  notes: text("notes"),
  relatedTaxonomyId: text("related_taxonomy_id"),
});

export const sources = sqliteTable("sources", {
  ...base,
  sourceType: text("source_type"),
  title: text("title"),
  authorOrCollection: text("author_or_collection"),
  scope: text("scope"),
  reliabilityUse: text("reliability_use"),
  locationOrUrl: text("location_or_url"),
  acquired: text("acquired"),
  reviewed: text("reviewed"),
  notes: text("notes"),
});

export const sourceNotes = sqliteTable("source_notes", {
  ...base,
  sourceId: text("source_id"),
  topicId: text("topic_id"),
  citationLocator: text("citation_locator"),
  noteType: text("note_type"),
  summary: text("summary"),
  isDirectQuote: text("is_direct_quote"),
  quoteOrExtract: text("quote_or_extract"),
  interpretationOrApplication: text("interpretation_or_application"),
  confidence: text("confidence"),
  scholarReviewNeeded: text("scholar_review_needed"),
  createdDate: text("created_date"),
  tags: text("tags"),
});

export const quranIndex = sqliteTable("quran_index", {
  ...base,
  surah: text("surah"),
  ayahRange: text("ayah_range"),
  arabicOrTranslationNote: text("arabic_or_translation_note"),
  pillar: text("pillar"),
  topicId: text("topic_id"),
  useCase: text("use_case"),
  tafsirReviewed: text("tafsir_reviewed"),
  tafsirSource: text("tafsir_source"),
  notes: text("notes"),
});

export const hadithIndex = sqliteTable("hadith_index", {
  ...base,
  collection: text("collection"),
  reference: text("reference"),
  topicId: text("topic_id"),
  pillar: text("pillar"),
  summary: text("summary"),
  gradingOrStatus: text("grading_or_status"),
  primaryUrl: text("primary_url"),
  commentaryNeeded: text("commentary_needed"),
  scholarReviewNeeded: text("scholar_review_needed"),
  notes: text("notes"),
});

export const timeline = sqliteTable("timeline", {
  ...base,
  order: integer("order_index"),
  periodOrApproximation: text("period_or_approximation"),
  eventOrEra: text("event_or_era"),
  category: text("category"),
  topicId: text("topic_id"),
  revelationEstablished: text("revelation_established"),
  historicalContext: text("historical_context"),
  confidence: text("confidence"),
  historicalSeedLevel: text("historical_seed_level"),
  contentUse: text("content_use"),
  notes: text("notes"),
});

export const entities = sqliteTable("entities", {
  ...base,
  entityType: text("entity_type"),
  name: text("name"),
  traditionOrContext: text("tradition_or_context"),
  relatedTopicIds: text("related_topic_ids"), // JSON array of internal uuids
  primarySources: text("primary_sources"),
  researchNotes: text("research_notes"),
  sensitivity: text("sensitivity"),
  status: text("status"),
});

export const religionsCultures = sqliteTable("religions_cultures", {
  ...base,
  traditionOrCulture: text("tradition_or_culture"),
  researchQuestion: text("research_question"),
  viewOfSupremeReality: text("view_of_supreme_reality"),
  primarySourcesToConsult: text("primary_sources_to_consult"),
  islamicLensTopicIds: text("islamic_lens_topic_ids"), // JSON array
  historicalPeriod: text("historical_period"),
  researchStatus: text("research_status"),
  sensitivity: text("sensitivity"),
  notes: text("notes"),
});

export const contentIdeas = sqliteTable("content_ideas", {
  ...base,
  pillar: text("pillar"),
  topicId: text("topic_id"),
  workingTitle: text("working_title"),
  hook: text("hook"),
  coreTakeaway: text("core_takeaway"),
  historicalSeed: text("historical_seed"),
  seedLevel: text("seed_level"),
  format: text("format"),
  audienceLevel: text("audience_level"),
  priority: text("priority"),
  researchStatus: text("research_status"),
  contentStatus: text("content_status"),
  callToAction: text("call_to_action"),
  notes: text("notes"),
});

export const shorts = sqliteTable("shorts", {
  ...base,
  ideaId: text("idea_id"),
  topicId: text("topic_id"),
  title: text("title"),
  platform: text("platform"),
  scriptStatus: text("script_status"),
  researchStatus: text("research_status"),
  scholarReview: text("scholar_review"),
  recordDate: text("record_date"),
  publishDate: text("publish_date"),
  publishedUrl: text("published_url"),
  views: integer("views"),
  saves: integer("saves"),
  shares: integer("shares"),
  comments: integer("comments"),
  repurposeNext: text("repurpose_next"),
  notes: text("notes"),
});

export const longform = sqliteTable("longform", {
  ...base,
  topicId: text("topic_id"),
  workingTitle: text("working_title"),
  purpose: text("purpose"),
  primarySources: text("primary_sources"),
  outlineStatus: text("outline_status"),
  researchStatus: text("research_status"),
  scholarReview: text("scholar_review"),
  targetLength: text("target_length"),
  publishDate: text("publish_date"),
  publishedUrl: text("published_url"),
  relatedShortIds: text("related_short_ids"), // JSON array
  notes: text("notes"),
});

export const publications = sqliteTable("publications", {
  ...base,
  type: text("type"),
  title: text("title"),
  sourceAssets: text("source_assets"),
  status: text("status"),
  targetDate: text("target_date"),
  publishedDate: text("published_date"),
  urlOrLocation: text("url_or_location"),
  notes: text("notes"),
});

export const researchQueue = sqliteTable("research_queue", {
  ...base,
  topicId: text("topic_id"),
  question: text("question"),
  whyItMatters: text("why_it_matters"),
  priority: text("priority"),
  status: text("status"),
  assignedTo: text("assigned_to"),
  sourceTargets: text("source_targets"),
  scholarQuestion: text("scholar_question"),
  dueDate: text("due_date"),
  outcome: text("outcome"),
  notes: text("notes"),
});

export const claims = sqliteTable("claims", {
  ...base,
  topicId: text("topic_id"),
  claim: text("claim"),
  claimType: text("claim_type"),
  sourceIds: text("source_ids"), // JSON array of internal uuids
  citationLocators: text("citation_locators"),
  confidence: text("confidence"),
  sensitivity: text("sensitivity"),
  scholarReviewStatus: text("scholar_review_status"),
  allowedPublicWording: text("allowed_public_wording"),
  doNotSay: text("do_not_say"),
  notes: text("notes"),
});

export const decisions = sqliteTable("decisions", {
  ...base,
  date: text("date"),
  decision: text("decision"),
  reason: text("reason"),
  compassOrTaqwaCheck: text("compass_or_taqwa_check"),
  whatIsPreserved: text("what_is_preserved"),
  whatIsDeferredOrRejected: text("what_is_deferred_or_rejected"),
  reviewDate: text("review_date"),
  status: text("status"),
  notes: text("notes"),
});

export const weeklyReviews = sqliteTable("weekly_reviews", {
  ...base,
  weekStart: text("week_start"),
  primaryLearningTopic: text("primary_learning_topic"),
  whatIStudied: text("what_i_studied"),
  weeklyOutput: text("weekly_output"),
  applicationChange: text("application_change"),
  characterCheck: text("character_check"),
  questionsForScholar: text("questions_for_scholar"),
  nextWeekTopic: text("next_week_topic"),
  researchQueueUpdates: text("research_queue_updates"),
  notes: text("notes"),
});

export const roadmap = sqliteTable("roadmap", {
  ...base,
  week: integer("week"),
  phase: text("phase"),
  primaryPillar: text("primary_pillar"),
  weeklyTopic: text("weekly_topic"),
  learningOutput: text("learning_output"),
  shortsTarget: text("shorts_target"),
  longformSeed: text("longform_seed"),
  historicalSeed: text("historical_seed"),
  scholarReview: text("scholar_review"),
  status: text("status"),
  // V3 enrichment (DL-004)
  videoTitles: text("video_titles"), // JSON array of 7 short titles
  comparativeLens: text("comparative_lens"),
  futureBookChapter: text("future_book_chapter"),
  courseModule: text("course_module"),
});

export const glossary = sqliteTable("glossary", {
  ...base,
  term: text("term"),
  arabicOrTransliteration: text("arabic_or_transliteration"),
  category: text("category"),
  workingDefinition: text("working_definition"),
  primaryTopicId: text("primary_topic_id"),
  sourceNeeded: text("source_needed"),
  notes: text("notes"),
});

export const contentTemplates = sqliteTable("content_templates", {
  ...base,
  format: text("format"),
  templateName: text("template_name"),
  useWhen: text("use_when"),
  structure: text("structure"),
  requiredEvidence: text("required_evidence"),
  historicalSeedRule: text("historical_seed_rule"),
  ctaStyle: text("cta_style"),
  notes: text("notes"),
});

export const lookups = sqliteTable("lookups", {
  id: text("id").primaryKey(),
  category: text("category").notNull(),
  value: text("value").notNull(),
  description: text("description"),
  sortOrder: integer("sort_order"),
  active: integer("active").default(1),
  createdAt: text("created_at").notNull().default(sql`(current_timestamp)`),
  updatedAt: text("updated_at").notNull().default(sql`(current_timestamp)`),
});

export const importHistory = sqliteTable("import_history", {
  id: text("id").primaryKey(),
  fileName: text("file_name").notNull(),
  importedAt: text("imported_at").notNull().default(sql`(current_timestamp)`),
  dryRun: integer("dry_run").notNull().default(0),
  importedCount: integer("imported_count").notNull().default(0),
  updatedCount: integer("updated_count").notNull().default(0),
  skippedCount: integer("skipped_count").notNull().default(0),
  errorCount: integer("error_count").notNull().default(0),
  reportJson: text("report_json"),
});

void ts;
void real;

/** Registry of module tables keyed by a stable module id (used by importer + repos). */
export const TABLES = {
  taxonomy, topics, sources, sourceNotes, quranIndex, hadithIndex, timeline,
  entities, religionsCultures, contentIdeas, shorts, longform, publications,
  researchQueue, claims, decisions, weeklyReviews, roadmap, glossary,
  contentTemplates, lookups,
} as const;

export type ModuleKey = keyof typeof TABLES;
