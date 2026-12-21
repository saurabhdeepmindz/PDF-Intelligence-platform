# Release R49

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Handwriting recognition (US-OCR01-007): with the new query option handwriting=on on API-CNT-08, words the printed reader is not sure of are read again as handwriting and returned with place and confidence, marked kind=handwritten (printed words are marked printed); signatures on a page are located and only the place is reported (signatures and signature_present per page) — the platform never says whose a signature is. Without the option nothing is said about signatures (null). The stand-in handwriting engine reads the project test typeface written with a lean (leans of 0.15 to 0.35 pixel per row, either way) and takes a mass of connected strokes that is not text for a signature. A request with handwriting=on and no handwriting engine active answers 422 naming handwriting.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OCR01-007 Handwriting recognition: platform rules (API-CNT-08 (handwriting added)) | ST-OCR01-007-BE-01 | S103 |
| US-OCR01-008 Pluggable OCR engines: server rules (API-ENG-01, API-ENG-02, API-ENG-03 (detailed); API-CNT-08 (engine added); tenant settings ocr_engine, ocr_allow_cloud added) | ST-OCR01-008-BE-01, ST-OCR01-008-BE-02, ST-OCR01-008-BE-03 | S104 |
| US-OCR01-009 Low-confidence flagging: platform rules (API-CNT-08 (flag_below, review added); tenant setting ocr_flag_below added) | ST-OCR01-009-BE-01, ST-OCR01-009-BE-02 | S105 |

Next: US-OCR01-008 (pluggable OCR engines, routes API-ENG-01/02/03).

## Sprints
S103 (built and closed 14 Dec 2026; see `sprints/S103/test-results/summary.md`).
S104 (built and closed 14 Dec 2026; see `sprints/S104/test-results/summary.md`).
S105 (built and closed 14 Dec 2026; see `sprints/S105/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S103 | the previous closing run (1708 Jest, 1433 pytest) | `sprints/S103/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1720 Jest passed; 1438 pytest passed, 28 skipped |
| S104 | the previous closing run (1720 Jest, 1438 pytest) | `sprints/S104/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1741 Jest passed; 1445 pytest passed, 28 skipped |
| S105 | the previous closing run (1741 Jest, 1445 pytest) | `sprints/S105/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1757 Jest passed; 1449 pytest passed, 28 skipped |

## Open in this release
- The stand-in reads only the project test typeface written with a lean; real handwriting is for the real engine (pending product-owner and KCHSL decision).
- A signature is any large mass of connected strokes that is not text; a drawing or a stamp is also reported. The real engine decides better.
- A signature on the same lines as text (overlapping vertically) is not separated by the stand-in.
- Handwriting recognition is off by default; a tenant-level default is not built.
- Cleaning (deskew) may turn a page with strong leans; the tests use cleanup=none.
- Only the stand-in engine has a connector; the open-source and the cloud engine are listed as placeholders (not connected). The real engine, its licence and its languages are a pending product-owner and KCHSL decision.
- The cloud engine connector must send pages outside the platform only for a tenant that allowed it; this is enforced when an engine is chosen, and must be kept when a real connector is added.
- A profile cannot choose an engine yet (only a tenant setting or a request); profile-level choice follows when processing profiles carry OCR settings.
- Handwriting reading is tied to the built-in stand-in engine; a pluggable handwriting engine is not built.
- The sample page used by the test is the project test typeface, so a real engine is tested with a different sample when it is added.
- No route lets a reviewer correct a word yet; the rule is built and tested with the service. A route such as PUT /documents/{id}/content/ocr/corrections is a product-owner decision.
- A profile cannot override the threshold yet because processing profiles do not carry OCR settings; the request option flag_below and the tenant setting are built.
- Flags are listed per word and per page; regions made of several words are not merged. At most 500 flags are listed and the count says when there are more.
- A reading with corrections cannot be replaced with other options; a way to keep several readings is for later.
- The score of a word is the engine confidence; the real engine decides how meaningful it is.

## Go / no-go
Open until the release closes. The decision is the product owner's.
