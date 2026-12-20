# Release R43

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Soft delete and restore (US-DOC01-009): a deleted document waits in the recycle bin instead of being removed at once and is hidden from every list; it can be restored (API-DOC-10) in the state it had until the tenant's restore window ends (restore_window_days, default 30); a scheduled clean-up removes the documents whose window has ended, with their files, and never one on legal hold. The recycle-bin view is a platform rule.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-DOC01-009 Soft delete and restore (API-DOC-10) | ST-DOC01-009-BE-01 to BE-04 | S85 |
| US-DOC01-010 Pluggable storage backends (API-ENG-04, API-ENG-05, API-ENG-06) | ST-DOC01-010-BE-01 to BE-04 | S86 |
| US-DOC01-011 DOC security pack (API-DOC-06, 07, 09, 10, 12, 13, 14, 15, 16; API-ENG-04, 05, 06) | ST-DOC01-011-IN-01 | S87 |

Next: US-DOC01-010 pluggable storage backends (API-ENG-04, API-ENG-05, API-ENG-06).

## Sprints
S85 (built and closed 14 Dec 2026; see `sprints/S85/test-results/summary.md`).
S86 (built and closed 14 Dec 2026; see `sprints/S86/test-results/summary.md`).
S87 (built and closed 14 Dec 2026; see `sprints/S87/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S85 | the previous closing run (1536 Jest, 1187 pytest) | `sprints/S85/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1550 Jest passed; 1194 pytest passed, 26 skipped |
| S86 | the previous closing run (1550 Jest, 1194 pytest) | `sprints/S86/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1566 Jest passed; 1201 pytest passed, 26 skipped |
| S87 | the previous closing run (1566 Jest, 1201 pytest) | `sprints/S87/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1566 Jest passed; 1319 pytest passed, 27 skipped |

## Open in this release
- The recycle-bin view (listRecycleBin) and the clean-up run (cleanRecycleBin) are platform rules: the contract has no route for the bin list, and the scheduler that calls the clean-up is not built. Both need product-owner approval.
- The screen action 'Remove for good' of the Retention and Recycle Bin screen has no route in the contract yet.
- The restore window is the tenant setting restore_window_days (default 30, 1 to 90); KCHSL to confirm.
- A restored document returns to the state it had before the delete; a document with no record of it becomes a Draft.
- New error code RESTORE_WINDOW_OVER (422).
- A document on legal hold cannot be deleted, so it can never be in the bin; the clean-up also skips held documents as a second guard.
- Built connectors: local disk and NFS (a folder, tested by writing, reading and removing a small file). S3-compatible, Azure and Google Cloud can be configured and tested, but their connectors are not built: the test says so and they cannot be chosen yet.
- Choosing a storage is saved for the deployment; the running platform still keeps new files in the folder it was started with. Moving existing files between storages needs the stored_files table and a migration step, which are not built.
- The start-up check tests the storage in use and logs the message; it does not stop the platform from starting.
- New rights storage:read and storage:manage for the platform administrator (test session only until sign-in is built).
- Customer-held storage keys stay a KCHSL decision.
- Rate limiting (429) is not wired into the test-mode stack: the 429 check is skipped and logged (owner: product owner).
- Audit entries of legal hold, delete and restore keep only has_reason / has_comment, so free text from callers never reaches the audit trail.
- The pack uses only the synthetic tenants it makes itself; no real documents.

## Go / no-go
Open until the release closes. The decision is the product owner's.
