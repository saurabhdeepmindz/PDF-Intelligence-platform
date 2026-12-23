# TASKS - Sprint S155 (Release R66)

Story: US-REV01-005 Approve or send back a review: server rules (epic REV; owns API-REV-07, API-REV-08). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Controller and routes (P0)  [ST-REV01-005-BE-01]. Completed: approveReview, rejectReview, two POST routes.
- [x] Task 2: Rules (P0)  [ST-REV01-005-BE-02]. Completed: approval-request, ReviewApprovalService; 25 + 6 unit tests; edits reset the levels.
- [x] Task 3: Store (P0)  [ST-REV01-005-BE-03]. Completed: review_approvals table, approval_level column, approvals(), decision saved with the change; integration test.
- [x] Task 4: Answer shape and setting (P0)  [ST-REV01-005-BE-04]. Completed: ReviewDto.toApproval, approval_level in the review and the queue, tenant setting review_approval_levels; 5 contract tests.
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
