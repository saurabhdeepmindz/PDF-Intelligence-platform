# Sub-tasks - US-IDN01-012 Encryption: platform rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-IDN01-012 - Encryption: platform rules (Backend) |
| Epic | EPIC-IDN-01 Sign-in, users, roles, keys and security settings |
| Built from | Story set v0.1, LLD EPIC-IDN-01 v0.1 section 6.12, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 2 (ST-IDN01-012-BE-01, ST-IDN01-012-BE-02) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-IDN-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| IDN01-012-A01 | AC-SEC-PADM-09-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the ... | TC-IDN01-012-S01 (security suite) | - | ST-IDN01-012-BE-01 |
| IDN01-012-A02 | AC-SEC-PADM-09-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-IDN01-012-S02 (security suite) | - | ST-IDN01-012-BE-01 |
| IDN01-012-A03 | AC-SEC-PADM-09-03: Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or ... | TC-IDN01-012-S03 (security suite) | - | ST-IDN01-012-BE-01 |
| IDN01-012-A04 | AC-SEC-PADM-09-04: Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is ... | TC-IDN01-012-S04 (security suite) | - | ST-IDN01-012-BE-01 |
| IDN01-012-A05 | AC-SEC-PADM-09-05: Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the ... | TC-IDN01-012-S05 (security suite) | - | ST-IDN01-012-BE-01 |
| IDN01-012-A06 | AC-SEC-PADM-09-07: Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web ... | TC-IDN01-012-S06 (security suite) | - | ST-IDN01-012-BE-01 |
| IDN01-012-A07 | AC-IDN-15: Given the pre-requisites of section 7 are met and the caller has the right to use Encryption (SEC-06); when the caller uses it, the platform will ... | TC-IDN01-012-J01 | TC-IDN01-012-P01 | ST-IDN01-012-BE-01 |
| IDN01-012-A08 | AC-IDN-16: Given the pre-requisites of section 7 are met and the caller has the right to use Encryption (SEC-06); when the caller uses it, the platform will ... | TC-IDN01-012-J02 | TC-IDN01-012-P02 | ST-IDN01-012-BE-01 |
| IDN01-012-A09 | AC-IDN-17: Given the pre-requisites of section 7 are met and the caller has the right to use Encryption (SEC-06); when the caller uses it, keys will never ... | TC-IDN01-012-J03 | TC-IDN01-012-P03 | ST-IDN01-012-BE-01 |

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-IDN01-012-BE-01, ST-IDN01-012-BE-02 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-IDN01-012-BE-01, ST-IDN01-012-BE-02 |
| FileInspector | ST-PLT00-005-BE-05 | ST-IDN01-012-BE-01, ST-IDN01-012-BE-02 |
| IdempotencyInterceptor | ST-PLT00-006-BE-04 | ST-IDN01-012-BE-01, ST-IDN01-012-BE-02 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-IDN01-012-BE-01, ST-IDN01-012-BE-02 |
| TenantScopeFilter | ST-PLT00-001-BE-04 | ST-IDN01-012-BE-01, ST-IDN01-012-BE-02 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-IDN01-012-BE-02 | own unit tests of the class | `EncryptionPolicy`: the decision of each rule, no I/O |
| 2 | ST-IDN01-012-BE-01 | TC-IDN01-012-S01, TC-IDN01-012-S02, TC-IDN01-012-S03, TC-IDN01-012-S04 | `EncryptionRules`: one method per requirement of the story (see the steps table) |

The last card, ST-IDN01-012-BE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-IDN01-012-BE-02 - EncryptionPolicy (policy)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/identity/src/policies/encryption.policy.ts |
| Classes and methods | `EncryptionPolicy`: the decision of each rule, no I/O |
| What to do | Write the decision of each rule as a pure function with no I/O; test it with a table of cases. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/policies/encryption.policy.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-IDN01-012 and the contracts |

