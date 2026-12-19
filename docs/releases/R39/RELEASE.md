# Release R39

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Flatten and sanitise server rules (US-OPS01-007): a tenant chooses which clean-up actions to apply to one of its documents (flatten forms, flatten annotations, remove metadata, remove scripts, remove hidden content), so that for example metadata can be kept; the cleaned file is a new document. Opens Release R39.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OPS01-007 Flatten and sanitise (API-DOC-24 (flatten and sanitise); the operation route API-DOC-36 now also shows flatten requests) | ST-OPS01-007-BE-01, BE-02, BE-04 | S75 |

Next: US-OPS01-008 PDF/A conversion.

## Sprints
S75 (built and closed 14 Dec 2026; see `sprints/S75/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S75 | the previous closing run (1436 Jest, 977 pytest) | `sprints/S75/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1442 Jest passed; 986 pytest passed, 25 skipped |

## Open in this release
- API-DOC-24 takes actions: a list of at least one of flatten_forms, flatten_annotations, remove_metadata, remove_scripts, remove_hidden_content (no repeats; unknown names are named), and an optional title. It answers 202 with job_id and the actions in the order of the contract.
- The report of what was removed, by kind and count (AC-OPS-27), is produced by the worker and will appear on the operation route when the worker exists; only the request is built now.
- The original is never changed: the result is a new document. A source in quarantine, failed or not yet checked is refused on document_id; another tenant answers 404; the platform administrator answers 403.
- Page ranges are not part of this operation (the whole document is cleaned); the operation route (API-DOC-36) shows kind flatten. 429 rate limiting is still not wired.

## Go / no-go
Open until the release closes. The decision is the product owner's.
