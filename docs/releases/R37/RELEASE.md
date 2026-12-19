# Release R37

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Compression and optimisation server rules (US-OPS01-003): a tenant asks to shrink one of its documents at a quality level (low, medium, high), with fast web view on by default; the platform says the size before, queues the request for the worker and keeps the original unless the caller asks to replace it. Opens Release R37.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OPS01-003 Compression and optimisation (API-DOC-21 (compress and optimise); the operation route API-DOC-36 now also shows compress requests) | ST-OPS01-003-BE-01, BE-02, BE-04 | S71 |
| US-OPS01-004 Watermarking and stamping (API-DOC-22 (add a watermark or stamp); the operation route API-DOC-36 now also shows watermark requests) | ST-OPS01-004-BE-01, BE-02, BE-04 | S72 |

Next: US-OPS01-004 watermarking and stamping (API-DOC-22).

## Sprints
S71 (built and closed 14 Dec 2026; see `sprints/S71/test-results/summary.md`).
S72 (built and closed 14 Dec 2026; see `sprints/S72/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S71 | the previous closing run (1402 Jest, 938 pytest) | `sprints/S71/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1408 Jest passed; 947 pytest passed, 25 skipped |
| S72 | the previous closing run (1408 Jest, 947 pytest) | `sprints/S72/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1418 Jest passed; 958 pytest passed, 25 skipped |

## Open in this release
- API-DOC-21 takes quality (low, medium, high; needed), web_optimise (default true) and replace_original (default false) and answers 202 with job_id and size_before_bytes. The request is kept in document_operations (kind compress) and audited as document.compress_requested with the quality and the two options. The size after comes with the result: the operation route (API-DOC-36) shows size_before_bytes and size_after_bytes (empty until the worker reports it).
- The original is never changed by the platform. With replace_original the result is meant to become the next version of the same document (the earlier version is kept in the history); without it the result is a new document. The worker does this; the choice is stored with the request. Logged Suggested for KCHSL.
- A source in quarantine, failed or not yet checked is refused with 422 on document_id; another tenant's document and a hostile identifier answer 404; the platform administrator answers 403.
- The three levels name how much quality is kept; the real image resolution and compression settings behind each level are for the worker and for KCHSL to confirm (the query on acceptable quality loss stays open).
- Test environment: closing checks ran on the fresh test database pdf_test_b as in S70.
- 429 rate limiting is still not wired.
- An intermittent failure in the storage spec (replaces a part sent again and leaves no half file when a part is missing) came from a late error of an output stream that join destroys on purpose; the stream now has an error listener so the error is reported only through the awaits. One line in local-document-storage.ts, found and fixed while closing this sprint.
- API-DOC-22 takes stamps (1 to 10), optional pages (ranges, all pages by default) and an optional title of the new document, and answers 202 with job_id and pages_stamped. The kinds are text_watermark, image_watermark, header, footer, page_number and bates; each has its own allowed fields, and a field not used by the kind is refused by name (stamps[0].text).
- Position, size and transparency are chosen by the caller within limits: position from a fixed list (centre and tiled for watermarks only; header at the top, footer at the bottom), font size 6 to 200 points, opacity 5 to 100 percent, rotation -180 to 180 degrees, colour as #RRGGBB, image width 5 to 100 percent of the page. Defaults are filled in.
- An image watermark is sent as base64 text, PNG or JPEG only (checked by its first bytes), up to 512 KB. It is kept with the request for the worker and never written to the audit entry; the audit entry holds the number and kinds of stamps and the pages stamped (document.watermark_requested).
- Text may use {page} and {total}; any other braces are refused. Bates numbers have a prefix (up to 20 safe characters), a first number and a number of digits.
- The original is never changed: the result is a new document. A range outside the document is refused naming it (pages[1]: 5000 is outside the document (it has 9 pages)); a source in quarantine, failed or not yet checked is refused on document_id; another tenant's document answers 404; the platform administrator answers 403.
- The operation route (API-DOC-36) shows kind watermark. 429 rate limiting is still not wired. The worker that draws the stamps is not built.
- Delivery tracker added: docs/Pipeline/DELIVERY-STATUS.md and .html (modules, releases, user stories built and pending, estimate of releases to come), made by scripts/delivery_status.py and refreshed at every sprint close.

## Go / no-go
Open until the release closes. The decision is the product owner's.
