# PRD - Sprint S06 (Release R3)

**Written 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Tenant-level configuration, server side (FR-154.1 to FR-154.4): each tenant's modules, limits, retention, branding and time zone are set separately; a setting the tenant did not choose takes a platform default and is shown as such; a change applies from the moment it is saved and does not alter finished work; every change is recorded with who, when, and the old and new value.

## 2. Goals (acceptance criteria)
AC-TEN-07 and the security criteria AC-SEC-PADM-05-01 to 05-07 (the last two, file and outside-address rules, do not apply to these calls: no file is uploaded, no outside address is stored).

## 3. User story
As a platform administrator, I want the platform to provide tenant-level configuration (TEN-03), so that the platform will let limits, enabled modules, pipelines, AI models, retention and branding be set separately for each tenant.

## 4. Architecture
LLD `docs/modules/TEN/lld/EPIC-TEN-01/` section 6.6. New table `tenant_settings` (HLD Appendix A.M1; one row per tenant, made at the first change). Library `tenancy`: `tenant-settings-rules.ts` (setting names, platform defaults, field rules), `TenantLevelConfigurationService`, `tenant-settings.merge.ts` (pure: effective settings and the list of changes), repository `tenant-level-configuration/` (the only code that touches the table). Platform API: `TenantLevelConfigurationController` (plain class like the onboarding one), `TenantLevelConfigurationDto`, four routes in the thin HTTP adapter. The shared error answer moved to `controllers/tenancy/api-failure.ts`.

Contracts: API-TEN-09 `GET /tenants/current`, API-TEN-10 `PATCH /tenants/current`, API-TEN-18 `POST /tenants/current/exports` (202), API-TEN-04 `PATCH /tenants/{tenant_id}`.

Design choices made here (the contract file names no body fields, so these are ours; all are in section 9 for the owner):
- Nine settings: `enabled_modules`, `max_console_users`, `max_documents_per_month`, `document_retention_years`, `audit_retention_years`, `restore_window_days`, `product_name`, `main_colour`, `time_zone`. Answers group them as modules, limits, retention, branding, time zone, plus `setting_sources` (tenant or platform_default).
- A setting can be sent back to the platform default with `reset: [names]`.
- Own-tenant calls (API-TEN-09, 10, 18) belong to the tenant administrator and take the tenant from the session; a platform administrator has no own tenant and gets 403. API-TEN-04 belongs to the platform administrator and may also rename the tenant.
- A tenant being deleted or removed cannot change settings (422 STATE_NOT_ALLOWED).
- The export call queues a job and returns a reference; the worker that builds the file is not part of this story.

## 5. Out of scope
Pipelines and AI model choice (FR-154.1 names them; they need the pipeline and AI-model modules), plan limits as a ceiling on tenant limits (plans story), the export file itself (event worker), console screens (US-TEN01-002), key and region settings (other stories).

## 6. Dependencies
Tenant onboarding (R2 S03/S04), data isolation (R3 S05), Security Baseline classes (R1). Contract tests need the test-mode API.

## 7. Tests carried forward
| Sprint | Story | Test cases | Where they run |
|---|---|---|---|
| S01 to S05 | US-PLT00-001 to 006, US-TEN01-004, 005 | 206 Jest passed, 6 pending; 21 pytest passed, 1 skipped | `cd backend && npx jest` (with `TEST_DATABASE_URL`); `python -m pytest` |

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The platform default values (50 console users, 5,000 documents a month, retention 7 and 7 years, restore window 30 days, time zone Asia/Kolkata, modules documents, search and AI) are suggestions; HLD C-09 supports the retention values. KCHSL to confirm.
- The allowed ranges (retention 1 to 10 years, restore window 1 to 90 days) are suggestions for the platform minimum and maximum in C-26.
- A tenant limit may be set without a plan ceiling for now.
