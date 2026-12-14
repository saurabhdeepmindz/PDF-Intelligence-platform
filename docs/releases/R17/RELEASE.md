# Release R17

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic PIP-01 (module 5): pipelines, profiles, jobs and processing logs. Built on stand-ins for the document modules and the queue. Two sprints to a release; this sprint opens Release R17.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-PIP01-005 Predefined pipelines: server rules (API-PIP-01, API-PIP-02, API-PIP-05) | ST-PIP01-005-BE-01, BE-02, BE-03, BE-04 | S31 |

Next in the suggested order: US-PIP01-006 configurable pipelines (API-PIP-04, API-PIP-03), then 007 jobs, 008 retry, 009 priority, 011 conditional routing, 012 logs, 013 security pack.

## Sprints
S31 (built and closed 14 Dec 2026; see `sprints/S31/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S31 | the previous closing run (714 Jest, 341 pytest) | `sprints/S31/test-results/regression/2026-12-14_closing/` | check.sh PASS; 748 Jest passed; 348 pytest passed, 17 skipped |

## Open in this release
- Documents are not checked: the document modules do not exist, so a stand-in accepts any valid document identifier. A run for a document of another tenant cannot be refused until the document lookup exists. Moves to the document module story.
- Nothing runs the jobs: they are written as queued with their steps. The queue and the workers (pipeline orchestrator) are not built; the queue stand-in does nothing, so the jobs wait in the database.
- The job routes (API-JOB-01 to 05) come in the next stories; the `status_path` in the answer points to `/api/v1/jobs/{job_id}`, which does not exist yet.
- A platform administrator has no tenant and cannot run a pipeline (answer 403); the contract names A3 for the run, so this is suggested and goes to the product owner.
- The four ready-made pipelines and the order rules of the steps are suggestions; KCHSL is asked to confirm the list (query already in the FRD). Copying a pipeline and changing the steps come in story 006.
- Processing profiles (API-PIP-06) are not owned by any story of this epic; they stay open.
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
