# PRD - Sprint S131 (Release R58)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Question answering over a document (AI-05).

## 2. Goals (acceptance criteria)
AC-INS-19 to AC-INS-23.

## 3. User story
As an application developer, I want the platform to answer a question about a document, so that I get an answer grounded in the document with its source, or a plain statement that it is not there.

## 4. Architecture
LLD EPIC-INS-01. insights/question-request (body), insights/question-model (port, stand-in); QuestionAnsweringService uses the layout gate and the structure service; route served by QuestionAnsweringController.

## 5. Out of scope
Translation and other tasks (later stories); answers drawn from several documents (search epic); keeping questions and answers.

## 6. Dependencies
US-INS01-001 to US-INS01-004 (insights pattern), US-STR (structure).

## 7. Tests carried forward
2072 Jest passed; 1756 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: right documents:read; answer at once (200) as in the contract; audit as digests; 60% review limit.
