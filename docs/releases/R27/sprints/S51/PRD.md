# PRD - Sprint S51 (Release R27)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Credentials of applications, server rules (FR-187). First sprint of Release R27.

## 2. Goals (acceptance criteria)
AC-DEV-19 to AC-DEV-23 with AC-SEC-DEV-01 to 04.

## 3. User story
As a tenant administrator, I want to manage the keys and OAuth clients of my applications, so that they can call the platform safely and I can stop them at any time.

## 4. Architecture
LLD section 6.7 and 13.1 of DEV. New library libs/developer (rules, repository, service), table oauth_clients, one controller with seven routes, rights keys:read, keys:write, oauth:read, oauth:write.

## 5. Out of scope
Screens, the OAuth token flow, key use counting by operation.

## 6. Dependencies
Application keys table and secret hashing (identity module), audit writer.

## 7. Tests carried forward
1096 Jest passed; 574 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Limits and scopes are Suggested (blue).
