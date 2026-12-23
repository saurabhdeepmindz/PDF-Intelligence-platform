# TASKS - Sprint S152 (Release R65)

Story: US-REV01-002 Edit headings and content: server rules (epic REV; owns API-REV-03). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Controller and route (P0)  [ST-REV01-002-BE-01]. Completed: editNode, PATCH route, error answers.
- [x] Task 2: Service and request (P0)  [ST-REV01-002-BE-02]. Completed: ReviewEditingService, review-access, node-edit-request; 5 + 9 unit tests.
- [x] Task 3: Store (P0)  [ST-REV01-002-BE-03]. Completed: change() in one transaction, table review_events; 5 database tests.
- [x] Task 4: Answer shape (P0)  [ST-REV01-002-BE-04]. Completed: ReviewDto.toEdit; 4 contract tests.
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
