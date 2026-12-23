# PRD - Sprint S155 (Release R66)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Approval workflow (REV-05), server side: API-REV-07 and API-REV-08.

## 2. Goals (acceptance criteria)
AC-REV-21 to AC-REV-25.

## 3. User story
As an approver, I want to approve a review or send it back with a reason, so that nothing is published before the last approval.

## 4. Architecture
LLD EPIC-REV-01 section 6.5. review/approval-request, services/review-approval (levels, different approvers, one transaction with the record), table review_approvals, column approval_level, tenant setting review_approval_levels.

## 5. Out of scope
Named approvers per level, the screens, publishing.

## 6. Dependencies
US-REV01-001, US-REV01-002.

## 7. Tests carried forward
2334 Jest passed; 2229 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: 1 to 3 levels, a different approver per level.
