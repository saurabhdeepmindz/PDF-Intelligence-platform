# PRD - Sprint S176 (Release R70)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Redaction (RDX-02), server side: API-DOC-44 (add finds), API-DOC-45 (approve or reject), API-DOC-46 (apply as a new version) and the tenant setting require_redaction_review.

## 2. Goals (acceptance criteria)
AC-RDX-06 to AC-RDX-10, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04.

## 3. User story
As an application developer, I want the platform to remove selected content from a document so that it cannot be recovered from the new version, with a person approving what AI suggested.

## 4. Architecture
LLD EPIC-RDX-01 section 6.2. libs/documents: redaction/ (redaction-apply, redaction-requests), services/redaction, repositories/redactions (decide, add, claim, finish; columns added to redactions and redaction_items), the version service for the new version; controller redaction.controller.ts; setting in libs/tenancy.

## 5. Out of scope
Redaction of the page picture; taking earlier versions out of reach; the Python step.

## 6. Dependencies
US-RDX01-001 (proposals), US-DOC01-005 (new versions), US-STR01-006 (text).

## 7. Tests carried forward
2678 Jest passed; 2662 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: approval required by default; the new copy is text pages with a mark.
