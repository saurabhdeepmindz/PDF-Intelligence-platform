# PRD - Sprint S175 (Release R70)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
PII / sensitive data detection (RDX-01), server side: API-DOC-29 (find), API-DOC-41 (read a proposal), API-DOC-42 and API-DOC-43 (the data types of a tenant).

## 2. Goals (acceptance criteria)
AC-RDX-01 to AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04.

## 3. User story
As an application developer, I want the platform to find personal and sensitive data in a document, so that a person can review it before it is redacted.

## 4. Architecture
LLD EPIC-RDX-01 section 6.1. libs/documents: redaction/ (detectors, redaction-model), services (pii-sensitive-data-detection, redaction-types), repositories (redactions, redaction-types), tables redactions, redaction_items and redaction_types; controller and dto under apps/platform-api (redaction); the text comes from the structure of the document.

## 5. Out of scope
Approving, rejecting and applying finds (US-RDX01-002); the Python step; reading text from scanned pages.

## 6. Dependencies
US-STR01-006 (structure of a document).

## 7. Tests carried forward
2651 Jest passed; 2658 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: made in the request; 2000 finds at most; confidence levels high from 0.85, medium from 0.6; marked for review below 0.8.
