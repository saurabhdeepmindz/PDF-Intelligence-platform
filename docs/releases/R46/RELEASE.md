# Release R46

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Release R46 starts with metadata extraction (US-EXT01-007): the layout route gives the author, title, dates, producer, language, version and page size the file says about itself; a property the file does not carry reads 'not available' and is never guessed; the properties are kept apart from the custom metadata given at upload. The reader engine id moves to native-light-7.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-EXT01-007 Metadata extraction: platform rules (API-CNT-02 (properties added)) | ST-EXT01-007-BE-01 | S94 |
| US-EXT01-008 Multi-language and right-to-left text: platform rules (API-CNT-01 and API-CNT-02 (script, language, direction added)) | ST-EXT01-008-BE-01 to BE-02 | S95 |
| US-EXT01-009 Mathematical and special content: platform rules (API-CNT-02 (formulae added)) | ST-EXT01-009-BE-01 | S96 |

Next: US-EXT01-008 multi-language and right-to-left text, then 009 and 010, the security pack.

## Sprints
S94 (built and closed 14 Dec 2026; see `sprints/S94/test-results/summary.md`).
S95 (built and closed 14 Dec 2026; see `sprints/S95/test-results/summary.md`).
S96 (built and closed 14 Dec 2026; see `sprints/S96/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S94 | the previous closing run (1623 Jest, 1339 pytest) | `sprints/S94/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1627 Jest passed; 1342 pytest passed, 27 skipped |
| S95 | the previous closing run (1627 Jest, 1342 pytest) | `sprints/S95/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1636 Jest passed; 1346 pytest passed, 27 skipped |
| S96 | the previous closing run (1636 Jest, 1346 pytest) | `sprints/S96/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1643 Jest passed; 1349 pytest passed, 27 skipped |

## Open in this release
- Properties come from the information of the file and its catalogue; the XMP packet is not read.
- Storing the properties into the metadata catalogue of the document (as searchable fields) awaits the product owner; they are kept with the extracted content now.
- A font with glyph codes and no ToUnicode table still cannot be read and is reported with a reason.
- The language is named only when the script says it; Latin, Arabic, Devanagari and Han name none, since several languages share them. A language detector would be a later, replaceable engine.
- Right-to-left runs are taken as stored in logical order within a run and ordered right to left between runs; files that store Arabic glyphs in visual order within one run are not reversed.
- Ligature and shaping forms are mapped as the table gives them, no normalisation.
- A formula is a line of a page with a power, an index, a fraction bar or mathematical signs; matrices, roots with a bar, big operators with limits and multi-line equations are read as lines and may be marked for review.
- Fonts that carry symbols with no table (for example the Symbol font) cannot be mapped and show as unreadable.
- Formulae are listed on the layout route only; the text route keeps them as ordinary text.

## Go / no-go
Open until the release closes. The decision is the product owner's.
