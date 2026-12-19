# TASKS - Sprint S72 (Release R37)

Story: US-OPS01-004 Watermarking and stamping (epic OPS; owns API-DOC-22 (add a watermark or stamp); the operation route API-DOC-36 now also shows watermark requests). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Rules (P0)  [ST-OPS01-004-BE-01]: six stamp kinds, positions, limits, pages. Completed: 10 unit tests.
- [x] Task 2: Service and route (P0)  [ST-OPS01-004-BE-02, BE-04]: queue, pages stamped, audit without the image, idempotency, refusals. Completed: unit tests and 11 contract tests.
- [x] Task 3: Regression and close (P0) - see `test-results/summary.md`.
