# PRD - Sprint S86 (Release R43)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Pluggable storage backends (REP-08).

## 2. Goals (acceptance criteria)
AC-DOC-28 to AC-DOC-31 with AC-SEC-DOC-01, 02, 04.

## 3. User story
As a platform administrator, I want to choose and check the storage of a deployment, so that the same features run over different storage.

## 4. Architecture
LLD EPIC-DOC-01 section 6.10. A rules file, a storage_backends table with a one-in-use index, a service with a list of connection checks, three platform-administrator routes and a start-up check.

## 5. Out of scope
Connectors for S3, Azure and Google Cloud; moving files between storages (stored_files); screens.

## 6. Dependencies
US-DOC01-003 (storage), tenant secret sealing.

## 7. Tests carried forward
1550 Jest passed; 1194 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Only a tested, built, switched-on storage can be chosen.
