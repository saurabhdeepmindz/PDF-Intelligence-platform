# Release R59

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Key points, obligations and risks (US-INS01-007, AI-07): the platform identifies the key points, obligations, deadlines, risks and action items of a document, some pages or one section. It comes on API-CNT-09 with tasks=key_points (items, flag_below, scope, pages, section_id) and is queued on API-CNT-10. Each item gives the sentence, its page, its clause (the number printed in front of the text, such as 2.1, or else the number and title of its section), its section, block and place, a confidence and a flag for review below a limit (default 60%). A deadline is given as an ISO date other systems can use together with the text it was read from (or a period such as within 15 days, in days); a date that does not exist is not taken. Every answer states that it is a reading of the text of the document and is not legal advice. The model sits behind a port with a stand-in that reads the words of each sentence. At most 200 items are given.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-INS01-007 Key points, obligations & risks: platform rules (API-CNT-09, API-CNT-10 (extended)) | ST-INS01-007-BE-01, ST-INS01-007-BE-02, ST-INS01-007-BE-03 | S133 |
| US-INS01-008 Plain-language rewrite: platform rules (API-CNT-09, API-CNT-10 (extended)) | ST-INS01-007-BE-01, ST-INS01-007-BE-02, ST-INS01-007-BE-03 | S134 |
| US-INS01-010 Source citations & grounding: platform rules (API-CNT-09, API-CNT-10, API-CNT-11, API-CNT-12 (extended)) | ST-INS01-010-BE-01 | S135 |

Next: US-INS01-008 (plain-language rewrite).

## Sprints
S133 (built and closed 14 Dec 2026; see `sprints/S133/test-results/summary.md`).
S134 (built and closed 14 Dec 2026; see `sprints/S134/test-results/summary.md`).
S135 (built and closed 14 Dec 2026; see `sprints/S135/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S133 | the previous closing run (2090 Jest, 1767 pytest) | `sprints/S133/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2099 Jest passed; 1773 pytest passed, 31 skipped |
| S134 | the previous closing run (2099 Jest, 1773 pytest) | `sprints/S134/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2109 Jest passed; 1779 pytest passed, 31 skipped |
| S135 | the previous closing run (2109 Jest, 1779 pytest) | `sprints/S135/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2116 Jest passed; 1782 pytest passed, 31 skipped |

## Open in this release
- A real model is not connected; the stand-in reads the words of each sentence (shall, must, penalty, by a date, within N days) and finds a key point only as the first sentence of a section (low confidence by design).
- A period in months or years is given as text only (period_days is for days and weeks).
- Deadlines are not compared with today's date by the platform; overdue checks are left to the caller.
- The worker and the table ai_results are not built; queued requests stay queued.
- Rate limiting (429) is not wired into the test stack.
- A real rewriting model is not connected; the stand-in writes at the simple and standard levels only (a small list of legal words and phrases, and cuts of long sentences) with low confidence by design; the professional level is said not to be offered.
- The reading measure is words per sentence only; no grade-level formula is used.
- A rewrite is not kept by these routes (no ai_results table yet).
- Rate limiting (429) is not wired into the test stack.
- Keeping the citations with a saved result (AC-INS-44) needs the table ai_results and the worker, which are not built; today no result is kept, so nothing can be checked later from a store (the citations are in each answer).
- The check ties a statement to a place in the text; it cannot judge whether a paraphrased answer is faithful to that text (a model task for the evaluation set).
- Rate limiting (429) is not wired into the test stack.

## Go / no-go
Open until the release closes. The decision is the product owner's.
