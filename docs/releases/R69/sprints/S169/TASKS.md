# TASKS - Sprint S169 (Release R69)

Story: US-GEN01-001 Export structured output: server rules (epic GEN; owns API-DOC-26 (answers 201), API-DOC-38 (new)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Routes (P0)  [ST-GEN01-001-BE-01, ST-GEN01-001-BE-04]. Completed: ExportStructuredOutputController, Dto, POST exports and GET export file; contract API-DOC-38 added, API-DOC-26 updated.
- [x] Task 2: Writers and rules (P0)  [ST-GEN01-001-BE-02]. Completed: exportRequest, JSON/Markdown/HTML/text writers, DOCX writer and ZIP container with the standard library, ExportContentSource, ExportStructuredOutputService; 4 + 2 + 8 + 6 unit tests.
- [x] Task 3: Store (P0)  [ST-GEN01-001-BE-03]. Completed: table document_exports (migration), PrismaExportsRepository, InMemoryExports; 3 integration tests.
- [x] Task 4: Tests (P0)  [ST-GEN01-001-BE-05]. Completed: TC_GEN01_001 in tests/contract/test_generation_api.py (3 tests: all formats and the file, reviewed sections, walls and bad input); the test tenant gets documents:download.
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
