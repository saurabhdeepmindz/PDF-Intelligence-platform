# TASKS - Sprint S162 (Release R68)

Story: US-PUB01-008 Scheduled publishing and expiry: server rules (epic PUB; owns API-REV-13). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Controller, dto and route (P0)  [ST-PUB01-008-BE-01, ST-PUB01-008-BE-04]. Completed: ScheduledPublishingExpiryController, Dto, PUT schedule route.
- [x] Task 2: Rules (P0)  [ST-PUB01-008-BE-02]. Completed: zoned-time, scheduleRequest, ScheduledPublishingExpiryService (setSchedule, runDue); 4 + 2 + 11 unit tests.
- [x] Task 3: Store (P0)  [ST-PUB01-008-BE-03]. Completed: schedule columns and expired_at (migration), PrismaScheduleRepository, InMemorySchedule; 4 integration tests.
- [x] Task 4: Contract tests (P0)  [ST-PUB01-008-BE-05]. Completed: TC_PUB01_008 in tests/contract/test_publishing_api.py (5 tests).
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
