# Release R53

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Re-generation (US-STR01-009): POST /api/v1/documents/{document_id}/content/structure/regenerate (API-CNT-07) builds the structure again for the whole document, for some pages (pages, 4 or 3-5) or for one section of the last build (section_id), with another processing profile or model if wanted (model rules or stand-in-structure-1). Only the headings inside the range come from the new build; the headings outside stay exactly as the last build had them. Every build is kept as a numbered version of this version of the document in the new table structure_versions (document, number, scope, profile, model, who asked, the request, the canonical document with its validation and review), so an earlier build is not lost; the structure route (API-CNT-06) gives the last kept build, or an earlier one with structure_version, and says where it came from (generated). The request is kept as a job (kind structure) and recorded in the audit trail (scope, profile, model, never the text); the answer is 202 with the job. Workers are not built, so the platform does the build at once and settles the job as completed or failed. Wrong bodies answer 422 naming the field (pages and section_id together, a range outside the document, an unknown model or profile, a section not in the last build); another tenant's document answers 404; the right documents:update is needed. A repeat with the same Idempotency-Key gives the first answer.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-STR01-009 Re-generation: API-CNT-07 (API-CNT-07 (detailed); API-CNT-06 (structure_version, generated added); table structure_versions; operation kind structure) | ST-STR01-009-BE-01, ST-STR01-009-BE-02, ST-STR01-009-BE-03, ST-STR01-009-BE-04 | S115 |
| US-STR01-010 Document templates and type profiles: platform rules (API-CNT-07 (type_profile added); API-CNT-06 (processing.type_profile added); table structure_profiles) | ST-STR01-010-BE-01, ST-STR01-010-BE-02, ST-STR01-010-BE-03 | S116 |
| US-STR01-011 Learning from corrections (API-CNT-06 (processing.learned and setting structure_learning added); table structure_lessons) | ST-STR01-011-BE-01, ST-STR01-011-BE-02, ST-STR01-011-BE-03 | S117 |

Next: US-STR01-010 (templates and type profiles).

## Sprints
S115 (built and closed 14 Dec 2026; see `sprints/S115/test-results/summary.md`).
S116 (built and closed 14 Dec 2026; see `sprints/S116/test-results/summary.md`).
S117 (built and closed 14 Dec 2026; see `sprints/S117/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S115 | the previous closing run (1860 Jest, 1529 pytest) | `sprints/S115/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1877 Jest passed; 1535 pytest passed, 29 skipped |
| S116 | the previous closing run (1877 Jest, 1535 pytest) | `sprints/S116/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1903 Jest passed; 1536 pytest passed, 29 skipped |
| S117 | the previous closing run (1903 Jest, 1536 pytest) | `sprints/S117/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1923 Jest passed; 1539 pytest passed, 29 skipped |

## Open in this release
- Comparing two builds and restoring an earlier build have no route (Pending: product owner to decide the routes and rights).
- Until workers are built the build runs inside the request; a very large document should wait for the worker and queue.
- The job is settled in a second step after the build is kept; a failure between the two steps leaves a kept build with a queued job (the same limit as the other operations).
- The profile is recorded and offered to the settings, but profiles carry no structuring settings yet, so it changes nothing else.
- The model list is two names (rules, stand-in-structure-1) until models are registered through the AI gateway.
- A build for a range keeps the headings outside the range; content blocks are re-associated in the whole document (the content does not change).
- The number of builds kept per document is not limited yet.
- Defining and reading profiles has no route or console screen yet (Pending: the product owner decides the route and the rights; the administration console is built after the APIs).
- A profile helps only through its heading words and level; numbering patterns and per-type block rules are not part of it.
- The profile is applied after the model step, so the model may spend its limit on headings the profile then settles.
- The list of kinds of document is fixed to eight names (Suggested).
- The profile is used only in a re-generation; the plain structure route does not take a profile.
- The route and rights to teach a correction, and to list and remove lessons, are not decided (Pending), and so is the console screen.
- A lesson is the shape of the text only; it does not use the position or look of the block.
- Many lessons are all read for every build; a cap on lessons per tenant is not set (Suggested).
- Lessons are used by a re-generation and by the live structure, but not combined with a document-level correction history.

## Go / no-go
Open until the release closes. The decision is the product owner's.
