# Release R48

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Image pre-processing (US-OCR01-004): before a scanned page is read, a copy of its picture is cleaned with the steps of a profile: contrast stretched, made black and white, speckle removed, turned upright (quarter turns, chosen by trying each and keeping the one that reads best) and straightened (tilt measured from the lines of ink). The profile is the query cleanup (default, none, or a list of steps). Each page lists the steps that changed it and the words are mapped back to the place they have on the original picture, which is never changed. The settings of the result include the profile, so each profile keeps its own result.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OCR01-004 Image pre-processing: platform rules (API-CNT-08 (cleanup added)) | ST-OCR01-004-BE-01, ST-OCR01-004-BE-02 | S100 |

Next: US-OCR01-005 (multi-language OCR).

## Sprints
S100 (built and closed 14 Dec 2026; see `sprints/S100/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S100 | the previous closing run (1674 Jest, 1425 pytest) | `sprints/S100/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1688 Jest passed; 1429 pytest passed, 28 skipped |

## Open in this release
- Orientation is found by trying the engine on each quarter turn; a real engine may give a direct answer.
- Tilt is searched between -8 and +8 degrees; a larger tilt is not straightened.
- A tenant-level default profile is not built yet (the request chooses; default is every step).
- The clean-up is tuned on the stand-in engine and its test typeface; it must be tuned again on real scans with the real engine.

## Go / no-go
Open until the release closes. The decision is the product owner's.
