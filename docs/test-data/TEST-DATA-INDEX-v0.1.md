# Test data index: PDF Intelligence Platform (v0.1)

| Item | Value |
|---|---|
| Client | KCHSL (first tenant) |
| Author | Deepmindz presales |
| Status | Draft for review (S15). No test case exists yet, so every "Used by" cell is empty; the data is checked against the contract draft, not against a running system. |
| Environment guard | `APP_ENV` must be `test` or `staging`; both scripts refuse anything else |
| Data file | `tests/data/datasets.json` (6 sets, 40 items) |
| Build | `python tests/data/seed_test_data.py --data tests/data/datasets.json [--sets T4,T2] [--dry-run]` |
| Reset | `python tests/data/reset_test_data.py --data tests/data/datasets.json` |
| Check | `python tests/data/check_test_data.py --data tests/data/datasets.json --index docs/test-data/TEST-DATA-INDEX-v0.1.md --samples tests/data/samples --phase planning` |
| Sample files | `python tests/data/make_sample_pdfs.py --out tests/data/samples [--large-pages 1000] [--with-eicar]` |
| Skill | `create-test-data` v1.1 |

Environment variables (names only; values are never written in a file): `APP_ENV`, `TEST_API_BASE_URL`, `TEST_PLATFORM_ADMIN_TOKEN`, `TEST_TOKEN_ALPHA_ADMIN`, `TEST_TOKEN_BETA_ADMIN`.

## 1. Data sets

Built in this order: T4, T2, T3, T1, T5, T6.

| ID | Name | Purpose | Owner | Used by (test cases) | Build | Items |
|---|---|---|---|---|---|---|
| T4 | Platform masters | Plans (standard, enterprise, tiny), a stub AI provider. Ready-made pipelines, prompts, price tables and default roles come from the platform's own seed scripts | Deepmindz presales | to be named when the test cases are written | API seed | 4 built, 1 note |
| T2 | Tenants and workspaces | Tenant alpha (shared tier) and tenant beta (dedicated database), so separation between tenants can be tested; a workspace tree each | Deepmindz presales | to be named | API seed | 2 tenants, 3 workspaces |
| T3 | States | Tenants in onboarding, suspended, being deleted and over quota; user states (locked, deactivated, two tenants, no workspace, future role); an expired key | Deepmindz presales | to be named | API seed plus notes | 4 tenants, 6 notes |
| T1 | Accounts by actor | One demo account for each of A2 to A7 and two application keys for A1 | Deepmindz presales | to be named | API seed (keys) plus test identity file (users) | 7 accounts, 2 keys |
| T5 | Sample documents | Synthetic PDFs: text, table, form, scanned, password-protected, corrupt, wrong type; a large file and an anti-virus test string on request | Deepmindz presales | to be named | Generated | 9 listed, 7 committed |
| T6 | Volumes | 200 users and 5,000 documents in tenant alpha | Deepmindz presales | to be named | On request only (`--sets T6`) | 2 notes |

## 2. Accounts (T1)

Passwords exist only in the test data file, start with `TEST-`, and are never used in any other environment. E-mail addresses use the reserved domain `example.test`.

| Key | Actor | Tenant | Roles |
|---|---|---|---|
| acct-a3-platform-admin | A3 platform administrator | none | Platform administrator |
| acct-a4-alpha-admin | A4 tenant administrator | alpha | Tenant administrator |
| acct-a4-beta-admin | A4 tenant administrator | beta | Tenant administrator |
| acct-a2-developer | A2 developer | alpha | Developer |
| acct-a5-reviewer | A5 reviewer | alpha | Reviewer |
| acct-a6-member | A6 end user | alpha | End user |
| acct-a7-auditor | A7 auditor | alpha | Auditor |
| key-alpha-app, key-beta-app | A1 consuming application | alpha, beta | application keys made through the API |

## 3. Sample files (T5)

| File | Pages | Expected |
|---|---|---|
| native-text-3p.pdf | 3 | accepted; text extracted without OCR |
| table-heavy-1p.pdf | 1 | accepted; one ruled 8 by 4 table |
| form-fields-1p.pdf | 1 | accepted; two text fields and one checkbox |
| scanned-image-2p.pdf | 2 | accepted; needs OCR |
| password-protected-1p.pdf | 1 | asks for a password (open password `test-open`, test only) |
| corrupt-truncated.pdf | n/a | rejected or repaired |
| not-a-pdf.pdf | n/a | rejected (not a PDF) |
| large-1000p.pdf | 1,000 | built on demand; depends on the page limit (assumed 1,000, suggested) |
| eicar-test.pdf | n/a | quarantined by the scanner; built only with `--with-eicar` |

The files are synthetic: no KCHSL or personal data. The generator is repeatable; PDF files carry a random id, so the manifest records page count, size and text length, not a hash.

## 4. How it was checked

| Check | Result |
|---|---|
| `check_test_data.py` (planning phase) | PASS: 6 sets, 40 items, 6 tenants, all 188 contract operations known; the only warnings are the empty "Used by" lists |
| `seed_test_data.py --dry-run` | PASS: every operation named in the data exists in the contract (platform-api.v1.json); plan of 15 items (17 calls with 2 follow-up calls) |
| Real run against a throw-away fake API | Seed twice (second run created only the tenant that the fake had deleted), reset removed 10 items; guard refused when `APP_ENV` was not set |
| Skill tests | `create-test-data` test_skill.py: 7 of 7 OK |

Not checked: a run against the real platform (it does not exist yet), the test identity file (not written), and field names in request bodies (the contract operations are drafts; four are detailed).

## 5. Open points

| ID | Point | Needs |
|---|---|---|
| TD-1 | No test case exists, so "Used by" is empty | fill when the test cases are written; the check turns the warning into an error with `--phase ready` |
| TD-2 | Console users are created on first sign-in by the organisation's sign-in service (CQ-01 is open) | a test identity provider and a test identity file that creates T1 and T3 users |
| TD-3 | Tokens of the tenant administrators (`TEST_TOKEN_*`) come from the sign-in step | decide with the identity design |
| TD-4 | Request bodies are guesses from the data dictionary (HLD Appendix A) | re-check when the operations are detailed |
| TD-5 | T6 volume generators are listed, not written | write when a performance test case needs them |
| TD-6 | Large file limit (1,000 pages) and the anti-virus test string depend on assumptions | confirm with the upload limits (baseline gap G-2) |

## Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-11 | First draft from the skill `create-test-data` v1.1 |
