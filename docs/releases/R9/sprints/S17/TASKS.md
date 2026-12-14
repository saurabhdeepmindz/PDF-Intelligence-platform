# TASKS - Sprint S17 (Release R9)

Story: US-IDN01-012 Encryption: platform rules (epic IDN; owns no route of its own). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Encryption rules (P0)  [ST-IDN01-012-BE-01]: `encryption.rules.ts` replaces the skeleton. Completed: 7 tests (seal and open, label binds the tenant, ten tampering cases give one failure, rotation, bad keys and rings, key never printed, transport check). The first run found a real bug (an empty value sealed to a text the opener refused); fixed and kept as a test.
- [x] Task 2: Regression and close (P0) - see `test-results/summary.md`.
