# Future Roadmap — Deferred Until After MVP

These are **documented, not built**. Do not implement any of them without an explicit
instruction. They exist so the MVP architecture stays compatible with them (e.g. the
repository layer + portable IDs keep the Postgres and multi-user paths open).

## Platform & data
- PostgreSQL migration (architecture already abstracts for this).
- Hosted multi-user deployment.
- Multi-user accounts; scholar-reviewer accounts; approval workflows with comments.
- Automated backups; GitHub Actions CI/CD.

## Search & intelligence
- Full-text search service; semantic search.
- AI-assisted note synthesis, citation checking, and content drafting — **only** as
  assistive drafts that still require human verification; never auto-published, never a
  source of fabricated citations/gradings.

## Knowledge & evidence
- Qur'an & hadith API integrations (still no auto-fabrication; cite the API as source).
- File attachments + PDF annotation; OCR pipeline.
- Citation-style export; research graph visualization.

## Distribution & authoring
- Interactive public timeline; public educational website; mobile app.
- Book manuscript builder; course builder.
- Public content analytics ingestion; social scheduling integrations.

## Reach
- Internationalization; Haitian Creole and other translation layers.

---

Anything here that gets promoted to "build now" should first get a `DECISION_LOG.md` entry
and an `IMPLEMENTATION_PLAN.md` phase.
