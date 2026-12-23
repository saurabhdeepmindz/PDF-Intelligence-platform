# TASKS - Sprint S154 (Release R66)

Story: US-REV01-004 Review queue: server rules (epic REV; owns API-REV-01). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Controller and route (P0)  [ST-REV01-004-BE-01]. Completed: listQueue, GET route before the review route.
- [x] Task 2: Rules (P0)  [ST-REV01-004-BE-02]. Completed: review-queue-request, ReviewQueueService; 16 + 8 unit tests.
- [x] Task 3: Store (P0)  [ST-REV01-004-BE-03]. Completed: queue() and counts() in the repository, with an integration test.
- [x] Task 4: Answer shape (P0)  [ST-REV01-004-BE-04]. Completed: ReviewDto.toQueue; 3 contract tests.
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
