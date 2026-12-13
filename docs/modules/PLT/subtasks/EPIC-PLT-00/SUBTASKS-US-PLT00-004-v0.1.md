# Sub-tasks - US-PLT00-004 Baseline controls: Audit and logging

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-PLT00-004 - Baseline controls: Audit and logging (Backend) |
| Epic | EPIC-PLT-00 Security Baseline |
| Built from | Story set v0.1, LLD EPIC-PLT-00 v0.1 section 6.4, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 1 (ST-PLT00-004-BE-03) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-PLT-00/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| PLT00-004-A01 | AC-SEC-PLT-48: Given a sign-in (success or failure), a refusal, an administrator action or a privilege change, when it happens, then an entry with who, what, when ... | TC-PLT00-004-S01 (security suite) | - | ST-PLT00-004-BE-03 |
| PLT00-004-A02 | AC-SEC-PLT-49: Given the logs of a test run, when they are scanned, then no secret or unmasked sensitive value is present. | TC-PLT00-004-S02 (security suite) | - | ST-PLT00-004-BE-03 |
| PLT00-004-A03 | AC-SEC-PLT-50: Given repeated failures, when the stated threshold is passed, then an alert is raised to the named owner. | TC-PLT00-004-S03 (security suite) | - | ST-PLT00-004-BE-03 |
| PLT00-004-A04 | AC-SEC-PLT-51: Given the logs of every service, when the settings are read, then they go to one store, cannot be changed by the services that write them, and are ... | TC-PLT00-004-S04 (security suite) | - | ST-PLT00-004-BE-03 |
| PLT00-004-A05 | AC-SEC-PLT-52: Given a suspected security event, when the team needs to act, then a short written plan names the owner, the steps, the contacts and the evidence to ... | TC-PLT00-004-S05 (security suite) | - | ST-PLT00-004-BE-03 |

## 3. What must exist first

Nothing: this epic is the foundation. Its cards build the shared security classes that every other epic reuses.


## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-PLT00-004-BE-03 | TC-PLT00-004-S01, TC-PLT00-004-S02, TC-PLT00-004-S03, TC-PLT00-004-S04 | `AuditWriter`: write() - Write one audit entry: who, what, when, tenant, result |

The last card, ST-PLT00-004-BE-03, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-PLT00-004-BE-03 - AuditWriter (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/audit-analytics/src/services/audit-writer.service.ts |
| Classes and methods | `AuditWriter`: write() - Write one audit entry: who, what, when, tenant, result |
| What to do | Write the use cases: write: Write one audit entry: who, what, when, tenant, result (criteria AC-SEC-PLT-48, AC-SEC-PLT-49, AC-SEC-PLT-50, AC-SEC-PLT-51 ...). Keep each method under 30 lines and the class under 250. |
| OWASP | A09 · AC-SEC-PLT-48 · Given a sign-in (success or failure), a refusal, an administrator action or a privilege change, when it ...; A09 · AC-SEC-PLT-49 · Given the logs of a test run, when they are scanned, then no secret or unmasked sensitive value is present.; A09 · AC-SEC-PLT-50 · Given repeated failures, when the stated threshold is passed, then an alert is raised to the named owner.; A09 · AC-SEC-PLT-51 · Given the logs of every service, when the settings are read, then they go to one store, cannot be changed by ...; A09 · AC-SEC-PLT-52 · Given a suspected security event, when the team needs to act, then a short written plan names the owner, the ... |
| Depends on | AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-PLT00-004-S01, TC-PLT00-004-S02, TC-PLT00-004-S03, TC-PLT00-004-S04, TC-PLT00-004-S05 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/audit-analytics/src/services/audit-writer.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-PLT00-004-S01, TC-PLT00-004-S02, TC-PLT00-004-S03, TC-PLT00-004-S04, TC-PLT00-004-S05 pass; the class is under its size limits; the trace tags name story US-PLT00-004 and the contracts; the security test TC-PLT00-004-S01 of AC-SEC-PLT-48 passes and `@owasp A09 AC-SEC-PLT-48` is in the class block of the pseudo-code; the security test TC-PLT00-004-S02 of AC-SEC-PLT-49 passes and `@owasp A09 AC-SEC-PLT-49` is in the class block of the pseudo-code; the security test TC-PLT00-004-S03 of AC-SEC-PLT-50 passes and `@owasp A09 AC-SEC-PLT-50` is in the class block of the pseudo-code; the security test TC-PLT00-004-S04 of AC-SEC-PLT-51 passes and `@owasp A09 AC-SEC-PLT-51` is in the class block of the pseudo-code; the security test TC-PLT00-004-S05 of AC-SEC-PLT-52 passes and `@owasp A09 AC-SEC-PLT-52` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-PLT-48 | TC-PLT00-004-S01 | ST-PLT00-004-BE-03 | backend/libs/audit-analytics/src/services/audit-writer.service.ts | LLD EPIC-PLT-00 section 6.4 |
| AC-SEC-PLT-49 | TC-PLT00-004-S02 | ST-PLT00-004-BE-03 | backend/libs/audit-analytics/src/services/audit-writer.service.ts | LLD EPIC-PLT-00 section 6.4 |
| AC-SEC-PLT-50 | TC-PLT00-004-S03 | ST-PLT00-004-BE-03 | backend/libs/audit-analytics/src/services/audit-writer.service.ts | LLD EPIC-PLT-00 section 6.4 |
| AC-SEC-PLT-51 | TC-PLT00-004-S04 | ST-PLT00-004-BE-03 | backend/libs/audit-analytics/src/services/audit-writer.service.ts | LLD EPIC-PLT-00 section 6.4 |
| AC-SEC-PLT-52 | TC-PLT00-004-S05 | ST-PLT00-004-BE-03 | backend/libs/audit-analytics/src/services/audit-writer.service.ts | LLD EPIC-PLT-00 section 6.4 |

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