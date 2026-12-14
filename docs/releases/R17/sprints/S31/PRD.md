# PRD - Sprint S31 (Release R17)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Predefined pipelines, server rules (FR-135): the platform offers ready-made pipelines that chain steps such as validate, extract, text recognition, structure, review and publish; the caller can name one when sending a document; each is described in the documentation; they are available to every tenant and cannot be changed by a tenant. First sprint of Release R17.

## 2. Goals (acceptance criteria)
AC-PIP-01 (name a ready-made pipeline when sending a document), AC-PIP-02 (each described with its steps and order), AC-PIP-03 (available to every tenant, not changeable by a tenant), with the security criteria AC-SEC-PADM-13-01 to 05 and AC-SEC-TADM-13-01 to 05.

## 3. User story
As a platform administrator, I want the platform to provide predefined pipelines (WF-01), so that the platform will offer ready-made pipelines that chain steps such as validate, extract, text recognition, structure, review and publish.

## 4. Architecture
LLD section 13.1 of PIP. New tables `pipelines`, `jobs`, `job_steps` (migration `20261214280000_pipelines`, with the four ready-made pipelines as seed rows with fixed identifiers). New in `libs/tenancy`: `pipeline-rules.ts` (steps, order rules, run request, ready-made list), `PredefinedPipelinesService` (list, get, run), `repositories/predefined-pipelines/*`, in-memory fake. In the app: controller, DTO, `GET /api/v1/pipelines`, `GET /api/v1/pipelines/{pipeline_id}`, `POST /api/v1/pipelines/{pipeline_id}/runs` (202), rights `pipelines:read` and `pipelines:run`.

## 5. Out of scope
Copying and changing pipelines, the job routes, the queue and workers, profiles, the Python step, console screens.

## 6. Dependencies
Tenant status (R1), audit and idempotency (R1), the document modules (stand-in).

## 7. Tests carried forward
714 Jest passed; 341 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Four ready-made pipelines, six steps and the order rules are suggestions.\n- Up to 50 documents per run and 12 steps per pipeline are suggestions.\n- A platform administrator has no tenant and cannot run a pipeline.\n- A job keeps the pipeline version it started on.
