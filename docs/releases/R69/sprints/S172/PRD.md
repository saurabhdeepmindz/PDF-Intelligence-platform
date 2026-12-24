# PRD - Sprint S172 (Release R69)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Re-assembly of an edited document (GEN-05), server side: rules inside the export operation of US-GEN01-001, with one tenant setting.

## 2. Goals (acceptance criteria)
AC-GEN-19 to AC-GEN-22, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04.

## 3. User story
As an application developer, I want a clean PDF or DOCX of the reviewed and edited document, so that the approved content can be used as a finished file.

## 4. Architecture
LLD EPIC-GEN-01 section 6.5. libs/documents: generation/assembly-policy (decision), export-request (assemble), export-writers (PDF), services/export-structured-output (rules, audit), repositories/export-structured-output (assembly number, draft mark); libs/tenancy: setting allow_draft_assembly.

## 5. Out of scope
A new entry in the version list of the document; layout of the original; the Python step of the LLD.

## 6. Dependencies
US-GEN01-001 (export), US-REV01-005 (approval).

## 7. Tests carried forward
2619 Jest passed; 2592 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: assemble is a field of the export; the setting is off by default; a draft is marked in its title; numbers per document.
