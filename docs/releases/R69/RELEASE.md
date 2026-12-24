# Release R69

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Generation, conversion and export of documents (module 23 GEN, epic EPIC-GEN-01): export the structured content in several formats, convert PDF to Office formats and Office, HTML or images to PDF, generate PDFs from templates, and re-assemble an edited document. Stories are built one by one in the order 001 export, 003 to PDF, 004 templates, 002 to Office formats, 005 re-assemble, then the security pack 006.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-GEN01-001 Export structured output: server rules (API-DOC-26 (answers 201), API-DOC-38 (new)) | ST-GEN01-001-BE-01, ST-GEN01-001-BE-02, ST-GEN01-001-BE-03, ST-GEN01-001-BE-04, ST-GEN01-001-BE-05 | S169 |
| US-GEN01-003 Convert Office, HTML or images to PDF: server rules (API-DOC-27) | ST-GEN01-003-BE-01, ST-GEN01-003-BE-02, ST-GEN01-003-BE-03, ST-GEN01-003-BE-04, ST-GEN01-003-BE-05 | S170 |
| US-GEN01-004 Template-based PDF generation: server rules (API-DOC-28, API-DOC-39, API-DOC-40) | ST-GEN01-004-BE-01, ST-GEN01-004-BE-02, ST-GEN01-004-BE-03, ST-GEN01-004-BE-04, ST-GEN01-004-BE-05 | S171 |
| US-GEN01-005 Re-assemble edited document: platform rules (-) | ST-GEN01-005-BE-01, ST-GEN01-005-BE-02, ST-GEN01-005-BE-03 | S172 |
| US-GEN01-002 PDF to Office formats: platform rules (-) | ST-GEN01-002-BE-01, ST-GEN01-002-BE-02, ST-GEN01-002-BE-03 | S173 |
| US-GEN01-006 Security pack of generation, conversion and export (API-DOC-26, API-DOC-27, API-DOC-28, API-DOC-38, API-DOC-39, API-DOC-40 (all routes of the epic)) | ST-GEN01-006-IN-01 | S174 |

Next: US-GEN01-003 (convert Office, HTML or images to PDF, API-DOC-27).

