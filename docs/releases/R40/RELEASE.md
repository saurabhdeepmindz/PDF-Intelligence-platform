# Release R40

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Thumbnails and page rendering server rules (US-OPS01-009): a tenant asks for one page, a range or the whole document as a PNG, JPEG or WebP picture at a chosen resolution (36 to 300 dpi) or as a thumbnail; the same request made again is answered from the first one. Opens Release R40.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OPS01-009 Thumbnails and page rendering (API-DOC-17 (get a page picture or thumbnail); the operation route API-DOC-36 now also shows render requests) | ST-OPS01-009-BE-01, BE-02, BE-04 | S77 |

Next: US-OPS01-010 OPS security pack.

## Sprints
S77 (built and closed 14 Dec 2026; see `sprints/S77/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S77 | the previous closing run (1448 Jest, 995 pytest) | `sprints/S77/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1455 Jest passed; 1004 pytest passed, 25 skipped |

## Open in this release
- API-DOC-17 is a GET with the right documents:read. page_number takes a number, a range such as 2-5 or all; the query takes format (png default, jpeg, webp), dpi (36 to 300, default 150) and thumbnail (true gives a picture 256 pixels wide; dpi is not used with it). Unknown query names are named in a 422.
- DEVIATION FROM WHAT WAS SAID IN THE RECOMMENDATION: the recommendation said the route would answer 404 for a picture not yet made. It answers 202 with the job_id and state instead (200 when the job is completed), because a caller can then follow the job on the operation route. Say if you prefer 404.
- Reuse (AC-OPS-36): a request with the same document, pages, format and resolution is answered from the first request that has not failed or been cancelled; no new job and no new audit entry. The pictures themselves are made and kept by the worker, which is not built; the operation record holds the result ids when it is.
- A page outside the document is named (page_number); a source in quarantine, failed or not yet checked is refused on document_id; another tenant answers 404; the platform administrator answers 403. Limits (dpi 36 to 300, thumbnail 256) are Suggested defaults for KCHSL. 429 is still not wired. A GET that records a request is a design choice to confirm with the product owner.

## Go / no-go
Open until the release closes. The decision is the product owner's.
