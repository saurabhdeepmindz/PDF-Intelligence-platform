# TASKS - Sprint S166 (Release R68)

Story: US-PUB01-003 Read a published document: server rules (epic PUB; owns API-REV-14 (new)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Controller, dto and route (P0)  [ST-PUB01-003-BE-01]. Completed: ReadPublishedDocumentController, Dto, GET /published/{document_id}; contract API-REV-14 added to the OpenAPI file and the stories.
- [x] Task 2: Rules (P0)  [ST-PUB01-003-BE-02]. Completed: viewerQuery, ReadPublishedDocumentService (publication, expiry moment, audience, approved version, controls, theme, refusal record); 6 + 8 unit tests.
- [x] Task 3: Contract tests (P0)  [ST-PUB01-003-BE-01]. Completed: TC_PUB01_003 in tests/contract/test_publishing_api.py (5 tests).
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
