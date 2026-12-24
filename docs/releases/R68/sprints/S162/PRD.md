# PRD - Sprint S162 (Release R68)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Scheduled publishing and expiry (VIEW-08), server side: API-REV-13.

## 2. Goals (acceptance criteria)
AC-PUB-31 to AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04.

## 3. User story
As a content reviewer / publisher, I want to publish an approved document at a future date and have it expire later, so that I do not have to do it by hand at the right moment.

## 4. Architecture
LLD EPIC-PUB-01 section 6.8. libs/publishing: zoned-time (local time to exact moment), schedule-request, services/scheduled-publishing-expiry (rules, runDue with the clock passed in), repositories/scheduled-publishing-expiry (schedule columns and expired_at of document_publications); platform-api: controller, dto, PUT route; compose gives the tenant time zone from the tenant settings.

## 5. Out of scope
The scheduled job that calls runDue (event worker); the viewer.

## 6. Dependencies
US-PUB01-001, US-PUB01-002, EPIC-REV-01, the tenant setting time_zone.

## 7. Tests carried forward
2467 Jest passed; 2384 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: future only, within 3650 days, approved only, status expired.
