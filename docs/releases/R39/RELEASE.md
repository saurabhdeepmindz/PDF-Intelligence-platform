# Release R39

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Flatten and sanitise server rules (US-OPS01-007): a tenant chooses which clean-up actions to apply to one of its documents (flatten forms, flatten annotations, remove metadata, remove scripts, remove hidden content), so that for example metadata can be kept; the cleaned file is a new document. Opens Release R39.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OPS01-007 Flatten and sanitise (API-DOC-24 (flatten and sanitise); the operation route API-DOC-36 now also shows flatten requests) | ST-OPS01-007-BE-01, BE-02, BE-04 | S75 |
| US-OPS01-008 PDF/A conversion (API-DOC-37 (convert to PDF/A, new route approved 19 Dec 2026); the operation route API-DOC-36 now also shows pdfa requests) | ST-OPS01-008-BE-01, BE-02, BE-04 | S76 |

Next: US-OPS01-008 PDF/A conversion.

## Sprints
S75 (built and closed 14 Dec 2026; see `sprints/S75/test-results/summary.md`).
S76 (built and closed 14 Dec 2026; see `sprints/S76/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S75 | the previous closing run (1436 Jest, 977 pytest) | `sprints/S75/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1442 Jest passed; 986 pytest passed, 25 skipped |
| S76 | the previous closing run (1442 Jest, 986 pytest) | `sprints/S76/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1448 Jest passed; 995 pytest passed, 25 skipped |

## Open in this release
- API-DOC-24 takes actions: a list of at least one of flatten_forms, flatten_annotations, remove_metadata, remove_scripts, remove_hidden_content (no repeats; unknown names are named), and an optional title. It answers 202 with job_id and the actions in the order of the contract.
- The report of what was removed, by kind and count (AC-OPS-27), is produced by the worker and will appear on the operation route when the worker exists; only the request is built now.
- The original is never changed: the result is a new document. A source in quarantine, failed or not yet checked is refused on document_id; another tenant answers 404; the platform administrator answers 403.
- Page ranges are not part of this operation (the whole document is cleaned); the operation route (API-DOC-36) shows kind flatten. 429 rate limiting is still not wired.
- New route API-DOC-37 POST /documents/{id}/operations/pdfa, approved by the product owner on 19 Dec 2026 (the story said "no route of its own"). It takes level (1b, 2b or 3b, needed) and an optional title, and answers 202 with job_id and level. The story is no longer marked as a platform-rule-only story.
- The report of success and of what had to be changed (AC-OPS-30) comes from the worker and will appear on the operation route; only the request is built. Conformance is checked by named rules; this is not a certification of PDF/A.
- The converted file is a new document linked to its source (the source id is on the operation record); the source is never changed. A source in quarantine, failed or not yet checked is refused on document_id; another tenant answers 404; the platform administrator answers 403.
- Levels 1b, 2b and 3b are Suggested for KCHSL to confirm (other levels such as 1a, 2u or 4 can be added later). 429 rate limiting is still not wired.

## Go / no-go
Open until the release closes. The decision is the product owner's.
