# PRD - Sprint S136 (Release R60)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Feedback analytics (AI-09) with a route of its own (API-CNT-13).

## 2. Goals (acceptance criteria)
AC-INS-36 to AC-INS-40.

## 3. User story
As an application developer, I want the platform to summarise and group the feedback received on a document, so that I can see the mood and the recurring themes.

## 4. Architecture
LLD EPIC-INS-01 section 6.9. insights/feedback-request (parse), insights/feedback-model (port and stand-in), services/feedback-analytics.service, controller and dto; wired in compose and the router.

## 5. Out of scope
Storing comments (module FBK); a real model; keeping the analysis with a saved result.

## 6. Dependencies
US-INS01-001 (structure and layout gates).

## 7. Tests carried forward
2116 Jest passed; 1782 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: comments come in the body of the call; right documents:read; at most 500 comments of 2000 characters.
