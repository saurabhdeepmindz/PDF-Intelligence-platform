# PRD - Sprint S58 (Release R30)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Processing profile selection, server rules (FR ING-07). Closes Release R30.

## 2. Goals (acceptance criteria)
AC-ING-29 to AC-ING-32 with AC-SEC-ING-01, 02, 04.

## 3. User story
As an application developer, I want to name a processing profile at upload, so that the document runs the steps I need.

## 4. Architecture
LLD EPIC-ING-01 section 6.7. Profile catalogue in the tenancy library (profile-rules); four new tenant settings kept inside the limits JSON of the settings row; an ingestion settings port feeds both upload services; ProcessingProfileSelectionService, controller and DTO; route before the pipeline-id route.

## 5. Out of scope
Document-type profiles, per-profile steps editing, screens, duplicate handling (S59).

## 6. Dependencies
Ready-made pipelines (PIP), tenant settings (TEN), single and resumable upload (S55, S57).

## 7. Tests carried forward
1257 Jest passed; 689 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Profiles, 100 MB default size limit as listed in the open items (blue).