### ST-IDN01-012-BE-01 - EncryptionRules (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/identity/src/services/encryption.rules.ts |
| Classes and methods | `EncryptionRules`: one method per requirement of the story (see the steps table) |
| What to do | Write the use cases: checkFR164_1: Apply requirement FR-164.1 inside the operations that call it; checkFR164_2: Apply requirement FR-164.2 inside the operations that call it; checkFR164_3: Apply requirement FR-164.3 inside the operations that call it; checkFR164_4: Apply requirement FR-164.4 inside the operations that call it. Keep each method under 30 lines and the class under 250. |
| OWASP | A01 · AC-SEC-PADM-09-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), ... (call the shared class, do not rebuild it); A01 · AC-SEC-PADM-09-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (call the shared class, do not rebuild it); A03 · AC-SEC-PADM-09-03 · Given any field or search box on this screen, when text with quotes, comment marks, statement separators or ... (call the shared class, do not rebuild it); A04 · AC-SEC-PADM-09-05 · Given the same create or change request sent twice (double click or retry), when the second request arrives, ... (call the shared class, do not rebuild it); A08 · AC-SEC-PADM-09-07 · Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by ... (call the shared class, do not rebuild it); A09 · AC-SEC-PADM-09-04 · Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this ... (call the shared class, do not rebuild it) |
| Depends on | AccessGuard.canActivate, AuditWriter.write, AccessGuard (Security Baseline epic), AuditWriter (Security Baseline epic), FileInspector (Security Baseline epic), IdempotencyInterceptor (Security Baseline epic), RequestValidator (Security Baseline epic), TenantScopeFilter (Security Baseline epic) |
| Test first | TC-IDN01-012-S01, TC-IDN01-012-S02, TC-IDN01-012-S03, TC-IDN01-012-S04, TC-IDN01-012-S05, TC-IDN01-012-S06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/encryption.rules.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-IDN01-012-S01, TC-IDN01-012-S02, TC-IDN01-012-S03, TC-IDN01-012-S04, TC-IDN01-012-S05, TC-IDN01-012-S06 pass; the class is under its size limits; the trace tags name story US-IDN01-012 and the contracts; the security test TC-IDN01-012-S01 of AC-SEC-PADM-09-01 passes and `@owasp A01 AC-SEC-PADM-09-01` is in the class block of the pseudo-code; the security test TC-IDN01-012-S02 of AC-SEC-PADM-09-02 passes and `@owasp A01 AC-SEC-PADM-09-02` is in the class block of the pseudo-code; the security test TC-IDN01-012-S03 of AC-SEC-PADM-09-03 passes and `@owasp A03 AC-SEC-PADM-09-03` is in the class block of the pseudo-code; the security test TC-IDN01-012-S05 of AC-SEC-PADM-09-05 passes and `@owasp A04 AC-SEC-PADM-09-05` is in the class block of the pseudo-code; the security test TC-IDN01-012-S06 of AC-SEC-PADM-09-07 passes and `@owasp A08 AC-SEC-PADM-09-07` is in the class block of the pseudo-code; the security test TC-IDN01-012-S04 of AC-SEC-PADM-09-04 passes and `@owasp A09 AC-SEC-PADM-09-04` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-PADM-09-01 | TC-IDN01-012-S01 | ST-IDN01-012-BE-01 | backend/libs/identity/src/services/encryption.rules.ts | LLD EPIC-IDN-01 section 6.12 |
| AC-SEC-PADM-09-02 | TC-IDN01-012-S02 | ST-IDN01-012-BE-01 | backend/libs/identity/src/services/encryption.rules.ts | LLD EPIC-IDN-01 section 6.12 |
| AC-SEC-PADM-09-03 | TC-IDN01-012-S03 | ST-IDN01-012-BE-01 | backend/libs/identity/src/services/encryption.rules.ts | LLD EPIC-IDN-01 section 6.12 |
| AC-SEC-PADM-09-04 | TC-IDN01-012-S04 | ST-IDN01-012-BE-01 | backend/libs/identity/src/services/encryption.rules.ts | LLD EPIC-IDN-01 section 6.12 |
| AC-SEC-PADM-09-05 | TC-IDN01-012-S05 | ST-IDN01-012-BE-01 | backend/libs/identity/src/services/encryption.rules.ts | LLD EPIC-IDN-01 section 6.12 |
| AC-SEC-PADM-09-07 | TC-IDN01-012-S06 | ST-IDN01-012-BE-01 | backend/libs/identity/src/services/encryption.rules.ts | LLD EPIC-IDN-01 section 6.12 |
| AC-IDN-15 | TC-IDN01-012-J01, TC-IDN01-012-P01 | ST-IDN01-012-BE-01 | backend/libs/identity/src/services/encryption.rules.ts | LLD EPIC-IDN-01 section 6.12 |
| AC-IDN-16 | TC-IDN01-012-J02, TC-IDN01-012-P02 | ST-IDN01-012-BE-01 | backend/libs/identity/src/services/encryption.rules.ts | LLD EPIC-IDN-01 section 6.12 |
| AC-IDN-17 | TC-IDN01-012-J03, TC-IDN01-012-P03 | ST-IDN01-012-BE-01 | backend/libs/identity/src/services/encryption.rules.ts | LLD EPIC-IDN-01 section 6.12 |

## 7. Rules for the developer

1. Start from the copied pseudo-code when it exists; until then start from the LLD file table.
2. Write the test first, from the criterion; watch it fail; then write the code.
3. When the code differs from the LLD, update the LLD in the same piece of work and raise its version.
4. Status values of a class: `pseudo`, `elaborated`, `built`. A class that carries a security control is not `built` until its security test passes.
5. No secrets, keys, passwords or personal data in logs, tests or screenshots; use the synthetic test data of the project.
6. Keep to the class limits (250 lines a class, 30 lines a method) and call shared classes through their library door.

## 8. Open points

| Where | Point | Suggested answer | Decision made |
|---|---|---|---|
| Test-pack card | The LLD reserves no separate test-pack sub-task for this story. Suggested: the last card above closes the tests; add a `-TS` card in LLD v0.2 if the team prefers a separate one. | {blue}Last card closes the tests{/blue} | Open |
| Pseudo-code | Resolved 11 Dec 2026: the pseudo-code is written (LLD Pass 2); cards name their files. | Bodies are TODO steps; `/prd` elaborates them | Closed |

## 9. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the story, the LLD slice and the control table; for review |