# TASKS - Sprint S161 (Release R68)

Story: US-PUB01-002 Audience and access rules: server rules (epic PUB; owns API-REV-11, API-REV-12). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Controller, dto and routes (P0)  [ST-PUB01-002-BE-01, ST-PUB01-002-BE-04]. Completed: AudienceAccessRulesController, AudienceAccessRulesDto, GET and PUT audience routes.
- [x] Task 2: Rules (P0)  [ST-PUB01-002-BE-02]. Completed: audienceRequest, mayRead, AudienceAccessRulesService (read, set, mayOpen), shared publishing-access; 3 + 3 + 8 unit tests.
- [x] Task 3: Store (P0)  [ST-PUB01-002-BE-03]. Completed: audience columns of document_publications (migration), PrismaAudienceRepository, InMemoryAudience; 3 integration tests.
- [x] Task 4: Contract tests (P0)  [ST-PUB01-002-BE-05]. Completed: TC_PUB01_002 in tests/contract/test_publishing_api.py (5 tests).
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
