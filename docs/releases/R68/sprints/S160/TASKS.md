# TASKS - Sprint S160 (Release R68)

Story: US-PUB01-001 Publish and unpublish: server rules (epic PUB; owns API-REV-09, API-REV-10). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Controller, dto and routes (P0)  [ST-PUB01-001-BE-01, ST-PUB01-001-BE-04]. Completed: PublishUnpublishController, PublishUnpublishDto, POST publish and unpublish routes, error NOT_APPROVED (409), right publish:publish for the test tenant.
- [x] Task 2: Rules (P0)  [ST-PUB01-001-BE-02]. Completed: publicationRequest, PublishUnpublishService; 2 + 10 unit tests.
- [x] Task 3: Store (P0)  [ST-PUB01-001-BE-03]. Completed: table document_publications (migration), PrismaPublicationsRepository, InMemoryPublications; 4 integration tests.
- [x] Task 4: Contract tests (P0)  [ST-PUB01-001-BE-05]. Completed: tests/contract/test_publishing_api.py (6 tests).
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
