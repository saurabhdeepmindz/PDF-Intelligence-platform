# Release R58

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Schema-driven data extraction (US-INS01-004, AI-04): the caller sends a target schema (the values wanted: name, type string, number, integer, boolean or date, a description, and limits such as an enum, a length, a minimum and a maximum, and which are required) to POST /content/extractions (API-CNT-11, right documents:read). The platform answers at once with 200 (the product owner chose this instead of the 202 of the first draft, because the worker and the table ai_results are not built; nothing is queued or stored). Each value is typed (a date as an ISO date, a number as a number) and carries a citation to its source (page, block, section, place, text as written) and a confidence, flagged for review below a limit (default 60%). A value that is not in the document is returned empty with a reason and is never invented. Every value found is checked against the supplied schema before it is returned; one that does not fit is returned empty with status rejected and the reason. The model sits behind a port with a stand-in that reads the value next to its label.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-INS01-004 Schema-driven data extraction: platform rules (API-CNT-11) | ST-INS01-004-BE-01, ST-INS01-004-BE-02, ST-INS01-004-BE-03, ST-INS01-004-BE-04, ST-INS01-004-BE-05 | S130 |
| US-INS01-005 Question answering over a document: platform rules (API-CNT-12) | ST-INS01-005-BE-01, ST-INS01-005-BE-02, ST-INS01-005-BE-03, ST-INS01-005-BE-04, ST-INS01-005-BE-05 | S131 |
| US-INS01-006 Translation: platform rules (API-CNT-09, API-CNT-10 (extended)) | ST-INS01-006-BE-01, ST-INS01-006-BE-02, ST-INS01-006-BE-03 | S132 |

Next: US-INS01-005 (question answering, API-CNT-12).

## Sprints
S130 (built and closed 14 Dec 2026; see `sprints/S130/test-results/summary.md`).
S131 (built and closed 14 Dec 2026; see `sprints/S131/test-results/summary.md`).
S132 (built and closed 14 Dec 2026; see `sprints/S132/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S130 | the previous closing run (2063 Jest, 1750 pytest) | `sprints/S130/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2072 Jest passed; 1756 pytest passed, 31 skipped |
| S131 | the previous closing run (2072 Jest, 1756 pytest) | `sprints/S131/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2080 Jest passed; 1761 pytest passed, 31 skipped |
| S132 | the previous closing run (2080 Jest, 1761 pytest) | `sprints/S132/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2090 Jest passed; 1767 pytest passed, 31 skipped |

## Open in this release
- A real extraction model is not connected; the stand-in reads the value that stands right after the name of the field (Invoice No: INV-1) and finds nothing without a label (low confidence by design).
- The answer is given at once (200) instead of the 202 of the first draft: a worker and a result store (ai_results) can bring back the queued form later (decision of the product owner, option 1).
- Right documents:read for API-CNT-11 is Suggested for KCHSL.
- Values are single (no list or nested object in a schema); a schema with arrays or nested objects is a later extension.
- Rate limiting (429) is not wired into the test stack.
- A real question-answering model is not connected; the stand-in answers with the sentences that share the most words with the question (low confidence by design) and does not combine facts from several places.
- The stand-in answers in the language of the document; answering in the language of the question needs the real model.
- The question and the answer are audited as digests, not as text (Suggested: KCHSL to confirm whether the text must be kept).
- Right documents:read for API-CNT-12 is Suggested for KCHSL.
- Rate limiting (429) is not wired into the test stack.
- A real translation model is not connected; the stand-in swaps common words of Spanish, French and German only (low confidence by design); a language it does not offer gets a plain note.
- Human review: for_review is kept with the queued job; the review queue and the release of a reviewed translation come with the review module (REV) and the worker; nothing is released or stored yet.
- The source language is not detected (the model is told only the target language).
- A translation is never kept by these routes (no ai_results table yet); the worker and the table follow later.
- Rate limiting (429) is not wired into the test stack.

## Go / no-go
Open until the release closes. The decision is the product owner's.
