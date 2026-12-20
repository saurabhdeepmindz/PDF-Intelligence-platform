# Release R45

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Header, footer and noise removal (US-EXT01-004): the text route takes running headers, footers, page numbers and watermarks out of the body and lists them apart with their page and place. The caller can switch the removal off for a request with remove_noise=false. The layout route keeps every block and names headers and footers by type.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-EXT01-004 Header/footer and noise removal: platform rules (API-CNT-01 (query and fields added)) | ST-EXT01-004-BE-01 to BE-02 | S91 |
| US-EXT01-005 Native outline and bookmark extraction: platform rules (API-CNT-02 (outline added)) | ST-EXT01-005-BE-01 to BE-02 | S92 |
| US-EXT01-006 Hyperlink and cross-reference extraction: platform rules (API-CNT-02 (links added)) | ST-EXT01-006-BE-01 to BE-02 | S93 |

Next: US-EXT01-005 native outline and bookmarks, then 006 to 009 and 010, the security pack.

## Sprints
S91 (built and closed 14 Dec 2026; see `sprints/S91/test-results/summary.md`).
S92 (built and closed 14 Dec 2026; see `sprints/S92/test-results/summary.md`).
S93 (built and closed 14 Dec 2026; see `sprints/S93/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S91 | the previous closing run (1601 Jest, 1329 pytest) | `sprints/S91/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1608 Jest passed; 1332 pytest passed, 27 skipped |
| S92 | the previous closing run (1608 Jest, 1332 pytest) | `sprints/S92/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1616 Jest passed; 1334 pytest passed, 27 skipped |
| S93 | the previous closing run (1616 Jest, 1334 pytest) | `sprints/S93/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1623 Jest passed; 1339 pytest passed, 27 skipped |

## Open in this release
- A running header or footer is a text in the top or bottom 6 percent of the page that repeats on at least half of the pages (at least two); a text in the strip that does not repeat is kept, because it may be a real title. Page numbers are bare numbers in the strips.
- A watermark is turned text, or large (twice the body size) light text that repeats on the pages. Turned text now has its own block with its angle (engine native-light-4).
- The switch is per request (remove_noise=false); keeping a switch per document is not built: the story says the caller must be able to switch it off for a document, which a per-request switch meets for now (to confirm).
- Noise is worked out when the text is asked for; the stored reading keeps every block.
- The thresholds are suggestions to check on real documents.
- Bookmarks are read from the outline tree of the file, including destinations by name; a bookmark that leads to no page of the file shows page 0.
- The tagged structure gives the role, level and page of its headings; the text of a tagged heading is shown only when the file gives it (as its title or actual text); reading it from the page content needs marked-content reading, not built.
- Files with compressed object bundles are read (checked with files made by PyMuPDF).
- Extracted content of the earlier engine is read again on the next request (engine native-light-5).
- Only link annotations are read; links drawn as plain text (a typed address with no link area) are not detected.
- A footnote anchor is a small raised number or mark that follows a larger word, joined to a small note near the foot of the page that starts with the same mark.

## Go / no-go
Open until the release closes. The decision is the product owner's.
