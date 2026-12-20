# Release R44

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Text extraction (US-EXT01-001): the platform gives the text of a document page by page, in reading order, with the box of each block in points from the top left corner of the page (API-CNT-01). The text is read the first time it is asked for and kept for that version of the document. A light reader of native PDFs is the engine of the first release; it sits behind a port so another engine can replace it without a change in the answer.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-EXT01-001 Text extraction: server rules (API-CNT-01) | ST-EXT01-001-BE-01 to BE-04 | S88 |
| US-EXT01-003 Font and style signals: platform rules (API-CNT-01 (fields added)) | ST-EXT01-003-BE-01 to BE-02 | S89 |
| US-EXT01-002 Layout analysis: server rules (API-CNT-02) | ST-EXT01-002-BE-01 to BE-04 | S90 |

Next: US-EXT01-002 layout analysis (API-CNT-02); then 003 to 009 (fonts, noise removal, outline, links, metadata, languages, formulae) and 010, the security pack.

## Sprints
S88 (built and closed 14 Dec 2026; see `sprints/S88/test-results/summary.md`).
S89 (built and closed 14 Dec 2026; see `sprints/S89/test-results/summary.md`).
S90 (built and closed 14 Dec 2026; see `sprints/S90/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S88 | the previous closing run (1566 Jest, 1319 pytest) | `sprints/S88/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1586 Jest passed; 1324 pytest passed, 27 skipped |
| S89 | the previous closing run (1586 Jest, 1324 pytest) | `sprints/S89/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1591 Jest passed; 1325 pytest passed, 27 skipped |
| S90 | the previous closing run (1591 Jest, 1325 pytest) | `sprints/S90/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1601 Jest passed; 1329 pytest passed, 27 skipped |

## Open in this release
- The light reader handles native PDFs with simple fonts (Type 1 and TrueType with a standard encoding); a font it cannot decode (for example a font with its own glyph names or a composite font) is reported on the page with the reason and the other text is kept. Widths of text are estimated, so the width of a box is approximate.
- Reading order is top to bottom, left to right; multi-column pages are handled by the layout story (US-EXT01-002).
- The text is read on first request and kept (a stand-in for the extraction step of the pipeline, which is not built); a rule for re-reading after an engine change is not built.
- Pages that are scans (images only) come back with no blocks; recognition belongs to the OCR module.
- A password-protected file answers CONTENT_UNREADABLE (such files are already refused at upload).
- Role A4 may read the content (the contract names A1, A2, A5, A6): a suggestion for KCHSL.
- Bold and italic are taken from the font name, the font descriptor flags and the font weight; a font that carries none of these is shown as regular.
- Colour is the fill colour at the moment of the text (grey, RGB, four-colour); other colour spaces (for example named colours) show as the last colour read, black by default.
- The body size is the size with the most characters on the page.
- A reading made by another engine is replaced on the next request (one row per version is kept).
- Block types are decided by size, weight, position, repetition across pages and patterns of the text; the thresholds are suggestions to be checked on real documents (header or footer: top or bottom 6 percent of the page; heading: 1.15 times the body size or a short bold line; title: 1.5 times the body size on the first page).
- Columns are found from empty strips with at least three blocks on each side; a table can be mistaken for columns (tables belong to a later module).
- A gap of two sizes between pieces of text on a line starts a new block (it was four); the reading is made again for documents read by the earlier engine.
- Pages that are scans have no blocks; recognition belongs to the OCR module.
- The thresholds and the review limit of 0.7 are suggestions for KCHSL to confirm.

## Go / no-go
Open until the release closes. The decision is the product owner's.
