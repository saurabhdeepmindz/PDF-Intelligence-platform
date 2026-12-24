# TASKS - Sprint S170 (Release R69)

Story: US-GEN01-003 Convert Office, HTML or images to PDF: server rules (epic GEN; owns API-DOC-27). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Route (P0)  [ST-GEN01-003-BE-01, ST-GEN01-003-BE-04]. Completed: ConvertToPdfController, Dto, route POST /api/v1/documents/convert (multipart), composition; contract API-DOC-27 updated.
- [x] Task 2: Converter (P0)  [ST-GEN01-003-BE-02]. Completed: ZIP part reader with limits, text of DOCX, XLSX, PPTX and HTML, PDF writer (text pages and one picture page, JPEG and PNG without re-encoding), ConvertToPdfService.
- [x] Task 3: Store (P1)  [ST-GEN01-003-BE-03]. Completed: no table of its own; the PDF is kept by the existing upload.
- [x] Task 4: Tests (P0)  [ST-GEN01-003-BE-05]. Completed: 28 unit tests and TC_GEN01_003 in tests/contract/test_generation_api.py (3 tests).
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
