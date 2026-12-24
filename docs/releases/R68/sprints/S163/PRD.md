# PRD - Sprint S163 (Release R68)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Security pack of EPIC-PUB-01.

## 2. Goals (acceptance criteria)
AC-SEC-PUB-01 to AC-SEC-PUB-04.

## 3. User story
As the product owner, I want the publishing routes proven safe against every caller and hostile input, so that no tenant sees or changes the publication of another and nothing unapproved is published.

## 4. Architecture
tests/security/pub (conftest shares the running API of the contract tests; one test file with the five route kinds, caller types, hostile input, limits, concurrency, audit and one end-to-end flow). The race it found is fixed in the publication repository.

## 5. Out of scope
Rate limiting (429) until it is wired; viewer routes that do not exist yet.

## 6. Dependencies
US-PUB01-001, US-PUB01-002, US-PUB01-008.

## 7. Tests carried forward
2488 Jest passed; 2389 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
The test stack has one user per tenant.
