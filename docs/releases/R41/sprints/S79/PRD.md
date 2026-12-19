# PRD - Sprint S79 (Release R41)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Secure document storage: platform rules (FR-017). Opens Release R41 and module 13 DOC.

## 2. Goals (acceptance criteria)
AC-DOC-01 to AC-DOC-05.

## 3. User story
As a tenant administrator, I want my documents kept encrypted and isolated, so that nobody else can read them and every access leaves a trace.

## 4. Architecture
LLD EPIC-DOC-01 section 6.3. document-encryption.ts (AES-256-GCM), tenant-keys.ts (per-tenant key port), encrypted-document-storage.ts (decorator over any DocumentStoragePort with audit).

## 5. Out of scope
Customer-held keys (query to KCHSL), object storage, the read route, the worker.

## 6. Dependencies
ING stories (upload services already use the storage port).

## 7. Tests carried forward
1455 Jest passed; 1148 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Platform-derived key per tenant until KCHSL answers the key-ownership query (blue).
