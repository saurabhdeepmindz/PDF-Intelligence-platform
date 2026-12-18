# PRD - Sprint S64 (Release R33)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Encrypted and password protected handling (FR VAL-04). Closes Release R33.

## 2. Goals (acceptance criteria)
AC-VAL-14 to AC-VAL-17 with AC-SEC-VAL-01, 02, 04.

## 3. User story
As an application developer, I want to send the password with a protected PDF, so that it can be processed without my removing the protection first.

## 4. Architecture
LLD EPIC-VAL-01 section 6.4. Detection in the PDF scan; PdfOpenerPort with a test-environment stand-in; the shared intake opens, keeps both copies and records the note.

## 5. Out of scope
The real decryption, passwords in batches, screens.

## 6. Dependencies
S62 and S63 checks, shared intake.

## 7. Tests carried forward
1347 Jest passed; 838 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Keeping an unprotected working copy (blue).
