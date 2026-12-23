# TASKS - Sprint S153 (Release R66)

Story: US-REV01-003 Add, remove, reorder, merge, split nodes: server rules (epic REV; owns API-REV-04). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Controller and route (P0)  [ST-REV01-003-BE-01]. Completed: operateNodes, POST route.
- [x] Task 2: Rules and service (P0)  [ST-REV01-003-BE-02]. Completed: node-operation-request, node-operations, ReviewNodeOperationsService; 4 + 12 + 6 unit tests.
- [x] Task 3: Store (P0)  [ST-REV01-003-BE-03]. Completed: the same change() with the event kind node_operation.
- [x] Task 4: Answer shape (P0)  [ST-REV01-003-BE-04]. Completed: ReviewDto.toOperation; 4 contract tests.
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
