# Release R48

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Image pre-processing (US-OCR01-004): before a scanned page is read, a copy of its picture is cleaned with the steps of a profile: contrast stretched, made black and white, speckle removed, turned upright (quarter turns, chosen by trying each and keeping the one that reads best) and straightened (tilt measured from the lines of ink). The profile is the query cleanup (default, none, or a list of steps). Each page lists the steps that changed it and the words are mapped back to the place they have on the original picture, which is never changed. The settings of the result include the profile, so each profile keeps its own result.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OCR01-004 Image pre-processing: platform rules (API-CNT-08 (cleanup added)) | ST-OCR01-004-BE-01, ST-OCR01-004-BE-02 | S100 |
| US-OCR01-005 Multi-language OCR: platform rules (API-CNT-08 (languages added); API-TEN-04/09/10 (setting ocr_languages added)) | ST-OCR01-005-BE-01 | S101 |
| US-OCR01-006 Searchable PDF output: platform rules (none (no route of its own yet)) | ST-OCR01-006-BE-01, ST-OCR01-006-BE-02 | S102 |

Next: US-OCR01-005 (multi-language OCR).

## Sprints
S100 (built and closed 14 Dec 2026; see `sprints/S100/test-results/summary.md`).
S101 (built and closed 14 Dec 2026; see `sprints/S101/test-results/summary.md`).
S102 (built and closed 14 Dec 2026; see `sprints/S102/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S100 | the previous closing run (1674 Jest, 1425 pytest) | `sprints/S100/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1688 Jest passed; 1429 pytest passed, 28 skipped |
| S101 | the previous closing run (1688 Jest, 1429 pytest) | `sprints/S101/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1696 Jest passed; 1433 pytest passed, 28 skipped |
| S102 | the previous closing run (1696 Jest, 1433 pytest) | `sprints/S102/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1708 Jest passed; 1433 pytest passed, 28 skipped |

## Open in this release
- Orientation is found by trying the engine on each quarter turn; a real engine may give a direct answer.
- Tilt is searched between -8 and +8 degrees; a larger tilt is not straightened.
- A tenant-level default profile is not built yet (the request chooses; default is every step).
- The clean-up is tuned on the stand-in engine and its test typeface; it must be tuned again on real scans with the real engine.
- The stand-in engine has the English pack only; the other languages of the catalogue are known but not active, so they are refused until a real engine with those packs is chosen.
- The language of a word comes from its script and the languages asked for; it is not detected from the words themselves, so two languages in one script (Hindi and Marathi) give null when both are asked for.
- The tenant setting is part of the tenant settings contract (additive field, group ocr).
- The list of languages available is shown in the refusal; a list route comes with the engine list (US-OCR01-008).
- No route starts the searchable PDF yet: the story says it has no route of its own. A route such as POST /documents/{id}/operations/searchable-pdf is a product-owner decision (it would follow the operation pattern of the other document operations).
- Files whose cross-references are compressed (PDF 1.5 cross-reference streams) or that are protected by a password cannot be extended and are refused with the reason.
- The text layer uses one invisible font that maps its own codes to Unicode, so any script can be searched; the word width is fitted by horizontal scaling from the recorded box.
- The new version starts the normal processing job like any new version.
- Checked with an independent reader (pypdf): the text of the pages is read back.

## Go / no-go
Open until the release closes. The decision is the product owner's.
