# TASKS - Sprint S177 (Release R70)

Story: US-RDX01-003 Digital signature verification: server rules (epic RDX; owns API-DOC-30 (updated), API-DOC-47, API-DOC-48, API-DOC-49 (new)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Signature check and trusted list (P0)  [ST-RDX01-003-BE-01 to BE-04]. Completed: DER reader, finder of signatures in a PDF, CMS check (digest, signer key, signed time), chain to a trusted authority, verifier with five statuses and their reasons; service and controller; trusted authorities (service, store, table and migration, three routes); unit tests on signed PDFs made by a test builder, database tests; 6 contract tests TC_RDX01_003.
- [x] Task 2: Regression and close (P0) - see `test-results/summary.md`.
