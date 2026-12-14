# TASKS - Sprint S29 (Release R16)

Story: US-AIG01-012 Guardrails: server rules (epic AIG; owns API-AIG-15, API-AIG-16). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Rules and decision (P0)  [ST-AIG01-012-BE-04, BE-02]: `guardrail-rules.ts`, `guardrails.policy.ts`. Completed: 8 rule cases and 12 policy cases (masking, check digit, hidden instructions, filters, block, too long).
- [x] Task 2: Service, repository (P0)  [ST-AIG01-012-BE-02, BE-03]: `GuardrailsService`, repository with one table, in-memory fake. Completed: 12 service cases and 4 database cases.
- [x] Task 3: Routes and contract tests (P0)  [ST-AIG01-012-BE-01]: two routes, rights, wiring. Completed: 4 contract tests over HTTP and 2 router rows.
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
