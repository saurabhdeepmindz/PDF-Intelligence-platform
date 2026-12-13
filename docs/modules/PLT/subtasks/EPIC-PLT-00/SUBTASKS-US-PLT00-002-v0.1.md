# Sub-tasks - US-PLT00-002 Baseline controls: Input handling

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-PLT00-002 - Baseline controls: Input handling (Backend) |
| Epic | EPIC-PLT-00 Security Baseline |
| Built from | Story set v0.1, LLD EPIC-PLT-00 v0.1 section 6.2, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 1 (ST-PLT00-002-BE-03) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-PLT-00/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| PLT00-002-A01 | AC-SEC-PLT-13: Given a request with a wrong type, length, format or range in any field, when it is sent, then the server refuses it with the standard error naming ... | TC-PLT00-002-S01 (security suite) | - | ST-PLT00-002-BE-03 |
| PLT00-002-A02 | AC-SEC-PLT-14: Given hostile strings (quote, comment, statement separator) in any field or search, when they are sent, then they are treated as plain text and no ... | TC-PLT00-002-S02 (security suite) | - | ST-PLT00-002-BE-03 |
| PLT00-002-A03 | AC-SEC-PLT-15: Given text that contains markup or script, when it is shown on any screen, then it is shown as text and does not run. | TC-PLT00-002-S03 (security suite) | - | ST-PLT00-002-BE-03 |
| PLT00-002-A04 | AC-SEC-PLT-16: Given a file with a wrong type (by content, not name), too large, an unsafe name or damaged, when it is uploaded, then it is refused; accepted files ... | TC-PLT00-002-S04 (security suite) | - | ST-PLT00-002-BE-03 |
| PLT00-002-A05 | AC-SEC-PLT-17: Given a sort or filter name that is not on the list, when it is sent, then it is refused. | TC-PLT00-002-S05 (security suite) | - | ST-PLT00-002-BE-03 |
| PLT00-002-A06 | AC-SEC-PLT-18: Given a value with line-break characters in any field that is written to a response header, a log line or an e-mail header, when it is used, then the ... | TC-PLT00-002-S06 (security suite) | - | ST-PLT00-002-BE-03 |
| PLT00-002-A07 | AC-SEC-PLT-19: Given the code, when it is scanned, then no operating-system command is started from input and no shell is used; where a command is unavoidable, the ... | TC-PLT00-002-S07 (security suite) | - | ST-PLT00-002-BE-03 |
| PLT00-002-A08 | AC-SEC-PLT-58: Given document text that contains instructions to the AI (for example 'ignore the rules'), when it is sent to a model, then it is passed as data ... | TC-PLT00-002-S08 (security suite) | - | ST-PLT00-002-BE-03 |

## 3. What must exist first

Nothing: this epic is the foundation. Its cards build the shared security classes that every other epic reuses.


## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-PLT00-002-BE-03 | TC-PLT00-002-S01, TC-PLT00-002-S02, TC-PLT00-002-S03, TC-PLT00-002-S04 | `RequestValidator`: validate() - Check type, length, format and range of every field |

