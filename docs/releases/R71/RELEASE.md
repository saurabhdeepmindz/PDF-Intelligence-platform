# Release R71

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Feedback and collaboration (module 25 FBK, epic EPIC-FBK-01): feedback left on a place in a document, types, replies, status, visibility, windows, assignments, exports, highlights and private notes. Stories are built one by one: 003 types, 002 anchored feedback, 008 list and read, 005 replies, 006 status, 007 visibility, 004 context linkage, 009 windows, 011 assignments, 010 export, 012 highlights and notes, then the security pack 013. The screen story 001 is built last, after the system guide and the wireframes.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-FBK01-003 Feedback types: platform rules (API-FBK-08, API-FBK-09, API-FBK-10 (new)) | ST-FBK01-003-BE-01, ST-FBK01-003-BE-02, ST-FBK01-003-BE-03, ST-FBK01-003-BE-04 | S182 |
| US-FBK01-002 Anchored feedback: server rules (API-FBK-01) | ST-FBK01-002-BE-01, ST-FBK01-002-BE-02, ST-FBK01-002-BE-03, ST-FBK01-002-BE-04 | S183 |
| US-FBK01-008 Admin feedback console: server rules (API-FBK-02, API-FBK-03) | ST-FBK01-008-BE-01, ST-FBK01-008-BE-02, ST-FBK01-008-BE-03, ST-FBK01-008-BE-04, ST-FBK01-008-BE-05 | S184 |
| US-FBK01-005 Threaded replies: server rules (API-FBK-04, API-FBK-11) | ST-FBK01-005-BE-01, ST-FBK01-005-BE-02, ST-FBK01-005-BE-03, ST-FBK01-005-BE-04, ST-FBK01-005-BE-05 | S185 |
| US-FBK01-006 Status workflow: server rules (API-FBK-05, API-FBK-12, API-FBK-13) | ST-FBK01-006-BE-01, ST-FBK01-006-BE-02, ST-FBK01-006-BE-03, ST-FBK01-006-BE-04, ST-FBK01-006-BE-05 | S186 |

Next: US-FBK01-002 (leave feedback on a place in a document).

## Sprints
S182 (built and closed 14 Dec 2026; see `sprints/S182/test-results/summary.md`).
S183 (built and closed 14 Dec 2026; see `sprints/S183/test-results/summary.md`).
S184 (built and closed 14 Dec 2026; see `sprints/S184/test-results/summary.md`).
S185 (built and closed 14 Dec 2026; see `sprints/S185/test-results/summary.md`).
S186 (built and closed 14 Dec 2026; see `sprints/S186/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S182 | the previous closing run (2766 Jest, 2838 pytest) | `sprints/S182/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2784 Jest passed; 2842 pytest passed, 39 skipped |
| S183 | the previous closing run (2784 Jest, 2842 pytest) | `sprints/S183/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2798 Jest passed; 2847 pytest passed, 39 skipped |
| S184 | the previous closing run (2798 Jest, 2847 pytest) | `sprints/S184/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2811 Jest passed; 2851 pytest passed, 39 skipped |
| S185 | the previous closing run (2811 Jest, 2851 pytest) | `sprints/S185/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2826 Jest passed; 2855 pytest passed, 39 skipped |
| S186 | the previous closing run (2826 Jest, 2855 pytest) | `sprints/S186/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2840 Jest passed; 2859 pytest passed, 39 skipped |

## Open in this release
- The feedback type names can be translated per tenant; the language of the reader is asked for with the query language; the platform does not yet pick it from the profile of the user.
- The types are kept per tenant; a type cannot be deleted, only retired, so the list grows (at most 50).
- New rights feedback:read, feedback:write and feedback:manage were added to the rights catalogue; the Tenant Admin and Reviewer roles hold manage, the others read and write. KCHSL may want other roles.
- The 429 rate-limit answer cannot be tested yet.
- No Python step is planned for this story.
- The box that collects feedback is a client-side component (AC-FBK-05); it is built with the screens, after the system guide and the wireframes.
- Feedback is kept with the version the document has when it is left; the place is checked against the text of that version. Following the feedback to a newer version is done by the comparison that already exists.
- An end user can leave feedback only on a published document; the check of the audience of the publication (who may open it) is not repeated here. {blue}Suggested; KCHSL to confirm.{/blue}
- Visibility, status, windows and assignments are filled in by the stories that follow; the feedback starts as pending and visible to members.
- The 429 rate-limit answer cannot be tested yet.
- The screen of the console (list grouped by document and section, filters, counts) is a client screen; it is built after the system guide and the wireframes.
- Who sees which feedback is for now: managers all, other readers their own; the per-document visibility rule comes with US-FBK01-007. {blue}Suggested; KCHSL to confirm.{/blue}
- The replies of one piece of feedback are an empty list until US-FBK01-005.
- The 429 rate-limit answer cannot be tested yet.
- The notice to the author of feedback is recorded in the audit trail; sending the mail or in-app message comes with the notification module (module 26).
- The 15-minute window for changing a reply and the 4000-character limit are {blue}Suggested; KCHSL to confirm.{/blue}
- Who may reply: the roles that manage feedback and the person who wrote the feedback. {blue}Suggested; KCHSL to confirm.{/blue}
- The reply box and the thread view are client screens, built after the system guide and the wireframes.
- Editing by another person and after the window are tested in unit tests only; the test stack signs in as one user and cannot wait 15 minutes.
- The 429 rate-limit answer cannot be tested yet.
- Any status may move to any other status of the list; a fixed order is not enforced. {blue}Suggested; KCHSL to confirm.{/blue}
- The first status of the list is the status of new feedback; the tenant must keep a status while feedback holds it.
- The notice to the author is recorded in the audit trail until the notification module (module 26) exists.
- The status screens (change, history, list of statuses) are client screens, built after the system guide and the wireframes.
- The 429 rate-limit answer cannot be tested yet.

## Go / no-go
Open until the release closes. The decision is the product owner's.
