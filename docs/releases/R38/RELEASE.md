# Release R38

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Password protection server rules (US-OPS01-005): a tenant encrypts one of its documents with a password, opens an encrypted one with its password, or sets what readers may do (print, copy, edit). The passwords are sealed with the platform key and never written to a log, an audit entry or an answer; the result is a new document. Opens Release R38.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OPS01-005 Password protection and permissions (API-DOC-23 (set a password or permissions); the operation route API-DOC-36 now also shows protect requests) | ST-OPS01-005-BE-01, BE-02, BE-04 | S73 |
| US-OPS01-006 Bookmarks and outline (API-DOC-25 (set bookmarks and outline); the operation route API-DOC-36 now also shows outline requests) | ST-OPS01-006-BE-01, BE-02, BE-04 | S74 |

Next: US-OPS01-006 bookmarks and outline (API-DOC-25).

## Sprints
S73 (built and closed 14 Dec 2026; see `sprints/S73/test-results/summary.md`).
S74 (built and closed 14 Dec 2026; see `sprints/S74/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S73 | the previous closing run (1418 Jest, 958 pytest) | `sprints/S73/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1426 Jest passed; 967 pytest passed, 25 skipped |
| S74 | the previous closing run (1426 Jest, 967 pytest) | `sprints/S74/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1436 Jest passed; 977 pytest passed, 25 skipped |

## Open in this release
- API-DOC-23 takes an action: encrypt (user_password needed, owner_password optional, rights default to all allowed), decrypt (password needed) or permissions (owner_password and at least one right needed). Passwords are 6 to 128 characters (decrypt: 1 to 128); the owner password must differ from the user password. It answers 202 with job_id and action.
- DECISION FOR THE PRODUCT OWNER: the story says a password must not be stored. The worker is not built, so a password cannot be handed over at once. Taken as the safe default: the password is sealed (AES-256-GCM, key from SECRET_CIPHER_KEY) in the operation record, never kept in the clear, never written to the audit entry, an error or an answer, and meant to be removed by the worker as soon as it is used. If you prefer that passwords are never kept at all, the worker has to be called at once and the request cannot wait in a queue. Logged Suggested.
- The audit entry holds the action, the rights and whether an owner password was set (has_owner_key); the audit writer hides any detail whose name contains the word password.
- A new setting is read: SECRET_CIPHER_KEY (name already in .env.example, 16 characters or more). The test environment uses its own non-secret key; any other environment must set it.
- The original is never changed: the result is a new document. A source in quarantine, failed or not yet checked is refused on document_id; another tenant's document answers 404; the platform administrator answers 403.
- The operation route (API-DOC-36) shows kind protect and never shows a password. 429 rate limiting is still not wired. The worker is not built, and nothing removes the sealed password yet (worker story).
- API-DOC-25 is a PUT and now answers 202 with job_id (the draft contract showed 200), like the other operations whose result is a new document. mode set (default) takes bookmarks (0 to 500; title 1 to 200 characters, page from 1, level 1 to 6, first level 1, a level at most one deeper than the one before; an empty list removes them all) and marks them generated false. mode generate takes max_level (1 to 6, default 3) and marks the result generated true.
- Generating bookmarks from the detected structure needs the worker and the structure step; only the request is built. Reading the current bookmarks is not in this story (no route in the contract).
- A page outside the document is named (bookmarks[n].page); when the page count of the document is not known yet the request is refused on bookmarks. A source in quarantine, failed or not yet checked is refused on document_id; another tenant answers 404; the platform administrator answers 403.
- Limits (500 bookmarks, 6 levels, 200 characters) are Suggested defaults for KCHSL to confirm. The operation route (API-DOC-36) shows kind outline. 429 rate limiting is still not wired.

## Go / no-go
Open until the release closes. The decision is the product owner's.
