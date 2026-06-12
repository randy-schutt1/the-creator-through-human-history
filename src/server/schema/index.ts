/**
 * Table metadata + column maps for the `tcthh` Supabase schema.
 *
 * Replaces the former Drizzle schema: the app now talks to Supabase via the
 * repository + backend layer (see src/server/db). This module is the single
 * source of truth for table names and the camelCase (app) ↔ snake_case (DB)
 * column mapping that the repository uses to translate rows in both directions.
 *
 * Conventions (unchanged):
 *  - `id`         internal app-generated UUID, primary key, stable forever.
 *  - `externalId` the workbook's human ID (e.g. TOP-001); the upsert key on import.
 *  - Single-valued relations store the internal UUID; multi-valued store a JSON
 *    array of UUIDs as text. Timestamps are ISO-8601 text (UTC).
 */

export type TableMeta = {
  /** Physical table name inside the `tcthh` schema. */
  table: string;
  /** camelCase (app field) → snake_case (DB column). */
  columns: Record<string, string>;
};

/** Every physical table, keyed by its app id (camelCase). */
export const TABLE_META: Record<string, TableMeta> = {
  taxonomy: {
    table: "taxonomy",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      level1Domain: "level1_domain",
      level2Category: "level2_category",
      level3TopicFamily: "level3_topic_family",
      definition: "definition",
      examples: "examples",
      defaultHistoricalSeed: "default_historical_seed",
      notes: "notes",
    },
  },
  topics: {
    table: "topics",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      pillar: "pillar",
      topic: "topic",
      subtopic: "subtopic",
      centralQuestion: "central_question",
      learningObjective: "learning_objective",
      quranAnchor: "quran_anchor",
      hadithAnchor: "hadith_anchor",
      historicalSeed: "historical_seed",
      historicalSeedLevel: "historical_seed_level",
      sensitivity: "sensitivity",
      priority: "priority",
      researchStatus: "research_status",
      nextAction: "next_action",
      notes: "notes",
      relatedTaxonomyId: "related_taxonomy_id",
    },
  },
  sources: {
    table: "sources",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      sourceType: "source_type",
      title: "title",
      authorOrCollection: "author_or_collection",
      scope: "scope",
      reliabilityUse: "reliability_use",
      locationOrUrl: "location_or_url",
      acquired: "acquired",
      reviewed: "reviewed",
      notes: "notes",
    },
  },
  sourceNotes: {
    table: "source_notes",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      sourceId: "source_id",
      topicId: "topic_id",
      citationLocator: "citation_locator",
      noteType: "note_type",
      summary: "summary",
      isDirectQuote: "is_direct_quote",
      quoteOrExtract: "quote_or_extract",
      interpretationOrApplication: "interpretation_or_application",
      confidence: "confidence",
      scholarReviewNeeded: "scholar_review_needed",
      createdDate: "created_date",
      tags: "tags",
    },
  },
  quranIndex: {
    table: "quran_index",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      surah: "surah",
      ayahRange: "ayah_range",
      arabicOrTranslationNote: "arabic_or_translation_note",
      pillar: "pillar",
      topicId: "topic_id",
      useCase: "use_case",
      tafsirReviewed: "tafsir_reviewed",
      tafsirSource: "tafsir_source",
      notes: "notes",
    },
  },
  hadithIndex: {
    table: "hadith_index",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      collection: "collection",
      reference: "reference",
      topicId: "topic_id",
      pillar: "pillar",
      summary: "summary",
      gradingOrStatus: "grading_or_status",
      primaryUrl: "primary_url",
      commentaryNeeded: "commentary_needed",
      scholarReviewNeeded: "scholar_review_needed",
      notes: "notes",
    },
  },
  timeline: {
    table: "timeline",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      order: "order_index",
      periodOrApproximation: "period_or_approximation",
      eventOrEra: "event_or_era",
      category: "category",
      topicId: "topic_id",
      revelationEstablished: "revelation_established",
      historicalContext: "historical_context",
      confidence: "confidence",
      historicalSeedLevel: "historical_seed_level",
      contentUse: "content_use",
      notes: "notes",
    },
  },
  entities: {
    table: "entities",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      entityType: "entity_type",
      name: "name",
      traditionOrContext: "tradition_or_context",
      relatedTopicIds: "related_topic_ids",
      primarySources: "primary_sources",
      researchNotes: "research_notes",
      sensitivity: "sensitivity",
      status: "status",
    },
  },
  religionsCultures: {
    table: "religions_cultures",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      traditionOrCulture: "tradition_or_culture",
      researchQuestion: "research_question",
      viewOfSupremeReality: "view_of_supreme_reality",
      primarySourcesToConsult: "primary_sources_to_consult",
      islamicLensTopicIds: "islamic_lens_topic_ids",
      historicalPeriod: "historical_period",
      researchStatus: "research_status",
      sensitivity: "sensitivity",
      notes: "notes",
    },
  },
  contentIdeas: {
    table: "content_ideas",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      pillar: "pillar",
      topicId: "topic_id",
      workingTitle: "working_title",
      hook: "hook",
      coreTakeaway: "core_takeaway",
      historicalSeed: "historical_seed",
      seedLevel: "seed_level",
      format: "format",
      audienceLevel: "audience_level",
      priority: "priority",
      researchStatus: "research_status",
      contentStatus: "content_status",
      callToAction: "call_to_action",
      notes: "notes",
    },
  },
  shorts: {
    table: "shorts",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      ideaId: "idea_id",
      topicId: "topic_id",
      title: "title",
      platform: "platform",
      scriptStatus: "script_status",
      researchStatus: "research_status",
      scholarReview: "scholar_review",
      recordDate: "record_date",
      publishDate: "publish_date",
      publishedUrl: "published_url",
      views: "views",
      saves: "saves",
      shares: "shares",
      comments: "comments",
      repurposeNext: "repurpose_next",
      notes: "notes",
    },
  },
  longform: {
    table: "longform",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      topicId: "topic_id",
      workingTitle: "working_title",
      purpose: "purpose",
      primarySources: "primary_sources",
      outlineStatus: "outline_status",
      researchStatus: "research_status",
      scholarReview: "scholar_review",
      targetLength: "target_length",
      publishDate: "publish_date",
      publishedUrl: "published_url",
      relatedShortIds: "related_short_ids",
      notes: "notes",
    },
  },
  videos: {
    table: "videos",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      format: "format",
      topicId: "topic_id",
      title: "title",
      altTitles: "alt_titles",
      hook: "hook",
      coreTakeaway: "core_takeaway",
      script: "script",
      cta: "cta",
      recordingNotes: "recording_notes",
      stage: "stage",
      priority: "priority",
      pillar: "pillar",
      audienceLevel: "audience_level",
      historicalSeedLevel: "historical_seed_level",
      scholarReview: "scholar_review",
      platform: "platform",
      recordDate: "record_date",
      publishDate: "publish_date",
      publishedUrl: "published_url",
      views: "views",
      saves: "saves",
      shares: "shares",
      comments: "comments",
      targetLength: "target_length",
      purpose: "purpose",
      relatedVideoIds: "related_video_ids",
      migratedFrom: "migrated_from",
      notes: "notes",
    },
  },
  videoReferences: {
    table: "video_references",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      videoId: "video_id",
      refTable: "ref_table",
      refId: "ref_id",
      citationLocator: "citation_locator",
      note: "note",
      sortOrder: "sort_order",
    },
  },
  publications: {
    table: "publications",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      type: "type",
      title: "title",
      sourceAssets: "source_assets",
      status: "status",
      targetDate: "target_date",
      publishedDate: "published_date",
      urlOrLocation: "url_or_location",
      notes: "notes",
    },
  },
  researchQueue: {
    table: "research_queue",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      topicId: "topic_id",
      question: "question",
      whyItMatters: "why_it_matters",
      priority: "priority",
      status: "status",
      assignedTo: "assigned_to",
      sourceTargets: "source_targets",
      scholarQuestion: "scholar_question",
      dueDate: "due_date",
      outcome: "outcome",
      notes: "notes",
    },
  },
  claims: {
    table: "claims",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      topicId: "topic_id",
      claim: "claim",
      claimType: "claim_type",
      sourceIds: "source_ids",
      citationLocators: "citation_locators",
      confidence: "confidence",
      sensitivity: "sensitivity",
      scholarReviewStatus: "scholar_review_status",
      allowedPublicWording: "allowed_public_wording",
      doNotSay: "do_not_say",
      notes: "notes",
    },
  },
  decisions: {
    table: "decisions",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      date: "date",
      decision: "decision",
      reason: "reason",
      compassOrTaqwaCheck: "compass_or_taqwa_check",
      whatIsPreserved: "what_is_preserved",
      whatIsDeferredOrRejected: "what_is_deferred_or_rejected",
      reviewDate: "review_date",
      status: "status",
      notes: "notes",
    },
  },
  weeklyReviews: {
    table: "weekly_reviews",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      weekStart: "week_start",
      primaryLearningTopic: "primary_learning_topic",
      whatIStudied: "what_i_studied",
      weeklyOutput: "weekly_output",
      applicationChange: "application_change",
      characterCheck: "character_check",
      questionsForScholar: "questions_for_scholar",
      nextWeekTopic: "next_week_topic",
      researchQueueUpdates: "research_queue_updates",
      notes: "notes",
    },
  },
  roadmap: {
    table: "roadmap",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      week: "week",
      phase: "phase",
      primaryPillar: "primary_pillar",
      weeklyTopic: "weekly_topic",
      learningOutput: "learning_output",
      shortsTarget: "shorts_target",
      longformSeed: "longform_seed",
      historicalSeed: "historical_seed",
      scholarReview: "scholar_review",
      status: "status",
      videoTitles: "video_titles",
      comparativeLens: "comparative_lens",
      futureBookChapter: "future_book_chapter",
      courseModule: "course_module",
    },
  },
  glossary: {
    table: "glossary",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      term: "term",
      arabicOrTransliteration: "arabic_or_transliteration",
      category: "category",
      workingDefinition: "working_definition",
      primaryTopicId: "primary_topic_id",
      sourceNeeded: "source_needed",
      notes: "notes",
    },
  },
  contentTemplates: {
    table: "content_templates",
    columns: {
      id: "id",
      externalId: "external_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
      format: "format",
      templateName: "template_name",
      useWhen: "use_when",
      structure: "structure",
      requiredEvidence: "required_evidence",
      historicalSeedRule: "historical_seed_rule",
      ctaStyle: "cta_style",
      notes: "notes",
    },
  },
  lookups: {
    table: "lookups",
    columns: {
      id: "id",
      category: "category",
      value: "value",
      description: "description",
      sortOrder: "sort_order",
      active: "active",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  importHistory: {
    table: "import_history",
    columns: {
      id: "id",
      fileName: "file_name",
      importedAt: "imported_at",
      dryRun: "dry_run",
      importedCount: "imported_count",
      updatedCount: "updated_count",
      skippedCount: "skipped_count",
      errorCount: "error_count",
      reportJson: "report_json",
    },
  },
};

/**
 * Module tables addressable by the generic UI/repository layer. Mirrors the
 * former `TABLES` registry (includes `lookups`, excludes `importHistory`).
 */
export const TABLES: Record<ModuleKey, TableMeta> = {
  taxonomy: TABLE_META.taxonomy,
  topics: TABLE_META.topics,
  sources: TABLE_META.sources,
  sourceNotes: TABLE_META.sourceNotes,
  quranIndex: TABLE_META.quranIndex,
  hadithIndex: TABLE_META.hadithIndex,
  timeline: TABLE_META.timeline,
  entities: TABLE_META.entities,
  religionsCultures: TABLE_META.religionsCultures,
  contentIdeas: TABLE_META.contentIdeas,
  shorts: TABLE_META.shorts,
  longform: TABLE_META.longform,
  videos: TABLE_META.videos,
  videoReferences: TABLE_META.videoReferences,
  publications: TABLE_META.publications,
  researchQueue: TABLE_META.researchQueue,
  claims: TABLE_META.claims,
  decisions: TABLE_META.decisions,
  weeklyReviews: TABLE_META.weeklyReviews,
  roadmap: TABLE_META.roadmap,
  glossary: TABLE_META.glossary,
  contentTemplates: TABLE_META.contentTemplates,
  lookups: TABLE_META.lookups,
};

export type ModuleKey =
  | "taxonomy"
  | "topics"
  | "sources"
  | "sourceNotes"
  | "quranIndex"
  | "hadithIndex"
  | "timeline"
  | "entities"
  | "religionsCultures"
  | "contentIdeas"
  | "shorts"
  | "longform"
  | "videos"
  | "videoReferences"
  | "publications"
  | "researchQueue"
  | "claims"
  | "decisions"
  | "weeklyReviews"
  | "roadmap"
  | "glossary"
  | "contentTemplates"
  | "lookups";

/** Reverse map: snake_case (DB column) → camelCase (app field), per table key. */
export const REVERSE_COLUMNS: Record<string, Record<string, string>> = Object.fromEntries(
  Object.entries(TABLE_META).map(([key, m]) => [
    key,
    Object.fromEntries(Object.entries(m.columns).map(([camel, snake]) => [snake, camel])),
  ])
);
