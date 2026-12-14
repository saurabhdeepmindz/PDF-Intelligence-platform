# PRD - Sprint S28 (Release R15)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Evaluation and quality benchmarks, server rules (FR-174): the platform keeps golden sets of test documents with their correct answers, runs a golden set against a prompt version or model and reports accuracy, compares a new result with the current one and flags any document that got worse, and keeps golden sets apart from live documents. Second sprint of Release R15.

## 2. Goals (acceptance criteria)
AC-AIG-17 (run and report accuracy), AC-AIG-18 (flag documents that got worse), AC-AIG-19 (sets belong to a tenant or the platform, never mixed with live documents), with the security criteria AC-SEC-AIG-01 to 04.

## 3. User story
As a platform administrator, I want the platform to provide evaluation & quality benchmarks (AIG-08), so that the platform will keep golden sets of test documents with their correct answers.

## 4. Architecture
LLD section 13.8 of AIG. New tables `golden_sets` and `golden_runs` (migration `20261214260000_golden_sets`). New in `libs/tenancy`: `evaluation-rules.ts` (checks and scoring), `EvaluationQualityBenchmarksService` (list, create, run, completeRun, failRun), `repositories/evaluation-quality-benchmarks/*`, in-memory fake. In the app: controller, DTO, `GET` and `POST /api/v1/ai/golden-sets`, `POST /api/v1/ai/golden-sets/{golden_set_id}/runs`, rights `golden:read` and `golden:write` for both administrators.

## 5. Out of scope
The gateway that runs the documents, the job route, the Python step, console screens, loading sample documents from files.

## 6. Dependencies
AI providers (S21), private models gate (S22), prompt versions (S24), audit and idempotency (R1).

## 7. Tests carried forward
647 Jest passed; 260 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Up to 100 golden sets per owner, 100 test documents per set, 20,000 characters per text and per expected answer, expected answers nested at most 6 levels are suggestions.\n- Accuracy is a whole number of thousandths (923 = 92.3 per cent).\n- One open run per set; names are unique per owner ignoring case.
