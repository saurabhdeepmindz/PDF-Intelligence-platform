# PRD - Sprint S179 (Release R70)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Data masking for AI (CMPL-05): a rule inside the operations that send text to an AI model.

## 2. Goals (acceptance criteria)
AC-RDX-20 to AC-RDX-23, AC-SEC-RDX-04.

## 3. User story
As an application developer, I want the platform to mask sensitive data before it is sent to an external AI model and restore it in the answer, so that the model never sees the real values.

## 4. Architecture
LLD EPIC-RDX-01 section 6.5. libs/documents: redaction/masking (MaskSession, toOriginal), services/ai-masking (guard); the question-answering and collection-chat services take the guard; the model port says whether it is external.

## 5. Out of scope
The other model operations; a connected outside model; the Python step.

## 6. Dependencies
US-RDX01-001 (detection), the data types of the tenant (API-DOC-42), US-INS01-005 and US-SRC01-002 (the operations that call the model).

## 7. Tests carried forward
2742 Jest passed; 2678 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: a model is masked when it says it is external.
