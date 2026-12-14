# Release R18

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic PIP-01 continued: jobs can be listed and read. Opens Release R18.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-PIP01-007 Asynchronous job processing: reading jobs (API-JOB-01, API-JOB-02) | ST-PIP01-007-BE-01, BE-02, BE-03, BE-04 | S33 |
| US-PIP01-008 Error handling and retry (API-JOB-03) | ST-PIP01-008-BE-01, BE-02, BE-03, BE-04 | S34 |

Next in the suggested order: US-PIP01-009 priority and cancel (API-JOB-05), 011 conditional routing (API-PIP-07/08), 012 processing logs (API-JOB-04), 013 security pack.

## Sprints
S33 (built and closed 14 Dec 2026; see `sprints/S33/test-results/summary.md`).
S34 (built and closed 14 Dec 2026; see `sprints/S34/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S33 | the previous closing run (776 Jest, 354 pytest) | `sprints/S33/test-results/regression/2026-12-14_closing/` | check.sh PASS; 796 Jest passed; 360 pytest passed, 17 skipped |
| S34 | the previous closing run (796 Jest, 360 pytest) | `sprints/S34/test-results/regression/2026-12-14_closing/` | check.sh PASS; 814 Jest passed; 363 pytest passed, 17 skipped |

## Open in this release
- The workers and the queue are not built: every job stays `queued` with progress 0, so the running, failed and restart answers are proven with stand-in data only.
- The tenant setting for step time limits (AC-PIP-08) is not built; a port answers 'no own limits' and the suggested defaults apply (validate 60 s, text recognition 900 s, extraction 600 s, structuring 300 s, review none, publish 120 s).
- A platform administrator reads the jobs of every tenant (read only); suggested.
- Job steps now keep the number of tries and an error code (migration `20261214300000_job_step_attempts`); retry and rerun are story 008.
- 429 and audit read-back: as before.
- The workers are not built: nothing reports a failed try yet. The retry rules run in `recordStepFailure`, proven with prepared data; the worker story calls it.
- The tenant setting for the number of retries per step (AC-PIP-12) is not built; a port answers 'no own value' and the suggested defaults apply (validate 2, text recognition 3, extraction 3, structuring 2, review 0, publish 3; waits 30 s doubling to 15 min).
- The 'failed' event goes to a stand-in that does nothing; webhooks and mail (ADM/EVT stories) will receive it.
- A platform administrator may also run a failed job again (the contract names A3); suggested. Role A2 is not built.
- Run again resets the same job (finished steps stay finished); the full history of tries comes with processing logs (story 012).
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
