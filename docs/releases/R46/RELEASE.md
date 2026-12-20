# Release R46

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Release R46 starts with metadata extraction (US-EXT01-007): the layout route gives the author, title, dates, producer, language, version and page size the file says about itself; a property the file does not carry reads 'not available' and is never guessed; the properties are kept apart from the custom metadata given at upload. The reader engine id moves to native-light-7.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-EXT01-007 Metadata extraction: platform rules (API-CNT-02 (properties added)) | ST-EXT01-007-BE-01 | S94 |

Next: US-EXT01-008 multi-language and right-to-left text, then 009 and 010, the security pack.

## Sprints
S94 (built and closed 14 Dec 2026; see `sprints/S94/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S94 | the previous closing run (1623 Jest, 1339 pytest) | `sprints/S94/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1627 Jest passed; 1342 pytest passed, 27 skipped |

## Open in this release
- Properties come from the information of the file and its catalogue; the XMP packet is not read.
- Storing the properties into the metadata catalogue of the document (as searchable fields) awaits the product owner; they are kept with the extracted content now.

## Go / no-go
Open until the release closes. The decision is the product owner's.
