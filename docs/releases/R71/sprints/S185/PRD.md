# PRD - Sprint S185 (Release R71)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Threaded replies (FB-05): API-FBK-04, API-FBK-11.

## 2. Goals (acceptance criteria)
AC-FBK-14 to AC-FBK-18.

## 3. User story
As an administrator, I want to reply to feedback, so that the person who gave it knows what happened.

## 4. Architecture
LLD EPIC-FBK-01 section 6.5. libs/feedback: reply-model, services/threaded-replies, repositories/feedback-replies (table feedback_replies, migration 20261226140000); controller threaded-replies.controller.ts.

## 5. Out of scope
The reply box (client); sending the notice (module 26).

## 6. Dependencies
US-FBK01-002 (feedback), US-FBK01-008 (reading).

## 7. Tests carried forward
2811 Jest passed; 2851 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: 4000 characters, 15 minutes to edit.
