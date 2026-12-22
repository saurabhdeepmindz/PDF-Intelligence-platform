# Release R56

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Charts and diagrams understanding (US-RCH01-005): the platform finds the charts and diagrams of a document from their captions (Figure, Chart, Graph, Diagram, Exhibit): a captioned picture is the chart region as it is, and a drawn chart is the small print over or under its caption. It asks the model of the gateway (a port that any model can fill, so that it stays replaceable) to describe each chart in text and to read the values it shows. Every value is marked as an estimate and carries a confidence; a chart below the level asked for (default 60%) is flagged for review; the description points back to the page and place of the chart. A stand-in model answers until a real one is connected: it reads the kind from the caption and the values from the numbers printed next to their labels, with a low confidence. A model that fails gives the chart with a reason and does not stop the answer. The charts come on API-CNT-04 when charts=true (off by default); at most 20 charts a request; nothing is stored; the right is documents:read.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-RCH01-005 Charts and diagrams understanding: platform rules (API-CNT-04 (extended)) | ST-RCH01-005-BE-01, ST-RCH01-005-BE-02, ST-RCH01-005-BE-03, ST-RCH01-005-BE-05 | S124 |
| US-RCH01-006 Barcode and QR code reading: platform rules (API-CNT-04 (extended)) | ST-RCH01-006-BE-01, ST-RCH01-006-BE-02, ST-RCH01-006-BE-03, ST-RCH01-006-BE-04, ST-RCH01-006-BE-05 | S125 |
| US-RCH01-008 Extraction security pack (API-CNT-03, API-CNT-04, API-CNT-05) | ST-RCH01-008-IN-01 | S126 |

Next: US-RCH01-006 (barcodes, own decoder), then US-RCH01-008 (security pack).

## Sprints
S124 (built and closed 14 Dec 2026; see `sprints/S124/test-results/summary.md`).
S125 (built and closed 14 Dec 2026; see `sprints/S125/test-results/summary.md`).
S126 (built and closed 14 Dec 2026; see `sprints/S126/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S124 | the previous closing run (1998 Jest, 1628 pytest) | `sprints/S124/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2009 Jest passed; 1632 pytest passed, 30 skipped |
| S125 | the previous closing run (2009 Jest, 1632 pytest) | `sprints/S125/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2033 Jest passed; 1636 pytest passed, 30 skipped |
| S126 | the previous closing run (2033 Jest, 1636 pytest) | `sprints/S126/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2036 Jest passed; 1735 pytest passed, 31 skipped |

## Open in this release
- A real model is not connected: the stand-in reads only the words and numbers printed on the chart (Pending: product owner to choose a model through the gateway).
- A chart with no caption is not found; a chart drawn without printed values gives no values.
- The picture of a chart is not sent to the model in this version (only its words), so a chart made of an image only is described from its caption.
- Results are not stored; a stored copy belongs with the review module.
- Rate limiting (429) is not wired into the test stack.
- QR codes of version 11 and above, the Kanji and ECI modes, Micro QR, Data Matrix, PDF417 and Code 39 or ITF are not read yet (listed as not read when seen as a QR code; other kinds as bars that could not be read).
- A code in a JPEG, CMYK or other picture that cannot be opened here is not searched (the note counts them); a code in a bent or perspective photograph is not read.
- A code drawn with lines or curves instead of rectangles, or drawn rotated, is not found.
- The place of a code inside a large picture is the place of the whole picture.
- Rate limiting (429) is not wired into the test stack.
- Rate limiting (429) is not wired into the test-mode stack: the 429 check is skipped and logged (owner: product owner).
- A repeated query field is read once and the last value counts (the shared router keeps the last one); the value is still checked, so this is not a hole.
- The pack uses only synthetic tenants and documents it makes itself; no real documents.
- Reading a document records the read of its file and, the first time, its text extraction in the audit trail (by the storage and text modules); no extraction result of this epic is stored.

## Go / no-go
Open until the release closes. The decision is the product owner's.
