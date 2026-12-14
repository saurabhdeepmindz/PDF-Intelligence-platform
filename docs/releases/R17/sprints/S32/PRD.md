# PRD - Sprint S32 (Release R17)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Configurable pipelines, server rules (FR-136): a tenant can enable, disable, reorder and set options for the steps of a pipeline without writing code; a configured pipeline is saved under a name and is reusable; the platform refuses steps that cannot work together and says why; each change is a new version and documents record the version; a pipeline is visible and usable only by the tenant that made it. Second sprint of Release R17.

## 2. Goals (acceptance criteria)
AC-PIP-04 (saved under a name, reusable), AC-PIP-05 (each change a new version), AC-PIP-06 (visible only to its tenant), with the security criteria AC-SEC-PIP-01 to 04.

## 3. User story
As a tenant administrator, I want the platform to provide configurable pipelines (WF-02), so that I can enable, disable, reorder and set options for the steps of a pipeline without writing code.

## 4. Architecture
LLD section 13.2 of PIP. Migration `20261214290000_pipeline_step_settings` converts the saved steps to settings (step, enabled, options). New in `libs/tenancy`: step settings, options and `checkConfigure`, `checkCopy`, `sameSettings` in `pipeline-rules.ts`; `ConfigurablePipelinesService` (copy, configure); `repositories/configurable-pipelines/*` (find, name check, count, create, versioned update); in-memory fake sharing the pipeline records. In the app: controller, DTO, `PUT /api/v1/pipelines/{pipeline_id}`, `POST /api/v1/pipelines/{pipeline_id}/copy`, right `pipelines:configure`, errors PIPELINE_READ_ONLY (403), PIPELINE_NAME_TAKEN, PIPELINE_LIMIT_REACHED (422) and PIPELINE_CHANGED (409).

## 5. Out of scope
Routing rules, profiles, job routes, the Python step, console screens.

## 6. Dependencies
Predefined pipelines (S31), tenant status, audit and idempotency (R1).

## 7. Tests carried forward
748 Jest passed; 348 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Up to 50 pipelines per tenant, 12 steps, names of 2 to 60 characters are suggestions.\n- Only the enabled steps become the steps of a job.\n- A change of the steps is a new version; a change of name or description is not.
