# PRD - Sprint S36 (Release R19)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Custom steps and plug-ins, platform rules (FR-140): projects add their own steps through a published contract, placeable like any step, with the same limits, retries and logs, seeing only their own tenant's data, and not able to stop other tenants' jobs.

## 2. Goals (acceptance criteria)
AC-PIP-17 (plug-in contract), AC-PIP-18 (placeable like any step), AC-PIP-19 (same limits, retries and logs), AC-PIP-20 (own tenant only, failure isolated).

## 3. User story
As a platform administrator, I want the platform to let consuming projects add their own processing steps through a published plug-in contract (WF-06), so that a project can extend processing without changing the platform.

## 4. Architecture
LLD section 13.6 of PIP. New in `libs/tenancy`: `step-plugin.ts` (code pattern, `StepPlugin`, `StepRegistry`, `scopedData`, `runCustomStep`); `pipeline-rules.ts` accepts registered custom codes and their options; `job-rules.ts` gives any step a limit and retries (custom default 300 s and 2); the configure service takes the option rules of registered plug-ins. No route, no migration.

## 5. Out of scope
Loading plug-ins at start-up, workers, tenant limits for custom steps, console screens.

## 6. Dependencies
Configurable pipelines (S32), retry rules (S34).

## 7. Tests carried forward
839 Jest passed; 369 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The code form `custom.<name>` and the default limit and retries are suggestions.\n- All tenants of the registering project may use its plug-ins.
