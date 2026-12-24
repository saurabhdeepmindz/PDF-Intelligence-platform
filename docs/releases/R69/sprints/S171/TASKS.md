# TASKS - Sprint S171 (Release R69)

Story: US-GEN01-004 Template-based PDF generation: server rules (epic GEN; owns API-DOC-28, API-DOC-39, API-DOC-40). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Route (P0)  [ST-GEN01-004-BE-01, ST-GEN01-004-BE-04]. Completed: TemplateBasedPdfGenerationController, Dto, routes for API-DOC-28, API-DOC-39, API-DOC-40, composition; contracts updated and added.
- [x] Task 2: Rules (P0)  [ST-GEN01-004-BE-02]. Completed: template-model (blanks, requests, data for every blank), template-pdf, DocumentTemplatesService, TemplateBasedPdfGenerationService with removal of earlier documents when one fails.
- [x] Task 3: Store (P0)  [ST-GEN01-004-BE-03]. Completed: table templates (migration 20261225090000), PrismaTemplatesRepository, in-memory store.
- [x] Task 4: Tests (P0)  [ST-GEN01-004-BE-05]. Completed: unit tests of the model, the PDF, both services, the store (database), and TC_GEN01_004 in tests/contract/test_generation_api.py (4 tests).
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
