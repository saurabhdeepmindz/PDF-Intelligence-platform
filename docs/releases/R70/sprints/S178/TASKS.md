# TASKS - Sprint S178 (Release R70)

Story: US-RDX01-004 Digital / e-signing: server rules (epic RDX; owns API-DOC-31 (updated), API-DOC-50, API-DOC-51, API-DOC-52 (new)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Signing and identities (P0)  [ST-RDX01-004-BE-01 to BE-04]. Completed: DER writer, CMS signature (sha256, RSA or elliptic curve), incremental update of a PDF with room for the signature, signing provider port and the built-in provider; identities service (key checked, sealed) and store (table and migration, three routes), document signing service and controller; test certificates made in memory; unit tests that read back what is signed, database tests; 5 contract tests TC_RDX01_004; the signature was also accepted by OpenSSL.
- [x] Task 2: Regression and close (P0) - see `test-results/summary.md`.
