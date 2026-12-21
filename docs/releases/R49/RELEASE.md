# Release R49

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Handwriting recognition (US-OCR01-007): with the new query option handwriting=on on API-CNT-08, words the printed reader is not sure of are read again as handwriting and returned with place and confidence, marked kind=handwritten (printed words are marked printed); signatures on a page are located and only the place is reported (signatures and signature_present per page) — the platform never says whose a signature is. Without the option nothing is said about signatures (null). The stand-in handwriting engine reads the project test typeface written with a lean (leans of 0.15 to 0.35 pixel per row, either way) and takes a mass of connected strokes that is not text for a signature. A request with handwriting=on and no handwriting engine active answers 422 naming handwriting.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OCR01-007 Handwriting recognition: platform rules (API-CNT-08 (handwriting added)) | ST-OCR01-007-BE-01 | S103 |

Next: US-OCR01-008 (pluggable OCR engines, routes API-ENG-01/02/03).

## Sprints
S103 (built and closed 14 Dec 2026; see `sprints/S103/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S103 | the previous closing run (1708 Jest, 1433 pytest) | `sprints/S103/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1720 Jest passed; 1438 pytest passed, 28 skipped |

## Open in this release
- The stand-in reads only the project test typeface written with a lean; real handwriting is for the real engine (pending product-owner and KCHSL decision).
- A signature is any large mass of connected strokes that is not text; a drawing or a stamp is also reported. The real engine decides better.
- A signature on the same lines as text (overlapping vertically) is not separated by the stand-in.
- Handwriting recognition is off by default; a tenant-level default is not built.
- Cleaning (deskew) may turn a page with strong leans; the tests use cleanup=none.

## Go / no-go
Open until the release closes. The decision is the product owner's.
