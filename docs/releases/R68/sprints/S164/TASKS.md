# TASKS - Sprint S164 (Release R68)

Story: US-PUB01-006 Download and export controls: server rules (epic PUB; owns API-REV-16, API-REV-17 (new)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Controller, dto and routes (P0)  [ST-PUB01-006-BE-01, ST-PUB01-006-BE-04]. Completed: DownloadExportControlsController, Dto, GET and PUT controls routes; contracts API-REV-16 and API-REV-17 added to the OpenAPI file and the stories.
- [x] Task 2: Rules (P0)  [ST-PUB01-006-BE-02]. Completed: controlsRequest, DownloadExportControlsService (read, set, of); 2 + 6 unit tests.
- [x] Task 3: Store (P0)  [ST-PUB01-006-BE-03]. Completed: controls columns of document_publications (migration), PrismaControlsRepository, InMemoryControls; 3 integration tests.
- [x] Task 4: Contract tests (P0)  [ST-PUB01-006-BE-05]. Completed: TC_PUB01_006 in tests/contract/test_publishing_api.py (4 tests).
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
