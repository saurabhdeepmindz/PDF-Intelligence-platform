# TASKS - Sprint S158 (Release R67)

Story: US-REV01-008 Correct tables and form fields: server rules (epic REV; owns API-REV-05). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Controller and route (P0)  [ST-REV01-008-BE-01]. Completed: correctExtraction, PATCH route.
- [x] Task 2: Rules (P0)  [ST-REV01-008-BE-02]. Completed: request, correction rules, ReviewCorrectionService; 19 + 6 + 7 unit tests.
- [x] Task 3: Store (P0)  [ST-REV01-008-BE-03]. Completed: review_corrections table, corrections(), upsert with the change; integration test.
- [x] Task 4: Answer shape (P0)  [ST-REV01-008-BE-04]. Completed: ReviewDto.toCorrection and corrections in the review; 3 contract tests.
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
