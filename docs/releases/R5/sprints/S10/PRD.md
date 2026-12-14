# PRD - Sprint S10 (Release R5)

**Written 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Data residency, server side (FR-158.1 to FR-158.4): a tenant's data and processing are pinned to a chosen region or to the tenant's own premises; the platform shows where the data sits; changing the pin is a controlled, audited operation.

## 2. Goals (acceptance criteria)
AC-TEN-18 (shows where the data sits), AC-TEN-19 (change of pin is controlled and audited), AC-SEC-TEN-01, 02, 04. AC-TEN-17 (refuse storage, processing or AI services outside the pinned place) is only partly met: this story records and states the pin; the storage, processing and AI modules that must obey it do not exist yet (section 5).

## 3. User story
As a platform administrator, I want the platform to provide data residency (TEN-07), so that a tenant's data and processing are pinned to a chosen region or to on-premise.

## 4. Architecture
LLD section 6.10. No new table: the region is the `region` column of `tenants` (S03), already chosen at creation (API-TEN-01). New: `region-rules.ts` (field rules, the on-premise value, the "where the data sits" statement), `DataResidencyService`, `DataResidencyController`, `DataResidencyDto`, one route. The separate `DataResidencyRepository` of the LLD is not built; the tenant repository is used.

Contract: API-TEN-11 `PUT /tenants/{tenant_id}/region`, body `{ "region": text }`, answer 200 with the tenant plus `residency {region, on_premise, storage, processing, ai_services, statement}`.

Design choices (the contract names no body fields; all in section 9):
- Platform administrator only, right `tenant:region`.
- Only a region this installation offers is accepted (test mode: in-mumbai, in-hyderabad, on-premise); another is refused with the field named.
- A tenant in `onboarding` can be pinned at once. A tenant in any other open state is refused with 422 `REGION_MOVE_NOT_ALLOWED`: it may hold data and no planned move exists. A tenant being deleted or removed is refused.
- The same region again is a no-op. Every change is audited with the old and new region.
- Storage, processing and AI services are always pinned to the same one place.

## 5. Out of scope
Making storage, processing and AI services obey the pin (AC-TEN-17; needs those modules), the planned move of data between regions, the console screen (US-TEN01-003).

## 6. Dependencies
Tenant onboarding (R2), isolation tiers (R4 S08, same safe-stop rule), audit (R1).

## 7. Tests carried forward
| Sprint | Story | Test cases | Where they run |
|---|---|---|---|
| S01 to S09 | US-PLT00-001 to 006, US-TEN01-004 to 009 | 324 Jest passed, 6 pending; 45 pytest passed, 5 skipped | `cd backend && npx jest` (with `TEST_DATABASE_URL`); `python -m pytest` |

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The list of regions and the value `on-premise` are installation settings; the real list is for the owner and KCHSL.
- Refusing a region change once a tenant has left `onboarding` is a safe stop, not a final rule.
- The wording of the residency statement is ours.
