# PRD - Sprint S65 (Release R34)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Malware and active-content scan with quarantine (FR VAL-05). Opens Release R34.

## 2. Goals (acceptance criteria)
AC-VAL-18 to AC-VAL-22 with AC-SEC-VAL-01, 02, 04.

## 3. User story
As a security officer, I want risky files held apart and never processed, so that a hostile file cannot reach the pipeline.

## 4. Architecture
LLD EPIC-VAL-01 section 6.5. Active content rules and a scanner port; the shared intake saves the document as Quarantined and starts no job.

## 5. Out of scope
Release from quarantine (route not in the contract), real scanning engine, screens.

## 6. Dependencies
S62 to S64 checks, shared intake.

## 7. Tests carried forward
1351 Jest passed; 845 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Any active content quarantines (AC-VAL-19).
