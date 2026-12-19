# Release R41

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Secure document storage platform rules (US-DOC01-003): every stored file (a document, or a part of a large upload) is locked at rest with AES-256-GCM under a key of its own tenant, a tenant can open only its own files, and every write, read and removal is written to the audit trail with the key and size, never the content. A key held by the customer plugs into one port once KCHSL has answered the query on key ownership. Opens Release R41 and module 13 DOC.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-DOC01-003 Secure document storage (none (platform rules; no route of its own)) | ST-DOC01-003-BE-01, BE-02, BE-03 | S79 |

Next: US-DOC01-004 document metadata catalogue (API-DOC-06, API-DOC-07).

## Sprints
S79 (built and closed 14 Dec 2026; see `sprints/S79/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S79 | the previous closing run (1455 Jest, 1148 pytest) | `sprints/S79/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1465 Jest passed; 1152 pytest passed, 26 skipped |

## Open in this release
- Locked at rest (AC-DOC-02): format PDFE1 + 12-byte nonce + 16-byte tag + AES-256-GCM data, checked against the tenant id, so a changed file or a file moved to another tenant is refused. The key of each tenant is derived (HKDF-SHA256) from a new platform setting DOCUMENT_STORAGE_KEY (16 characters or more; name added to .env.example; the test environment has its own non-secret key; every other environment must set it).
- Keys held by the customer (AC-DOC-04) wait for the answer of KCHSL to the query on key ownership: the port TenantKeyPort is where that key plugs in; the platform-derived key is used until then. Logged Suggested.
- Audit (AC-DOC-05): storage.written, storage.read (also when refused) and storage.removed, with the key and size, actor "system". Reads have no route yet (the download and the worker come later), so the read side is proved by 16 unit tests, not by the API.
- Files already stored unlocked (made before this story) are refused on read as STORAGE_NOT_ENCRYPTED; there are none outside test and demo data. Parts of a large upload are locked one by one and joined in memory (the largest document is 25 MB).
- Port change: DocumentStoragePort gained read(tenantId, key). Object storage (S3 compatible) will implement the same port; the tables storage_backends and stored_files are not needed yet and wait for the pluggable-backends story (US-DOC01-010).

## Go / no-go
Open until the release closes. The decision is the product owner's.
