# TASKS - Sprint S18 (Release R10)

Story: US-IDN01-014 IP allow-listing & network controls: platform rules (epic IDN; owns no route of its own (extends API-ACC-15, 16)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Address rules (P0)  [ST-IDN01-014-BE-01]: `ip-allow-listing-network-controls.rules.ts` replaces the skeleton. Completed: 33 cases in the rules spec (valid and invalid forms, ranges, both families, mapped addresses, empty list, lock-out check).
- [x] Task 2: Gate and settings (P0)  [ST-IDN01-014-BE-02]: `NetworkAccessService`, allowed networks in the settings (column, repository, service with the lock-out warning), request context, network-aware guard, wiring. Completed: 3 gate tests, 2 guard tests, 1 settings test, 1 database test line.
- [x] Task 3: Contract tests over HTTP (P0): 3 new in `test_security_settings_api.py` (list that includes the caller works; warning, then lock-out, other tenant and platform administrator unaffected; bad networks refused).
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
