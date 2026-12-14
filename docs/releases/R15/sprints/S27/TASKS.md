# TASKS - Sprint S27 (Release R15)

Story: US-AIG01-010 Caching: platform rules (epic AIG; owns none (platform rules, no route)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Cache rules (P0)  [ST-AIG01-010-BE-02]: `ai-cache-rules.ts`, setting `ai_cache_hours`. Completed: 4 key and size cases and 1 setting case.
- [x] Task 2: Policy and repository (P0)  [ST-AIG01-010-BE-02]: `CachingPolicy`, repository with table, in-memory fake. Completed: 4 policy cases and 4 database cases.
- [x] Task 3: Reuse rules (P0)  [ST-AIG01-010-BE-01]: `CachingRules`. Completed: 9 cases (reuse, tenants, prompt or model change, period, default, off, not cacheable, unreadable setting, purge). 4 contract tests of the setting over HTTP.
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
