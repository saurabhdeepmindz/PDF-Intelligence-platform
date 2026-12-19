# Release R37

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Compression and optimisation server rules (US-OPS01-003): a tenant asks to shrink one of its documents at a quality level (low, medium, high), with fast web view on by default; the platform says the size before, queues the request for the worker and keeps the original unless the caller asks to replace it. Opens Release R37.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OPS01-003 Compression and optimisation (API-DOC-21 (compress and optimise); the operation route API-DOC-36 now also shows compress requests) | ST-OPS01-003-BE-01, BE-02, BE-04 | S71 |

Next: US-OPS01-004 watermarking and stamping (API-DOC-22).

## Sprints
S71 (built and closed 14 Dec 2026; see `sprints/S71/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S71 | the previous closing run (1402 Jest, 938 pytest) | `sprints/S71/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1408 Jest passed; 947 pytest passed, 25 skipped |

## Open in this release
- API-DOC-21 takes quality (low, medium, high; needed), web_optimise (default true) and replace_original (default false) and answers 202 with job_id and size_before_bytes. The request is kept in document_operations (kind compress) and audited as document.compress_requested with the quality and the two options. The size after comes with the result: the operation route (API-DOC-36) shows size_before_bytes and size_after_bytes (empty until the worker reports it).
- The original is never changed by the platform. With replace_original the result is meant to become the next version of the same document (the earlier version is kept in the history); without it the result is a new document. The worker does this; the choice is stored with the request. Logged Suggested for KCHSL.
- A source in quarantine, failed or not yet checked is refused with 422 on document_id; another tenant's document and a hostile identifier answer 404; the platform administrator answers 403.
- The three levels name how much quality is kept; the real image resolution and compression settings behind each level are for the worker and for KCHSL to confirm (the query on acceptable quality loss stays open).
- Test environment: closing checks ran on the fresh test database pdf_test_b as in S70.
- 429 rate limiting is still not wired.
- An intermittent failure in the storage spec (replaces a part sent again and leaves no half file when a part is missing) came from a late error of an output stream that join destroys on purpose; the stream now has an error listener so the error is reported only through the awaits. One line in local-document-storage.ts, found and fixed while closing this sprint.

## Go / no-go
Open until the release closes. The decision is the product owner's.
