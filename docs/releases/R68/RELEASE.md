# Release R68

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Publishing of documents (module 22 PUB, epic EPIC-PUB-01): publish an approved review, take it off publication, say who may see it, and publish or expire it on a date. Stories are built in the order 001 publish and unpublish, 002 audience, 008 schedule, then the viewer rules and the security pack. The viewer components themselves are built last, in the client-side stream.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-PUB01-001 Publish and unpublish: server rules (API-REV-09, API-REV-10) | ST-PUB01-001-BE-01, ST-PUB01-001-BE-02, ST-PUB01-001-BE-03, ST-PUB01-001-BE-04, ST-PUB01-001-BE-05 | S160 |
| US-PUB01-002 Audience and access rules: server rules (API-REV-11, API-REV-12) | ST-PUB01-002-BE-01, ST-PUB01-002-BE-02, ST-PUB01-002-BE-03, ST-PUB01-002-BE-04, ST-PUB01-002-BE-05 | S161 |
| US-PUB01-008 Scheduled publishing and expiry: server rules (API-REV-13) | ST-PUB01-008-BE-01, ST-PUB01-008-BE-02, ST-PUB01-008-BE-03, ST-PUB01-008-BE-04, ST-PUB01-008-BE-05 | S162 |
| US-PUB01-009 Security pack of publishing (API-REV-09 to API-REV-13 (all routes of the epic)) | ST-PUB01-009-IN-01 | S163 |
| US-PUB01-006 Download and export controls: server rules (API-REV-16, API-REV-17 (new)) | ST-PUB01-006-BE-01, ST-PUB01-006-BE-02, ST-PUB01-006-BE-03, ST-PUB01-006-BE-04, ST-PUB01-006-BE-05 | S164 |
| US-PUB01-005 Theme of the viewer: tenant settings (API-TEN-10, API-TEN-04 (settings extended); viewer read follows (API-REV-14)) | ST-PUB01-005-BE-01, ST-PUB01-005-BE-02 | S165 |
| US-PUB01-003 Read a published document: server rules (API-REV-14 (new)) | ST-PUB01-003-BE-01, ST-PUB01-003-BE-02 | S166 |
| US-PUB01-004 Original file of a published document: server rules (API-REV-15 (new)) | ST-PUB01-004-BE-01, ST-PUB01-004-BE-02 | S167 |
| US-PUB01-009 Security pack of the viewer routes (API-REV-14 to API-REV-17 (viewer routes and controls)) | ST-PUB01-009-IN-01 | S168 |

Next: US-PUB01-002 (audience and access rules, API-REV-11, API-REV-12).

