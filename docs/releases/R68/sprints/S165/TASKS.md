# TASKS - Sprint S165 (Release R68)

Story: US-PUB01-005 Theme of the viewer: tenant settings (epic PUB; owns API-TEN-10, API-TEN-04 (settings extended); viewer read follows (API-REV-14)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Settings keys (P0)  [ST-PUB01-005-BE-02]. Completed: viewer_text_colour, viewer_background_colour, viewer_font, viewer_logo_url (rules, defaults, store, answer).
- [x] Task 2: Reading rule (P0)  [ST-PUB01-005-BE-01]. Completed: viewer-contrast; the service refuses an unreadable saved pair (also after a reset); 6 + 5 + 4 unit tests.
- [x] Task 3: Contract tests (P0)  [ST-PUB01-005-BE-02]. Completed: TC_PUB01_005 in tests/contract/test_publishing_api.py (2 tests).
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
