# PDF and OCR library licence review: list for legal (DEC-05)

Version 0.1 - 13 December 2026. Written for: the person who reviews licences for Deepmindz. Source: HLD v1.5 section 9 and section 7 (doc-worker). **The licence column is what the author remembers; it is not verified. Legal confirms each row from the licence text of the exact version chosen.** This list does not say that any library is acceptable.

Question to answer for each row: may the platform be shipped to a tenant (hosted form, and the on-premise form where the tenant receives images) under this licence without passing on a commercial licence (DEC-56) or opening our own source?

| # | Library or tool | Used for | Licence to check | Why it needs a look | Answer (legal) |
|---|---|---|---|---|---|
| 1 | pypdf | Reading PDFs | BSD-style | Low risk expected | |
| 2 | pdfplumber (with pdfminer.six) | Reading text, tables | MIT | Low risk expected | |
| 3 | pikepdf | Repair, merge, split, protect | MPL-2.0 | File-level terms if we change the library itself | |
| 4 | qpdf | Repair, merge, split, protect | Apache-2.0 (older versions differ) | Check the version | |
| 5 | Tesseract | Text recognition | Apache-2.0 | Language data files have their own terms | |
| 6 | OCRmyPDF | Searchable PDF output | MPL-2.0 | It calls other programs (see row 8) | |
| 7 | Camelot | Tables | MIT | Some modes need Ghostscript (row 8) | |
| 8 | Ghostscript | Used by OCRmyPDF and Camelot | AGPL or a commercial licence | **Highest risk**: network-use and source-offer terms; confirm whether it is needed at all, or use a replacement | |
| 9 | ClamAV | Malware scan | GPL-2.0 | Runs as a separate daemon in the cluster; the on-premise image would carry it | |
| 10 | Any PDF library that "allows commercial redistribution" (HLD 9, still unnamed) | Reading, drawing, redaction | To be named | Libraries such as PyMuPDF are under AGPL and are **not** chosen | |

## What the answer changes
- A row that fails: pick a replacement behind the adapter (HLD lists OCR and malware scan as replaceable adapters) and record it in the decision register.
- Row 8 decides whether Camelot and OCRmyPDF stay as they are.
- When all rows are answered, close DEC-05 and add the licence table to the next HLD version.