## Sprints
S160 (built and closed 14 Dec 2026; see `sprints/S160/test-results/summary.md`).
S161 (built and closed 14 Dec 2026; see `sprints/S161/test-results/summary.md`).
S162 (built and closed 14 Dec 2026; see `sprints/S162/test-results/summary.md`).
S163 (built and closed 14 Dec 2026; see `sprints/S163/test-results/summary.md`).
S164 (built and closed 14 Dec 2026; see `sprints/S164/test-results/summary.md`).
S165 (built and closed 14 Dec 2026; see `sprints/S165/test-results/summary.md`).
S166 (built and closed 14 Dec 2026; see `sprints/S166/test-results/summary.md`).
S167 (built and closed 14 Dec 2026; see `sprints/S167/test-results/summary.md`).
S168 (built and closed 14 Dec 2026; see `sprints/S168/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S160 | the previous closing run (2434 Jest, 2373 pytest) | `sprints/S160/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2450 Jest passed; 2379 pytest passed, 35 skipped |
| S161 | the previous closing run (2450 Jest, 2379 pytest) | `sprints/S161/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2467 Jest passed; 2384 pytest passed, 35 skipped |
| S162 | the previous closing run (2467 Jest, 2384 pytest) | `sprints/S162/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2488 Jest passed; 2389 pytest passed, 35 skipped |
| S163 | the previous closing run (2488 Jest, 2389 pytest) | `sprints/S163/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2490 Jest passed; 2469 pytest passed, 36 skipped |
| S164 | the previous closing run (2490 Jest, 2469 pytest) | `sprints/S164/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2501 Jest passed; 2473 pytest passed, 36 skipped |
| S165 | the previous closing run (2501 Jest, 2473 pytest) | `sprints/S165/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2512 Jest passed; 2475 pytest passed, 36 skipped |
| S166 | the previous closing run (2512 Jest, 2475 pytest) | `sprints/S166/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2526 Jest passed; 2480 pytest passed, 36 skipped |
| S167 | the previous closing run (2526 Jest, 2480 pytest) | `sprints/S167/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2536 Jest passed; 2484 pytest passed, 36 skipped |
| S168 | the previous closing run (2536 Jest, 2484 pytest) | `sprints/S168/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2536 Jest passed; 2582 pytest passed, 37 skipped |

## Open in this release
- All PUB defaults are Suggested for KCHSL: the right publish:publish (Publisher role), a note of up to 500 characters, a repeat answers 200 with changed false, a newer version replaces the published one.
- Publishing reads the status approved of the review; a review that is changed after approval cannot happen (an approved review is closed), so the published revision stays the approved one.
- The 429 rate-limit answer is not wired into the test stack.
- All PUB defaults are Suggested for KCHSL: the right publish:publish for reading and setting the audience, all users until set, names compared exactly (case counts), a selected audience needs at least one name.
- The check at every opening (mayOpen) is built and tested as a service rule; the route that serves a published document to a reader comes with the viewer in the client-side stream and must call it, with the roles and groups the consuming application sends with the request.
- The 429 rate-limit answer is not wired into the test stack.
- The scheduled job that calls runDue every minute does not exist yet (the event worker has no scheduler); until it does, a schedule is stored and shown but nothing runs at the time. Owner: product owner, with the workers and scheduler item.
- All PUB defaults are Suggested for KCHSL: right publish:publish, future times within 3650 days, expiry after publication, only approved reviews can be scheduled, status expired keeps the document stored, a skipped summer-time hour is refused and the first of a repeated hour is meant.
- Only one scheduled job must run at a time; two jobs at once could write the same publication twice.
- The 429 rate-limit answer is not wired into the test stack.
- The publication race found by the pack is fixed (compare-and-set on state, version and revision; the loser answers as a repeat or 409 PUBLICATION_CHANGED).
- Viewer stories US-PUB01-003 to 007 (structured viewer, original PDF viewer, theming, download and export controls, accessibility) have no route in the contract. Their server side (a read route that serves a published document and calls mayOpen with the reader's roles and groups, a download control with a record of each download, theming fields) needs a decision: add routes to the contract now, or build them with the client-side stream.
- The scheduled job that calls runDue is not built; the 429 rate-limit answer cannot be tested yet.
- All PUB defaults are Suggested for KCHSL.
- The viewer routes were added to the contract at the product owner's go-ahead: API-REV-14 (read a published document), API-REV-15 (original file), API-REV-16 and API-REV-17 (controls, this sprint); the theme goes into the tenant settings.
- The controls are enforced where a document is served (the file route, next sprints); until then they are stored and shown.
- All PUB defaults are Suggested for KCHSL: everything allowed until blocked, the right publish:publish.
- The 429 rate-limit answer is not wired into the test stack.
- The theme is kept as tenant settings; the viewer read (API-REV-14, next) shows the effective theme.
- All PUB defaults are Suggested for KCHSL, including the colours, the font list and the 4.5 to 1 limit.
- The 429 rate-limit answer is not wired into the test stack.
- The reader roles and groups are sent in the request by the consuming application; the platform does not know them itself. {blue}Suggested; KCHSL to confirm.{/blue}
- Every successful read is not written to the audit trail (only refusals), to keep the trail small; the download of the original file will be recorded (next sprint).
- The 429 rate-limit answer is not wired into the test stack.
- The file is sent from the stored original; a repaired copy is not offered here. {blue}Suggested; KCHSL to confirm.{/blue}
- Print and copy are enforced by the viewer (client-side stream) using the controls the read returns; the platform can only enforce download.
- The 429 rate-limit answer is not wired into the test stack.
- The pack found no defect in the viewer routes; a blocked download stayed blocked for every request variant tried (query, headers, path variants, six readers at once).
- The scheduled job that calls runDue (publish and expire on a date) is not built; an expiry moment that has passed is already honoured by the read and the file.
- The 429 rate-limit answer cannot be tested yet.
- US-PUB01-007 (accessibility of the viewer) is client-side only: the read gives level and order for headings, the page itself is built in the client-side stream.
- All PUB defaults are Suggested for KCHSL.

## Go / no-go
Open until the release closes. The decision is the product owner's.
