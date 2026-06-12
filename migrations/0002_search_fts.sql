-- Studio uplift — Checkpoint 7 (search uplift)
-- Full-text search for the heavy text modules: videos (script/title/hook/
-- takeaway), source_notes, and claims. Each gets an immutable generated
-- tsvector column + GIN index, searched via PostgREST .textSearch('search_vector').
-- The app keeps word-match as a fallback (and the only path for the in-memory
-- test backend), so this migration is optional for correctness, real for speed.
--
-- Idempotent: add-column-if-not-exists + create-index-if-not-exists.

alter table tcthh.videos
  add column if not exists search_vector tsvector
  generated always as (
    to_tsvector('english',
      coalesce(title, '') || ' ' || coalesce(hook, '') || ' ' ||
      coalesce(core_takeaway, '') || ' ' || coalesce(script, ''))
  ) stored;
create index if not exists videos_search_idx on tcthh.videos using gin (search_vector);

alter table tcthh.source_notes
  add column if not exists search_vector tsvector
  generated always as (
    to_tsvector('english',
      coalesce(summary, '') || ' ' || coalesce(quote_or_extract, '') || ' ' ||
      coalesce(interpretation_or_application, ''))
  ) stored;
create index if not exists source_notes_search_idx on tcthh.source_notes using gin (search_vector);

alter table tcthh.claims
  add column if not exists search_vector tsvector
  generated always as (
    to_tsvector('english',
      coalesce(claim, '') || ' ' || coalesce(allowed_public_wording, ''))
  ) stored;
create index if not exists claims_search_idx on tcthh.claims using gin (search_vector);
