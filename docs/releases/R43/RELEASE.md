# Release R43

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Soft delete and restore (US-DOC01-009): a deleted document waits in the recycle bin instead of being removed at once and is hidden from every list; it can be restored (API-DOC-10) in the state it had until the tenant's restore window ends (restore_window_days, default 30); a scheduled clean-up removes the documents whose window has ended, with their files, and never one on legal hold. The recycle-bin view is a platform rule.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-DOC01-009 Soft delete and restore (API-DOC-10) | ST-DOC01-009-BE-01 to BE-04 | S85 |

Next: US-DOC01-010 pluggable storage backends (API-ENG-04, API-ENG-05, API-ENG-06).

## Sprints
S85 (built and closed 14 Dec 2026; see `sprints/S85/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S85 | the previous closing run (1536 Jest, 1187 pytest) | `sprints/S85/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1550 Jest passed; 1194 pytest passed, 26 skipped |

## Open in this release
- The recycle-bin view (listRecycleBin) and the clean-up run (cleanRecycleBin) are platform rules: the contract has no route for the bin list, and the scheduler that calls the clean-up is not built. Both need product-owner approval.
- The screen action 'Remove for good' of the Retention and Recycle Bin screen has no route in the contract yet.
- The restore window is the tenant setting restore_window_days (default 30, 1 to 90); KCHSL to confirm.
- A restored document returns to the state it had before the delete; a document with no record of it becomes a Draft.
- New error code RESTORE_WINDOW_OVER (422).
- A document on legal hold cannot be deleted, so it can never be in the bin; the clean-up also skips held documents as a second guard.

## Go / no-go
Open until the release closes. The decision is the product owner's.
