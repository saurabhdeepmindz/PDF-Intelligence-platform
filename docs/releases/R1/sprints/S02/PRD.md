# PRD - Sprint S02 (Release R1)

**Written 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## 1. Overview
Second sprint of the build. It completes the shared security base: input handling, configuration and delivery, outside calls, and safe design (limits, repeats, errors).

## 2. Goals (acceptance criteria)
- US-PLT00-002 Input handling: AC-SEC-PLT-13..19, 58.
- US-PLT00-005 Configuration, delivery, outside calls: AC-SEC-PLT-26..36, 43..47, 53..55, 62.
- US-PLT00-006 Limits, repeats, errors: AC-SEC-PLT-20..25, 61.
The cards list which class carries which criterion; criteria that are process or infrastructure (for example 23 threat notes, 31 cloud permissions, 36 pipeline settings, 43 review) get a test only where code or a settings file can be checked; the rest are recorded as pending with an owner, as in Sprint S01.

## 3. User story
As the platform, every input is validated, every response carries the security headers, every outside call has a timeout and a limit, and an action is never done twice or half done.

## 4. Architecture
LLD section 6.2, 6.5, 6.6. Ten classes in `backend/apps/platform-api`, `backend/libs/{security,common}` and one script `scripts/dependency_scan.py` (Python, outside the back-end checker).

## 5. Out of scope
Everything of Sprint S01 (done or pending there). The Railway services are not part of this sprint.

## 6. Dependencies
Sprint S01 classes: SecretMasker (masking), AccessGuard (security log). Inside the sprint: StartupConfigCheck first, because it unblocks two pending tests of S01.

## 7. Tests carried forward
| Sprint | Story | Test cases | Where they run |
|---|---|---|---|
| S01 | US-PLT00-001, 003, 004 | 39 passed, 8 pending (see `sprints/S01/test-results/summary.md`) | `cd backend && npx jest` |
