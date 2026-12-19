# PRD - Sprint S73 (Release R38)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Password protection and permissions: server rules (FR-029). Opens Release R38.

## 2. Goals (acceptance criteria)
AC-OPS-17 to AC-OPS-20 with AC-SEC-OPS-01, 02, 04.

## 3. User story
As an application developer, I want to protect a PDF with a password and set what readers may do, so that only the right people open or copy it.

## 4. Architecture
LLD EPIC-OPS-01 section 6.5. Rules in protect-rules.ts; secret-sealer.ts seals passwords; PasswordProtectionService on OperationSupport.

## 5. Out of scope
The worker that encrypts; removing the sealed password after use.

## 6. Dependencies
S69 to S72.

## 7. Tests carried forward
1418 Jest passed; 958 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Sealing instead of never keeping a password: product owner to confirm (blue).
