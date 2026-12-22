# PRD - Sprint S127 (Release R57)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Document classification (AI-01).

## 2. Goals (acceptance criteria)
AC-INS-01 to AC-INS-04.

## 3. User story
As an application developer, I want the platform to classify documents into the types my tenant defines, so that documents can be sorted and checked.

## 4. Architecture
LLD EPIC-INS-01. insights/ (classification-model with the model port and a stand-in, type-definitions) used by DocumentClassificationService on the layout service; POST queues an operation of kind insight through the shared operation support.

## 5. Out of scope
Summary, entities, data extraction, questions (later stories); stored types per tenant; the worker and ai_results table.

## 6. Dependencies
EPIC-EXT-01 layout service, EPIC-OPS-01 operations, EPIC-AIG-01 gateway (stand-in).

## 7. Tests carried forward
2036 Jest passed; 1735 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: types named in each request; 60% limit; right documents:update for the POST.
