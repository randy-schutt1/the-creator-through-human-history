CREATE TABLE `claims` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`topic_id` text,
	`claim` text,
	`claim_type` text,
	`source_ids` text,
	`citation_locators` text,
	`confidence` text,
	`sensitivity` text,
	`scholar_review_status` text,
	`allowed_public_wording` text,
	`do_not_say` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `content_ideas` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`pillar` text,
	`topic_id` text,
	`working_title` text,
	`hook` text,
	`core_takeaway` text,
	`historical_seed` text,
	`seed_level` text,
	`format` text,
	`audience_level` text,
	`priority` text,
	`research_status` text,
	`content_status` text,
	`call_to_action` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `content_templates` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`format` text,
	`template_name` text,
	`use_when` text,
	`structure` text,
	`required_evidence` text,
	`historical_seed_rule` text,
	`cta_style` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `decisions` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`date` text,
	`decision` text,
	`reason` text,
	`compass_or_taqwa_check` text,
	`what_is_preserved` text,
	`what_is_deferred_or_rejected` text,
	`review_date` text,
	`status` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `entities` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`entity_type` text,
	`name` text,
	`tradition_or_context` text,
	`related_topic_ids` text,
	`primary_sources` text,
	`research_notes` text,
	`sensitivity` text,
	`status` text
);
--> statement-breakpoint
CREATE TABLE `glossary` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`term` text,
	`arabic_or_transliteration` text,
	`category` text,
	`working_definition` text,
	`primary_topic_id` text,
	`source_needed` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `hadith_index` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`collection` text,
	`reference` text,
	`topic_id` text,
	`pillar` text,
	`summary` text,
	`grading_or_status` text,
	`primary_url` text,
	`commentary_needed` text,
	`scholar_review_needed` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `import_history` (
	`id` text PRIMARY KEY NOT NULL,
	`file_name` text NOT NULL,
	`imported_at` text DEFAULT (current_timestamp) NOT NULL,
	`dry_run` integer DEFAULT 0 NOT NULL,
	`imported_count` integer DEFAULT 0 NOT NULL,
	`updated_count` integer DEFAULT 0 NOT NULL,
	`skipped_count` integer DEFAULT 0 NOT NULL,
	`error_count` integer DEFAULT 0 NOT NULL,
	`report_json` text
);
--> statement-breakpoint
CREATE TABLE `longform` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`topic_id` text,
	`working_title` text,
	`purpose` text,
	`primary_sources` text,
	`outline_status` text,
	`research_status` text,
	`scholar_review` text,
	`target_length` text,
	`publish_date` text,
	`published_url` text,
	`related_short_ids` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `lookups` (
	`id` text PRIMARY KEY NOT NULL,
	`category` text NOT NULL,
	`value` text NOT NULL,
	`description` text,
	`sort_order` integer,
	`active` integer DEFAULT 1,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `publications` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`type` text,
	`title` text,
	`source_assets` text,
	`status` text,
	`target_date` text,
	`published_date` text,
	`url_or_location` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `quran_index` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`surah` text,
	`ayah_range` text,
	`arabic_or_translation_note` text,
	`pillar` text,
	`topic_id` text,
	`use_case` text,
	`tafsir_reviewed` text,
	`tafsir_source` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `religions_cultures` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`tradition_or_culture` text,
	`research_question` text,
	`view_of_supreme_reality` text,
	`primary_sources_to_consult` text,
	`islamic_lens_topic_ids` text,
	`historical_period` text,
	`research_status` text,
	`sensitivity` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `research_queue` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`topic_id` text,
	`question` text,
	`why_it_matters` text,
	`priority` text,
	`status` text,
	`assigned_to` text,
	`source_targets` text,
	`scholar_question` text,
	`due_date` text,
	`outcome` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `roadmap` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`week` integer,
	`phase` text,
	`primary_pillar` text,
	`weekly_topic` text,
	`learning_output` text,
	`shorts_target` text,
	`longform_seed` text,
	`historical_seed` text,
	`scholar_review` text,
	`status` text,
	`video_titles` text,
	`comparative_lens` text,
	`future_book_chapter` text,
	`course_module` text
);
--> statement-breakpoint
CREATE TABLE `shorts` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`idea_id` text,
	`topic_id` text,
	`title` text,
	`platform` text,
	`script_status` text,
	`research_status` text,
	`scholar_review` text,
	`record_date` text,
	`publish_date` text,
	`published_url` text,
	`views` integer,
	`saves` integer,
	`shares` integer,
	`comments` integer,
	`repurpose_next` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `source_notes` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`source_id` text,
	`topic_id` text,
	`citation_locator` text,
	`note_type` text,
	`summary` text,
	`is_direct_quote` text,
	`quote_or_extract` text,
	`interpretation_or_application` text,
	`confidence` text,
	`scholar_review_needed` text,
	`created_date` text,
	`tags` text
);
--> statement-breakpoint
CREATE TABLE `sources` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`source_type` text,
	`title` text,
	`author_or_collection` text,
	`scope` text,
	`reliability_use` text,
	`location_or_url` text,
	`acquired` text,
	`reviewed` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `taxonomy` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`level1_domain` text,
	`level2_category` text,
	`level3_topic_family` text,
	`definition` text,
	`examples` text,
	`default_historical_seed` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `timeline` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`order_index` integer,
	`period_or_approximation` text,
	`event_or_era` text,
	`category` text,
	`topic_id` text,
	`revelation_established` text,
	`historical_context` text,
	`confidence` text,
	`historical_seed_level` text,
	`content_use` text,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `topics` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`pillar` text,
	`topic` text,
	`subtopic` text,
	`central_question` text,
	`learning_objective` text,
	`quran_anchor` text,
	`hadith_anchor` text,
	`historical_seed` text,
	`historical_seed_level` text,
	`sensitivity` text,
	`priority` text,
	`research_status` text,
	`next_action` text,
	`notes` text,
	`related_taxonomy_id` text
);
--> statement-breakpoint
CREATE TABLE `weekly_reviews` (
	`id` text PRIMARY KEY NOT NULL,
	`external_id` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`week_start` text,
	`primary_learning_topic` text,
	`what_i_studied` text,
	`weekly_output` text,
	`application_change` text,
	`character_check` text,
	`questions_for_scholar` text,
	`next_week_topic` text,
	`research_queue_updates` text,
	`notes` text
);
