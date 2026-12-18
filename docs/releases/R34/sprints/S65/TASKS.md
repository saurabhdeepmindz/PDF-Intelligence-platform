# TASKS - Sprint S65 (Release R34)

Story: US-VAL01-005 Malware and active-content scan with quarantine (epic VAL; owns none owned (runs inside API-DOC-01, API-DOC-05, API-BAT-01; adds the answer field quarantined and the status value Quarantined)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Rules and port (P0)  [ST-VAL01-005-BE-01]: find active content, reasons, scanner port. Completed: unit tests.
- [x] Task 2: Intake and status (P0)  [ST-VAL01-005-BE-02]: Quarantined status and migration, no job, audit entry, batch counts. Completed: unit tests and 6 contract tests.
- [x] Task 3: Regression and close (P0) - see `test-results/summary.md`.
