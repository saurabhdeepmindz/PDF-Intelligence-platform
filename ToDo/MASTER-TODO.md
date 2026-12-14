# Master to-do - PDF Intelligence Platform

| Item | Owner | Since | Status |
|---|---|---|---|

## Workflow coverage gaps (S25, updated 11 Dec 2026)

One item per open gap in `docs/coverage/INTEGRATION-MATRIX-v0.1.md`. Nothing is fixed until the owner says go ahead.

- [ ] GAP-001 (g) other module's epic: INT-014 EPIC-DEV-01 with SDK epics (later stream): API contract and SDKs; the other epic does not exist yet, so no integration test can be written (owner: Product owner). Suggested: write the integration journey when that epic or stream starts.
- [ ] GAP-002 (g) other module's epic: INT-056 EPIC-PLT-00 with CI/CD step (later): Security tooling (scanners, secret scan); the other epic does not exist yet, so no integration test can be written (owner: Product owner). Suggested: write the integration journey when that epic or stream starts.

## Waiting on the product owner (added 12 Dec 2026)

- [ ] PERF-ACC Accuracy benchmarks are not written: they need an accuracy target and a golden set (FRD Q-010, risk R1).


## Later steps and placeholders (added 12 Dec 2026)

- [ ] UX-TAB Tablet size is not in the UX fidelity comparison (desktop 1440x900 and mobile 390x844 only). Add it only if KCHSL asks.
- [ ] DEC-CONFIRM 24 rows still open in `ToDo/DECISIONS-PENDING.html` (9 pending, 15 suggested). 11 service-level rows (group C) wait for KCHSL; DEC-01, 06, 29, 77, 78, 80 wait for KCHSL; DEC-05 waits for legal (list ready); DEC-11 to 15 are deferred to their streams.
- [ ] CODE-START Release R1 (Sprints S01 and S02, epic PLT) is built and tested locally, 14 Dec 2026: 86 Jest and 9 Python tests pass, 6 pending with owners. Decide: mark S28 and S29 Done; Nest 12 upgrade or accept DEF-PLT-001/002; owner of the incident plan (AC-SEC-PLT-52); review `docs/foundation/THREAT-NOTES-v0.1.md`; R1 go / no-go. Release R2 Sprint S03 (tenant onboarding server rules, US-TEN01-004) is built and tested locally on 14 Dec 2026 (155 Jest tests pass in total); its contract tests need pytest and the routes attached to the application; the product owner should confirm the three extra `tenants` columns and the role and right names. pytest 9.2 is installed (14 Dec 2026); the team installs Python tools with `python -m pip install -r requirements-dev.txt` and runs `python -m pytest`. Release R2 Sprint S04 (14 Dec 2026): the tenant routes run over HTTP in test mode with a sign-in stand-in; 11 contract tests pass, 1 skipped (429); DEF-PLT-005 (Nest HTTP adapters carry high advisories) joins the Nest 12 decision. The source code stays at the project root (the create-project-structure skill now puts new projects' code under `source-code/`). Owner decision 14 Dec 2026: keep Nest 10 and the thin Node adapter here (DEF-PLT-001, 002, 005 deferred); Nest 12 is the default for future projects (create-hld v2.6). Release R3 Sprint S05 (data isolation, US-TEN01-005) is built and tested locally: 206 Jest and 21 pytest pass; P01, P03, P04 wait for document, search and audit routes. Next stories: tenant-level configuration (US-TEN01-006), sign-in (IDN), then the other console and API stories. Railway data services PostgreSQL (pgvector), Redis and RabbitMQ are online since 14 Dec 2026 (OpenSearch and the application services not yet); they cost money on the plan you choose (DEC-86). Release R3 Sprint S06 (US-TEN01-006 tenant-level configuration) built 14 Dec 2026: 253 Jest, 28 pytest passed; decisions recorded in the register (109 rows; 22 pending, 16 suggested) and the HLD section G.6. Release R4 Sprint S07 (US-TEN01-007 workspaces) built 14 Dec 2026: 285 Jest, 34 pytest passed; register 112 rows. Release R4 Sprint S08 (US-TEN01-008 isolation tiers) built 14 Dec 2026: 298 Jest, 39 pytest passed; register 115 rows. Release R5 Sprint S09 (US-TEN01-009 bring-your-own keys) built 14 Dec 2026: 324 Jest, 45 pytest passed; register 119 rows. Release R5 Sprint S10 (US-TEN01-010 data residency) built 14 Dec 2026: 338 Jest, 51 pytest passed; register 122 rows. Release R6 Sprint S11 (US-TEN01-011 security pack of the epic) built 14 Dec 2026: 76 pack tests passed, 2 skipped with owners; 127 pytest in all; register 124 rows. All server-side stories of epic TEN-01 are built; screen stories 001 to 003 remain. Next epic IDN: Release R7 Sprint S12 (US-IDN01-007 application authentication, API-ACC-17) built 14 Dec 2026: 358 Jest, 134 pytest passed; register 128 rows. Release R7 Sprint S13 (US-IDN01-009 role-based access control, API-ACC-01 to 07) built 14 Dec 2026: 390 Jest, 144 pytest passed; register 131 rows; R7 is full. Key endpoints API-ACC-09 to 12 belong to epic DEV-01. Release R8 Sprint S14 (US-IDN01-010 fine-grained permissions, API-ACC-08) built 14 Dec 2026: 396 Jest, 147 pytest passed; register 134 rows. Item-level permissions (AC-IDN-09 to 11) wait for the document module. Release R8 Sprint S15 (US-IDN01-011 map host roles, API-ACC-13 and 14) built 14 Dec 2026: 418 Jest, 153 pytest passed; register 137 rows; R8 is full. Release R9 Sprint S16 (US-IDN01-008 User identity federation: server rules, API-ACC-15, API-ACC-16, API-ACC-18) built 14 Dec 2026: 458 Jest, 159 pytest passed; register 140 rows.

Closed on 12 Dec 2026 (kept for the record):

- [x] Baseline v0.3 delta for the platform module: AC-SEC-PLT-59 to 62 added to the epic, stories, LLD (4 classes, 4 pseudo-code files), sub-tasks (4 cards), test cases (4 security cases) and RTM. Other modules inherit the controls through the platform components.

Closed on 11 Dec 2026 (kept for the record):

- [x] 13 workflow steps with no story: mapped to a story by review (suggested; the owner confirms). Confirmed 13 Dec 2026 (see below).
- [x] 5 epic statuses TBD-Future whose trigger was "epic written" (AIG, TEN, DOC, OCR, PIP) changed to INTERNAL-CONFIRMED in the epics, stories and LLDs. The 7 whose trigger is "epic merged" stay TBD-Future until the code is merged.
- [x] 54 hand-overs without an integration test: 68 integration journeys written in `docs/test-cases/TESTCASES-INTEGRATION-v0.1.md`.
- S47 maintain-decision-register and S42 create-ci-cd and S41 create-project-wiring defined and Done (12 Dec 2026). S48 manage-change-requests defined v1.0 (Done).
- [x] REV-13 The 13 workflow-step-to-story mappings were confirmed by the product owner (13 Dec 2026). Module and integration matrices updated to `confirmed mapping`; archived copies in each `coverage/archive/`. W20 step 7 (audit entry) stays with US-PIP01-008; the AUD test cases cover the entry.
- [x] PERF-THR, PERF-WRK, PERF-DATA accepted by the product owner (13 Dec 2026): thresholds and launch workload stay blue until KCHSL confirms; extra test data is built when coding starts. PERF-ACC stays open as a client query. See the decision register.
- [x] BASE-RTM Decided 13 Dec 2026: the RTM Workflow test and Performance test columns are fed from tagged test files with the first sprint.
- [x] BASE-TOKEN and BASE-IDN done 13 Dec 2026 (ICR-02): identity module reopened for session end on role change (AC-IDN criteria AC-PADM-07-08, AC-TADM-07-05, AC-SEC-IDN-05; sub-tasks ST-IDN01-009-BE-05, ST-IDN01-002-FE-05, ST-IDN01-005-FE-05; test cases J08, E08, J05, E05, S11); token store named in platform LLD; blue marking removed in baseline SC-A07-09. New open decision: HLD data dictionary lacks a sessions and refresh-token table.

- [ ] RAIL-DEMO Railway demo environment (DEC-85, DEC-86, ICR-03): all functionality is tested on Railway, as for FaceDetectionAPI. Files are in `deploy/railway/` and `docs/runbook/DEPLOY-RAILWAY-DEMO-v0.1.md`; none has been run. Open: Railway plan and size (OpenSearch and AI services), mail through an HTTPS key, image versions, HLD hosting section in the next version. DEC-86 closed. The Railway project `pdf-intelligence-demo` was created on 13 Dec 2026 (no services yet; add the data services with the first sprint). HLD v1.6 now carries the Railway demonstration (7.6.3) and the decisions (ICR-04).

- [ ] LIC-REVIEW Legal reviews `docs/foundation/LIBRARY-LICENCE-REVIEW-LIST-v0.1.md` (10 rows, Ghostscript is the main question); then close DEC-05 and put the licence table in the next HLD version (v1.7).

- [ ] GIT-PUSH Local git repository started (13 Dec 2026, 1 commit, remote `origin` = GitHub saurabhdeepmindz/PDF-Intelligence-platform). Nothing is pushed. Before the first push decide: is the GitHub repository private, and may `docs/sample-customer-requirements/KCHSL New Requirement Scope of Work.docx` (customer file) go there? Commit author is a placeholder (`saurabhdeepmindz@users.noreply.github.com`).
