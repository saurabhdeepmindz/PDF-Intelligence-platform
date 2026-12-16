# PRD - Sprint S55 (Release R29)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Single file upload, server rules (FR ING-01). First sprint of Release R29 and of module ING.

## 2. Goals (acceptance criteria)
AC-ING-01, AC-ING-02, AC-ING-05 with AC-SEC-ING-01 to 04.

## 3. User story
As an application developer, I want to upload one PDF with a title and metadata, so that the platform keeps it and starts processing it.

## 4. Architecture
LLD EPIC-ING-01 section 6.1. New table documents (migration 20261217100000); library documents (rules, ports, repository, service, folder store); multipart reader in the HTTP adapter; controller, DTO; right documents:create; the job is started through the pipeline service.

## 5. Out of scope
Resumable upload, batches, by-reference, connectors, duplicate detection, status route, screens and the upload widget.

## 6. Dependencies
Pipelines and jobs (module PIP), tenants (TEN), access guard (PLT).

## 7. Tests carried forward
1161 Jest passed; 661 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Single upload limit 25 MB (blue); 20 tags of up to 40 characters and 20 metadata entries (blue).
