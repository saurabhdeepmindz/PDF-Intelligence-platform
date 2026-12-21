# PRD - Sprint S101 (Release R48)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Multi-language OCR (OCR-04).

## 2. Goals (acceptance criteria)
AC-OCR-15 to AC-OCR-18.

## 3. User story
As a platform administrator, I want configurable language packs including Indian languages, so that documents in many languages can be read.

## 4. Architecture
LLD EPIC-OCR-01 section 6.5. Language catalogue and rules in ocr/language-packs.ts; tenant setting ocr_languages; engine port carries its active packs.

## 5. Out of scope
Real language packs; language detection from the words; a list route.

## 6. Dependencies
US-OCR01-002 to 004; tenant settings (TEN).

## 7. Tests carried forward
1688 Jest passed; 1429 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested for KCHSL: English is the only language in the first release (Q-006), the others are built but stay inactive.
