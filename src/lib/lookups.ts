/**
 * Central lookup vocabulary + badge-tone mapping.
 *
 * The workbook's `20_Lookups` sheet is the runtime authority (loaded into the
 * `lookups` table by the importer). This file mirrors those categories for
 * type-safety and maps every known value to a visual "tone" so badges stay
 * consistent everywhere (build prompt §14, §15). New values degrade gracefully
 * to the "neutral" tone rather than breaking the UI.
 */

export type BadgeTone =
  | "neutral"
  | "teal"
  | "gold"
  | "verified"
  | "review"
  | "blocked";

export const LOOKUP_CATEGORIES = [
  "Pillar",
  "Research Status",
  "Content Status",
  "Source Type",
  "Confidence",
  "Priority",
  "Platform",
  "Content Format",
  "Claim Sensitivity",
  "Historical Seed Level",
  "Religion Tradition",
  "Scholar Review Status",
  "Video Format",
  "Video Stage",
] as const;
export type LookupCategory = (typeof LOOKUP_CATEGORIES)[number];

/** Seed values mirroring the workbook (fallback if the lookups table is empty). */
export const LOOKUP_SEED: Record<string, string[]> = {
  Pillar: [
    "Tawhid", "Fitrah", "Prophets", "Revelation", "Angels", "Destiny",
    "Afterlife", "Human Purpose", "Signs in Creation", "Comparative Lens",
    "Seerah", "Methodology",
  ],
  "Research Status": [
    "Inbox", "Planned", "In Research", "Needs Verification", "Scholar Review",
    "Approved for Basic Teaching", "Published", "Archived",
  ],
  "Content Status": [
    "Idea", "Researching", "Drafting", "Recorded", "Editing", "Scheduled",
    "Published", "Repurpose", "Archived",
  ],
  "Source Type": [
    "Qur'an", "Hadith", "Tafsir", "Seerah", "Aqeedah", "Fiqh",
    "Islamic History", "Comparative Religion", "Primary Historical Source",
    "Academic Secondary Source", "Scholar Lecture", "Personal Reflection",
  ],
  Confidence: [
    "Unverified", "Low", "Medium", "High", "Primary Text Verified",
    "Scholar Reviewed",
  ],
  Priority: ["P0 - Foundation", "P1 - High", "P2 - Medium", "P3 - Later"],
  Platform: [
    "TikTok", "Instagram Reels", "YouTube Shorts", "YouTube Long Form",
    "Podcast", "Newsletter", "Book", "Course", "Website", "Documentary",
  ],
  "Content Format": [
    "Short", "Long Form", "Thread", "Carousel", "Newsletter", "Book Chapter",
    "Course Lesson", "Timeline Entry", "Glossary Entry", "Research Note",
  ],
  "Claim Sensitivity": ["Low", "Medium", "High", "Requires Scholar Review"],
  "Historical Seed Level": ["None", "Light", "Moderate", "Deep"],
  "Religion Tradition": [
    "Islam", "Judaism", "Christianity", "Zoroastrianism", "Hindu Traditions",
    "Buddhist Traditions", "Sikhism", "Ancient Mesopotamian Traditions",
    "Ancient Egyptian Traditions", "Greco-Roman Traditions",
    "Indigenous Traditions", "Modern Secularism", "Atheism", "Agnosticism",
  ],
  // Build prompt §15 — not in the workbook lookups; seeded by the app.
  "Scholar Review Status": [
    "Not needed", "Not reviewed", "Review requested", "Reviewed with notes",
    "Approved for public wording", "Blocked from publication",
  ],
  // Studio uplift — the unified video pipeline vocabulary.
  "Video Format": ["Short", "Long-Form"],
  "Video Stage": [
    "Idea", "Researching", "Scripted", "Ready to Record", "Recorded",
    "Editing", "Scheduled", "Posted", "On Hold", "Canceled",
  ],
};

const TONE_RULES: Array<{ test: RegExp; tone: BadgeTone }> = [
  // Blocked / do-not-publish / canceled — restrained red
  { test: /block|do not|forbidden|rejected|cancel/i, tone: "blocked" },
  // Review needed / pending / on hold — amber
  { test: /review|needs verification|pending|requested|tentative|open question|unverified|on hold/i, tone: "review" },
  // Verified / approved / published / posted — calm green
  { test: /approved|published|posted|verified|scholar reviewed|reviewed with notes|established|complete|done/i, tone: "verified" },
  // High priority / foundation — gold emphasis
  { test: /p0|foundation|high|deep|requires scholar/i, tone: "gold" },
];

/** Map any lookup value to a visual tone. Unknown → neutral. */
export function toneFor(value?: string | null): BadgeTone {
  if (!value) return "neutral";
  for (const r of TONE_RULES) if (r.test.test(value)) return r.tone;
  // Active/working states lean teal; everything else neutral.
  if (/research|planned|in progress|drafting|scripted|editing|scheduled|next up|ready to record|recorded/i.test(value)) {
    return "teal";
  }
  return "neutral";
}

/** Historical-seed level → ordinal (for "exceeds Light" guardrails). */
export const SEED_ORDER: Record<string, number> = {
  None: 0, Light: 1, Moderate: 2, Deep: 3,
};
export function seedExceedsLight(level?: string | null): boolean {
  if (!level) return false;
  return (SEED_ORDER[level] ?? 0) > SEED_ORDER["Light"];
}

/** Confidence values that must never be published as established fact. */
export function isLowConfidence(value?: string | null): boolean {
  if (!value) return true;
  return /unverified|low|tentative|open question|do not/i.test(value);
}

/** Scholar-review states that should block publication. */
export function isBlockingReview(value?: string | null): boolean {
  if (!value) return false;
  return /block|requires scholar review|review requested|not reviewed/i.test(value);
}
