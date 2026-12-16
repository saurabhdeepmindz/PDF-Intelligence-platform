# PRD - Sprint S56 (Release R29)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Processing status tracking and client-supplied metadata, server rules (FR ING-06, ING-09). Second sprint of Release R29.

## 2. Goals (acceptance criteria)
AC-ING-24 to AC-ING-28, AC-ING-38 to AC-ING-41 with AC-SEC-ING-01, 02, 04.

## 3. User story
As an application developer, I want to follow the processing of a document and keep its reference and tags up to date, so that my application knows where each document stands.

## 4. Architecture
LLD EPIC-ING-01 sections 6.6 and 6.9. New table document_status_events and columns external_ref and owner (migration 20261217110000); status and metadata repositories, services, controllers, DTOs; rights documents:read and documents:update.

## 5. Out of scope
Batch status, document list and search, versions, screens.

## 6. Dependencies
Single upload (S55), jobs and steps (module PIP).

## 7. Tests carried forward
1191 Jest passed; 669 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Limits as in S55 (blue).
