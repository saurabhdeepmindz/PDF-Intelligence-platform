# TASKS - Sprint S156 (Release R66)

Story: US-REV01-006 Change history and undo: server rules (epic REV; owns API-REV-06, API-REV-04). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Controller and route (P0)  [ST-REV01-006-BE-01]. Completed: getHistory, GET route.
- [x] Task 2: Rules (P0)  [ST-REV01-006-BE-02]. Completed: history-request, undo, ReviewHistoryService, undo path of the operations service; 7 + 4 + 6 unit tests.
- [x] Task 3: Store (P0)  [ST-REV01-006-BE-03]. Completed: history(), eventAt(), undone() in the repository, with an integration test.
- [x] Task 4: Answer shape (P0)  [ST-REV01-006-BE-04]. Completed: ReviewDto.toHistory; 4 contract tests.
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
