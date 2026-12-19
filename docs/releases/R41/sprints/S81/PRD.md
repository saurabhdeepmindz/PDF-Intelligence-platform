# PRD - Sprint S81 (Release R41)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Version management: server rules (FR-019, FR-020). Continues Release R41.

## 2. Goals (acceptance criteria)
AC-DOC-11 to AC-DOC-14 with AC-SEC-DOC-01 to 04.

## 3. User story
As a tenant administrator, I want to add a new file to a document and see every earlier version, so that the document number stays and nothing is lost.

## 4. Architecture
LLD EPIC-DOC-01 section 6.5. version-rules.ts, a version repository (document_versions), version-checks.ts (the upload checks for a new file), VersionManagementService, three routes.

## 5. Out of scope
Linking results to versions (US-DOC01-006); downloading a file; the screen (US-DOC01-002).

## 6. Dependencies
US-DOC01-003, US-DOC01-004; the upload checks of VAL.

## 7. Tests carried forward
1480 Jest passed; 1160 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The version number is the identifier of a version.
- A file identical to the current version is not a new version.
