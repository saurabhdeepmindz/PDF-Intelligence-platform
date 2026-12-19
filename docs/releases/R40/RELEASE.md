# Release R40

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Thumbnails and page rendering server rules (US-OPS01-009): a tenant asks for one page, a range or the whole document as a PNG, JPEG or WebP picture at a chosen resolution (36 to 300 dpi) or as a thumbnail; the same request made again is answered from the first one. Opens Release R40.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OPS01-009 Thumbnails and page rendering (API-DOC-17 (get a page picture or thumbnail); the operation route API-DOC-36 now also shows render requests) | ST-OPS01-009-BE-01, BE-02, BE-04 | S77 |
| US-OPS01-010 OPS security pack (API-DOC-17 to API-DOC-25, API-DOC-36 and API-DOC-37 (every operation of the epic)) | ST-OPS01-010-IN-01 | S78 |

Next: US-OPS01-010 OPS security pack.

## Sprints
S77 (built and closed 14 Dec 2026; see `sprints/S77/test-results/summary.md`).
S78 (built and closed 14 Dec 2026; see `sprints/S78/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S77 | the previous closing run (1448 Jest, 995 pytest) | `sprints/S77/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1455 Jest passed; 1004 pytest passed, 25 skipped |
| S78 | the previous closing run (1455 Jest, 1004 pytest) | `sprints/S78/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1455 Jest passed; 1148 pytest passed, 26 skipped |

## Open in this release
- API-DOC-17 is a GET with the right documents:read. page_number takes a number, a range such as 2-5 or all; the query takes format (png default, jpeg, webp), dpi (36 to 300, default 150) and thumbnail (true gives a picture 256 pixels wide; dpi is not used with it). Unknown query names are named in a 422.
- DEVIATION FROM WHAT WAS SAID IN THE RECOMMENDATION: the recommendation said the route would answer 404 for a picture not yet made. It answers 202 with the job_id and state instead (200 when the job is completed), because a caller can then follow the job on the operation route. Say if you prefer 404.
- Reuse (AC-OPS-36): a request with the same document, pages, format and resolution is answered from the first request that has not failed or been cancelled; no new job and no new audit entry. The pictures themselves are made and kept by the worker, which is not built; the operation record holds the result ids when it is.
- A page outside the document is named (page_number); a source in quarantine, failed or not yet checked is refused on document_id; another tenant answers 404; the platform administrator answers 403. Limits (dpi 36 to 300, thumbnail 256) are Suggested defaults for KCHSL. 429 is still not wired. A GET that records a request is a design choice to confirm with the product owner.
- The pack is tests/security/ops/test_ops_security.py (144 passing cases, 1 skipped). It covers the eleven operations: no sign-in and a wrong token (401), the platform administrator (403), another tenant (404, including the operation route), a tenant id in the body, hostile identifiers, unknown fields and wrong types, hostile text in stamps and titles, a quarantined source on every operation, fake and oversized images, oversized bodies, the audit entries (one per accepted request, only "refused" for refused ones, no passwords or images), repeat with the same key, and one end-to-end flow.
- FINDING FOR THE PRODUCT OWNER: the server refuses any JSON body above 64 KB with 413, so a watermark image can be at most about 48 KB, not the 512 KB of the rules (image_data is sent in base64 inside the JSON). Options: raise the body limit for the watermark route only (for example 1 MB), or send the image as a file upload. Nothing was changed; logged Suggested.
- Not run: 429 (rate limiting is not wired); real PDF work (the worker is not built). No other defect was found.

## Go / no-go
Open until the release closes. The decision is the product owner's.