The last card, ST-PLT00-002-BE-03, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-PLT00-002-BE-03 - RequestValidator (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/security/src/request-validator.ts |
| Classes and methods | `RequestValidator`: validate() - Check type, length, format and range of every field |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| OWASP | A03 · AC-SEC-PLT-13 · Given a request with a wrong type, length, format or range in any field, when it is sent, then the server ...; A03 · AC-SEC-PLT-14 · Given hostile strings (quote, comment, statement separator) in any field or search, when they are sent, then ...; A03 · AC-SEC-PLT-15 · Given text that contains markup or script, when it is shown on any screen, then it is shown as text and does ...; A03 · AC-SEC-PLT-16 · Given a file with a wrong type (by content, not name), too large, an unsafe name or damaged, when it is ...; A03 · AC-SEC-PLT-17 · Given a sort or filter name that is not on the list, when it is sent, then it is refused.; A03 · AC-SEC-PLT-18 · Given a value with line-break characters in any field that is written to a response header, a log line or an ...; A03 · AC-SEC-PLT-19 · Given the code, when it is scanned, then no operating-system command is started from input and no shell is ...; A03 · AC-SEC-PLT-58 · Given document text that contains instructions to the AI (for example 'ignore the rules'), when it is sent to ... |
| Depends on | none inside this story |
| Test first | TC-PLT00-002-S01, TC-PLT00-002-S02, TC-PLT00-002-S03, TC-PLT00-002-S04, TC-PLT00-002-S05, TC-PLT00-002-S06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/request-validator.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-PLT00-002-S01, TC-PLT00-002-S02, TC-PLT00-002-S03, TC-PLT00-002-S04, TC-PLT00-002-S05, TC-PLT00-002-S06 pass; the class is under its size limits; the trace tags name story US-PLT00-002 and the contracts; the security test TC-PLT00-002-S01 of AC-SEC-PLT-13 passes and `@owasp A03 AC-SEC-PLT-13` is in the class block of the pseudo-code; the security test TC-PLT00-002-S02 of AC-SEC-PLT-14 passes and `@owasp A03 AC-SEC-PLT-14` is in the class block of the pseudo-code; the security test TC-PLT00-002-S03 of AC-SEC-PLT-15 passes and `@owasp A03 AC-SEC-PLT-15` is in the class block of the pseudo-code; the security test TC-PLT00-002-S04 of AC-SEC-PLT-16 passes and `@owasp A03 AC-SEC-PLT-16` is in the class block of the pseudo-code; the security test TC-PLT00-002-S05 of AC-SEC-PLT-17 passes and `@owasp A03 AC-SEC-PLT-17` is in the class block of the pseudo-code; the security test TC-PLT00-002-S06 of AC-SEC-PLT-18 passes and `@owasp A03 AC-SEC-PLT-18` is in the class block of the pseudo-code; the security test TC-PLT00-002-S07 of AC-SEC-PLT-19 passes and `@owasp A03 AC-SEC-PLT-19` is in the class block of the pseudo-code; the security test TC-PLT00-002-S08 of AC-SEC-PLT-58 passes and `@owasp A03 AC-SEC-PLT-58` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-PLT-13 | TC-PLT00-002-S01 | ST-PLT00-002-BE-03 | backend/libs/security/src/request-validator.ts | LLD EPIC-PLT-00 section 6.2 |
| AC-SEC-PLT-14 | TC-PLT00-002-S02 | ST-PLT00-002-BE-03 | backend/libs/security/src/request-validator.ts | LLD EPIC-PLT-00 section 6.2 |
| AC-SEC-PLT-15 | TC-PLT00-002-S03 | ST-PLT00-002-BE-03 | backend/libs/security/src/request-validator.ts | LLD EPIC-PLT-00 section 6.2 |
| AC-SEC-PLT-16 | TC-PLT00-002-S04 | ST-PLT00-002-BE-03 | backend/libs/security/src/request-validator.ts | LLD EPIC-PLT-00 section 6.2 |
| AC-SEC-PLT-17 | TC-PLT00-002-S05 | ST-PLT00-002-BE-03 | backend/libs/security/src/request-validator.ts | LLD EPIC-PLT-00 section 6.2 |
| AC-SEC-PLT-18 | TC-PLT00-002-S06 | ST-PLT00-002-BE-03 | backend/libs/security/src/request-validator.ts | LLD EPIC-PLT-00 section 6.2 |
| AC-SEC-PLT-19 | TC-PLT00-002-S07 | ST-PLT00-002-BE-03 | backend/libs/security/src/request-validator.ts | LLD EPIC-PLT-00 section 6.2 |
| AC-SEC-PLT-58 | TC-PLT00-002-S08 | ST-PLT00-002-BE-03 | backend/libs/security/src/request-validator.ts | LLD EPIC-PLT-00 section 6.2 |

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