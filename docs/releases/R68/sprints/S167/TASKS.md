# TASKS - Sprint S167 (Release R68)

Story: US-PUB01-004 Original file of a published document: server rules (epic PUB; owns API-REV-15 (new)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Route and file answer (P0)  [ST-PUB01-004-BE-01]. Completed: DownloadPublishedFileController, GET /published/{document_id}/file, file answers in the router (type, safe name, nosniff, no-store); contract API-REV-15 added.
- [x] Task 2: Rules (P0)  [ST-PUB01-004-BE-02]. Completed: PublishedGate (shared with the read), DownloadPublishedFileService (block, audit of each download and refusal); 7 + 3 unit tests.
- [x] Task 3: Contract tests (P0)  [ST-PUB01-004-BE-01]. Completed: TC_PUB01_004 in tests/contract/test_publishing_api.py (4 tests).
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
