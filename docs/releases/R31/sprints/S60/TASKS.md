# TASKS - Sprint S60 (Release R31)

Story: US-ING01-002 Bulk / batch upload: server rules (epic ING; owns API-BAT-01, API-BAT-02, API-BAT-03). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Store, ZIP reader and rules (P0)  [ST-ING01-002-BE-01, BE-03]: batches table, batch id on documents, strict ZIP reader, limits as tenant settings. Completed: unit and database tests.
- [x] Task 2: Service and routes (P0)  [ST-ING01-002-BE-02, BE-04]: create, list and get; per-file results; larger multipart body. Completed: unit tests and 9 contract tests.
- [x] Task 3: Regression and close (P0) - see `test-results/summary.md`.