## Sprints
S169 (built and closed 14 Dec 2026; see `sprints/S169/test-results/summary.md`).
S170 (built and closed 14 Dec 2026; see `sprints/S170/test-results/summary.md`).
S171 (built and closed 14 Dec 2026; see `sprints/S171/test-results/summary.md`).
S172 (built and closed 14 Dec 2026; see `sprints/S172/test-results/summary.md`).
S173 (built and closed 14 Dec 2026; see `sprints/S173/test-results/summary.md`).
S174 (built and closed 14 Dec 2026; see `sprints/S174/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S169 | the previous closing run (2536 Jest, 2582 pytest) | `sprints/S169/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2563 Jest passed; 2585 pytest passed, 37 skipped |
| S170 | the previous closing run (2563 Jest, 2585 pytest) | `sprints/S170/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2592 Jest passed; 2588 pytest passed, 37 skipped |
| S171 | the previous closing run (2592 Jest, 2588 pytest) | `sprints/S171/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2619 Jest passed; 2592 pytest passed, 37 skipped |
| S172 | the previous closing run (2619 Jest, 2592 pytest) | `sprints/S172/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2634 Jest passed; 2595 pytest passed, 37 skipped |
| S173 | the previous closing run (2634 Jest, 2595 pytest) | `sprints/S173/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2650 Jest passed; 2598 pytest passed, 37 skipped |
| S174 | the previous closing run (2650 Jest, 2598 pytest) | `sprints/S174/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2651 Jest passed; 2658 pytest passed, 38 skipped |

## Open in this release
- API-DOC-26 answers 201 with the export instead of 202 with a job, because the export is made in the request; the file has its own route (API-DOC-38). {blue}Suggested; KCHSL to confirm.{/blue}
- Large documents (up to 2000 sections) are exported in the request; a very long export would need a job. Not seen in tests.
- The export of a document whose review is not approved is allowed (the sections as edited so far, with the review revision named); only quarantined, failed and unchecked documents are refused. {blue}Suggested; KCHSL to confirm.{/blue}
- The Python step class of the LLD is not built: nothing in this story is done outside the platform.
- The 429 rate-limit answer cannot be tested yet.
- The converter is a stand-in: the text and the tables are kept as text pages in one font; the layout, fonts, colours and pictures of an Office file are not kept. {blue}Suggested; KCHSL to confirm or choose a full-fidelity engine.{/blue}
- API-DOC-27 answers 202 and the document is taken in like an upload (the job is the upload job), roles A1, A2 and A4 (the contract named A5 too). {blue}Suggested.{/blue}
- Only PNG without transparency or interlacing (8-bit grey, colour, palette) and baseline or progressive JPEG are placed; other pictures are refused with the reason.
- The Python step of the LLD is not built: the conversion is made in the request.
- The 429 rate-limit answer cannot be tested yet.
- A template is text with named blanks {{name}} (letters, certificates and reports); there is no layout design, and the PDF is text pages in one font; a certificate and a report carry the name of the template as a heading. {blue}Suggested; KCHSL to confirm or to choose a layout engine.{/blue}
- Two contracts were added so that templates can be made and listed: API-DOC-39 (make) and API-DOC-40 (list); there is no change or delete of a template yet. {blue}Suggested.{/blue}
- API-DOC-28 answers 202 like an upload and the documents are made in the request (no separate job), at most 100 rows, roles A1, A2, A4 (the contract had A5 too). {blue}Suggested.{/blue}
- When one document of a list is refused, the ones already made are removed (soft delete) and the refusal is answered.
- The Python step of the LLD is not built: the PDFs are made in the request.
- The 429 rate-limit answer cannot be tested yet.
- The clean file is a PDF or DOCX made from the sections of the review (no page marks); the layout of the original is not kept. {blue}Suggested; KCHSL to confirm.{/blue}
- The rules run inside the export operation (API-DOC-26, assemble true); there is no route of its own. A review that is not approved, or no review, is refused unless the tenant setting allow_draft_assembly is on (off by default); a draft is marked DRAFT in its title. {blue}Suggested.{/blue}
- Each re-assembly is kept beside the original with its own number (1, 2, 3 ...); it is not a new version of the document in the version list. {blue}Suggested: KCHSL to say if it should also be a new document version.{/blue}
- The Python step of the LLD is not built: the file is made in the request.
- The 429 rate-limit answer cannot be tested yet.
- Audit writer: the retry was widened (8 to 40 tries) after a flaky 500 of PUB (AUDIT_APPEND_FAILED under load). The audit lines of one tenant are still written one after another in one chain, so a very busy tenant can still wait; a faster design (chain per batch) is a later decision. The copy of the writer in the PLT pseudo-code folder was already behind the built file and was not changed.
- AC-GEN-09 asks for a background job with the same status tracking as other jobs; the Office files are made in the request (as the other export formats) and the answer says status completed. {blue}Suggested; KCHSL or the product owner to confirm, or to ask for a job.{/blue}
- The Word, Excel and PowerPoint files hold the sections and the tables (cells kept, merged cells kept in Excel); fonts, colours, layout and pictures of the PDF are not kept, and each picture, chart, table of low confidence and merged cell (in Word and PowerPoint) is listed in the answer with its page. {blue}Suggested; KCHSL to confirm or to choose a conversion engine.{/blue}
- The Excel file uses the workbook writer of the tables, which has no default style entry (a spreadsheet program may show a harmless warning); the files were read back by independent libraries (python-docx, openpyxl, python-pptx) and not yet opened in Word, Excel or PowerPoint themselves.
- The Python step of the LLD is not built: the file is made in the request.
- The 429 rate-limit answer cannot be tested yet.
- The pack found one defect: a value for a blank of a template could hold control characters (for example a NUL); it is now refused with 422 naming the value (the template body already refused them). Fixed in this sprint, with a unit test.
- A body above the size of the whole request (25 MB and a little more) is refused by the router before it is read, so the caller may see the connection closed instead of the 413 answer; a file between the file limit and that size gets the 413 answer and a refusal entry. This is the same on every upload route.
- Six clean copies of one document made at once got six different numbers and six audit entries: no defect.
- The 429 rate-limit answer cannot be tested yet.
- The Python steps (BE-05 or BE-03) of the GEN stories are not built; converters and writers are stand-ins; AC-GEN-09 (background job) is not used; the audit chain is still one-at-a-time per tenant.
- All GEN defaults are Suggested for KCHSL.

## Go / no-go
Open until the release closes. The decision is the product owner's.
