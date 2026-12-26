# PRD - Sprint S180 (Release R70)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Consent and data-protection controls (CMPL-06): data-subject requests (API-DOC-53, 54, 55), purpose limitation by document metadata, residency by the tenant region.

## 2. Goals (acceptance criteria)
AC-RDX-24 to AC-RDX-28, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04.

## 3. User story
As an application developer, I want the platform to support data-subject requests, so that a person's data can be found, corrected or erased in the documents of a tenant and each request is recorded with its status and dates.

## 4. Architecture
LLD EPIC-RDX-01 section 6.6. libs/documents: redaction/subject-request-model, services/data-subject-requests (with listerOf over the catalogue), repositories/data-subject-requests (table subject_requests, migration 20261226110000); controller consent-data-protection-controls.controller.ts; the redacted copy writer takes the mark.

## 5. Out of scope
Removing earlier versions and derived results; recording consent; background running for large tenants; the Python step.

## 6. Dependencies
US-RDX01-002 (new version writer), US-STR01 (text), the catalogue of documents.

## 7. Tests carried forward
2753 Jest passed; 2678 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: carried out in the call; purpose by metadata; 30 days to answer.
