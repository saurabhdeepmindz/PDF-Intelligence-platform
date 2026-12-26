# TASKS - Sprint S179 (Release R70)

Story: US-RDX01-005 Data masking for AI: platform rules (epic RDX; owns none (a rule inside the operations that call a model; uses API-DOC-42)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Masking rule (P0)  [ST-RDX01-005-BE-01, BE-02]. Completed: masking session (placeholders, restore, translation of positions), guard service, optional guard in the question and collection-chat services, the port marks a model as external; unit tests (masking, the guard with an external model that records what it sees, the tenant types, the record).
- [x] Task 2: Regression and close (P0) - see `test-results/summary.md`.
