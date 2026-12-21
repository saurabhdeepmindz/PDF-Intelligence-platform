# Release R52

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Canonical structured output (US-STR01-006), the first route of module 16: GET /api/v1/documents/{document_id}/content/structure (API-CNT-06) gives the structure of a document in one documented, versioned schema (1.0) made of the document, sections (id, parent, level, printed number kept apart from the internal id, title, heading with source and origin rules/ai, children) and blocks (id, type, text, page, box, order, confidence, needs_review with reason). The route joins the earlier stories: headings by rules, the model only for doubtful ones within the tenant limit, large documents in overlapping chunks, content under the heading above it, numbering kept with gaps and repeats listed. The same content is given as Markdown or HTML on request (query format; every text escaped in HTML); a schema version can be asked (query schema_version, only versions on offer). Five tenant settings were added: structure_ai_limit (default 20), structure_chunk_pages (50), structure_chunk_overlap (2), structure_chunk_retries (2) and structure_flag_below (60 percent), also shown in the tenant settings under structure. The right documents:read is needed; another tenant's document answers 404. The model is a stand-in until a real model is connected.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-STR01-006 Canonical structured output: API-CNT-06 (API-CNT-06 (detailed: format, schema_version); tenant settings structure_ai_limit, structure_chunk_pages, structure_chunk_overlap, structure_chunk_retries, structure_flag_below added) | ST-STR01-006-BE-01, ST-STR01-006-BE-02, ST-STR01-006-BE-03, ST-STR01-006-BE-04 | S112 |
| US-STR01-007 Output validation: platform rules (API-CNT-06 (validation record added to the answer)) | ST-STR01-007-BE-01, ST-STR01-007-BE-02, ST-STR01-007-BE-03 | S113 |
| US-STR01-008 Confidence and ambiguity flags: platform rules (API-CNT-06 (confidence per section, review part added to the answer)) | ST-STR01-008-BE-01, ST-STR01-008-BE-02, ST-STR01-008-BE-03 | S114 |

Next: US-STR01-007 (output validation).

## Sprints
S112 (built and closed 14 Dec 2026; see `sprints/S112/test-results/summary.md`).
S113 (built and closed 14 Dec 2026; see `sprints/S113/test-results/summary.md`).
S114 (built and closed 14 Dec 2026; see `sprints/S114/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S112 | the previous closing run (1816 Jest, 1516 pytest) | `sprints/S112/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1828 Jest passed; 1522 pytest passed, 29 skipped |
| S113 | the previous closing run (1828 Jest, 1522 pytest) | `sprints/S113/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1851 Jest passed; 1525 pytest passed, 29 skipped |
| S114 | the previous closing run (1851 Jest, 1525 pytest) | `sprints/S114/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1860 Jest passed; 1529 pytest passed, 29 skipped |

## Open in this release
- Only schema 1.0 exists; the older-version period (Suggested 12 months) applies when a 1.1 or 2.0 is published.
- The result is built on every call from the kept extraction; it is not stored in structure_nodes yet (storing and re-generation come with US-STR01-009).
- Profile-level overrides of the five settings are not built (tenant level only), as for OCR.
- The AI use of structuring is not yet counted in the usage records of module USG.
- The published schema with examples for developers (the developer portal) is not written yet.
- Tables and images are not part of the blocks until module EXT reads them.
- The confidence flags of the nodes and the review list are the next stories (US-STR01-007 and 008).
- The agreed number of attempts (3) is a constant, Suggested; the product owner may want a setting.
- The record of the checks is part of each answer; it is not yet kept in a table (stored structure comes with US-STR01-009), so no audit entry is written.
- A structure marked needs_review is still returned (so a person can see it); the document is not yet routed into a review queue (module REV).
- The source check compares by block id and text; content that a model moves to another section is not seen as an error.
- The date rule (shared day helper) has no date comparison in this story.
- The score per processing profile is not built (tenant level only, as for OCR).
- The share (25 percent, at least 3 flags) that sends a document to review is a constant, Suggested.
- review.required marks the document; it is not yet put into a review queue (module REV).
- A flagged content block means placement is unsure; a reviewer cannot yet confirm or move it (no route).
- The score of an AI-decided heading is the fixed 0.7 of the hybrid story.

## Go / no-go
Open until the release closes. The decision is the product owner's.
