# Sub-tasks - US-PLT00-003 Baseline controls: Session, credentials and secrets

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-PLT00-003 - Baseline controls: Session, credentials and secrets (Backend) |
| Epic | EPIC-PLT-00 Security Baseline |
| Built from | Story set v0.1, LLD EPIC-PLT-00 v0.1 section 6.3, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-PLT00-003-BE-03, ST-PLT00-003-BE-04, ST-PLT00-003-BE-05, ST-PLT00-003-BE-06) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-PLT-00/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| PLT00-003-A01 | AC-SEC-PLT-06: Given any request over plain HTTP, when it reaches the entry point, then it is redirected or refused; secure transport settings are on for the ... | TC-PLT00-003-S01 (security suite) | - | ST-PLT00-003-BE-03 |
| PLT00-003-A02 | AC-SEC-PLT-07: Given stored business data, files and backups, when the storage settings are read, then encryption at rest is on and keys are held in a key service. | TC-PLT00-003-S02 (security suite) | - | ST-PLT00-003-BE-03 |
| PLT00-003-A03 | AC-SEC-PLT-08: Given the database after a password or token is saved, when the stored value is read, then it is a salted hash, never the original. | TC-PLT00-003-S03 (security suite) | - | ST-PLT00-003-BE-03 |
| PLT00-003-A04 | AC-SEC-PLT-09: Given the repository, the build images, the test fixtures and the logs, when they are scanned, then no secret, key, token or password is found. | TC-PLT00-003-S04 (security suite) | - | ST-PLT00-003-BE-03 |
| PLT00-003-A05 | AC-SEC-PLT-10: Given a response or a log line that carries a sensitive field, when it is produced, then the field is masked or left out. | TC-PLT00-003-S05 (security suite) | - | ST-PLT00-003-BE-03 |
| PLT00-003-A06 | AC-SEC-PLT-11: Given a response that carries sensitive data (sign-in, personal data, documents, tokens), when it is returned, then it tells browsers and proxies not ... | TC-PLT00-003-S06 (security suite) | - | ST-PLT00-003-BE-03 |
| PLT00-003-A07 | AC-SEC-PLT-12: Given a token, session value, reset link or one-time value, when it is created, then it comes from the platform's cryptographically secure random ... | TC-PLT00-003-S07 (security suite) | - | ST-PLT00-003-BE-03 |
| PLT00-003-A08 | AC-SEC-PLT-37: Given the stated number of failed sign-ins, when another is tried, then the account is locked for the stated time and there is a way to unlock it. | TC-PLT00-003-S08 (security suite) | - | ST-PLT00-003-BE-04 |
| PLT00-003-A09 | AC-SEC-PLT-38: Given an idle or old session, when a request arrives after the limit, then it is refused; sign-out ends the session on the server; refresh values are ... | TC-PLT00-003-S09 (security suite) | - | ST-PLT00-003-BE-04 |
| PLT00-003-A10 | AC-SEC-PLT-39: Given repeated sign-in or reset requests, when the limit is passed, then they are limited; the answer does not say whether the account exists. | TC-PLT00-003-S10 (security suite) | - | ST-PLT00-003-BE-04 |
| PLT00-003-A11 | AC-SEC-PLT-40: Given a valid single sign-on identity with no application account (or the identity service down), when sign-in is tried, then the refusal or the ... | TC-PLT00-003-S11 (security suite) | - | ST-PLT00-003-BE-04 |
| PLT00-003-A12 | AC-SEC-PLT-41: Given a cookie that holds a session value, when it is set, then it is not readable by page scripts, is sent only over secure transport and is not ... | TC-PLT00-003-S12 (security suite) | - | ST-PLT00-003-BE-04 |
| PLT00-003-A13 | AC-SEC-PLT-42: Given a role the project names as most privileged, when a person with that role signs in, then a second proof is required (or the project records why ... | TC-PLT00-003-S13 (security suite) | - | ST-PLT00-003-BE-04 |
| PLT00-003-A14 | AC-SEC-PLT-57: Given a stored file, output or record of a tenant, when the storage is read directly, then it is encrypted with that tenant's own data key, wrapped ... | TC-PLT00-003-S14 (security suite) | - | ST-PLT00-003-BE-03 |
| PLT00-003-A15 | AC-SEC-PLT-59: Given two requests that arrive at the same moment with the same refresh value, when both are handled, then only one succeeds and one new session is issued; the other is refused and treated as a reuse. | TC-PLT00-003-S15 (security suite) | - | ST-PLT00-003-BE-05 |
| PLT00-003-A16 | AC-SEC-PLT-60: Given a session that ends for any reason (sign-out, idle or absolute time-out, reuse, account lock, role removal, administrator action), when it ends, then it is revoked, removed from the user's list of active sessions and an audit entry is written, all by one shared function. | TC-PLT00-003-S16 (security suite) | - | ST-PLT00-003-BE-06 |

## 3. What must exist first

Nothing: this epic is the foundation. Its cards build the shared security classes that every other epic reuses.


## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-PLT00-003-BE-06 | TC-PLT00-003-S16 | `SessionEndService`: end() - Revoke the session, remove it from the user's active list and write the audit entry; the one path for every ending |
| 2 | ST-PLT00-003-BE-05 | TC-PLT00-003-S15 | `RefreshTokenConsumer`: consume() - Check a refresh value and mark it used in one atomic step; refuse a second use |
| 3 | ST-PLT00-003-BE-04 | TC-PLT00-003-S08, TC-PLT00-003-S09, TC-PLT00-003-S10, TC-PLT00-003-S11 | `SessionVerifier`: verify() - Check the sign-in, the session age and the lock state |
| 4 | ST-PLT00-003-BE-03 | TC-PLT00-003-S01, TC-PLT00-003-S02, TC-PLT00-003-S03, TC-PLT00-003-S04 | `SecretMasker`: mask() - Show a secret only in masked form |

The last card, ST-PLT00-003-BE-03, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-PLT00-003-BE-04 - SessionVerifier (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/identity/src/services/session-verifier.service.ts |
| Classes and methods | `SessionVerifier`: verify() - Check the sign-in, the session age and the lock state |
| What to do | Write the use cases: verify: Check the sign-in, the session age and the lock state (criteria AC-SEC-PLT-37, AC-SEC-PLT-38, AC-SEC-PLT-39, AC-SEC-PLT-40 ...). Keep each method under 30 lines and the class under 250. |
| OWASP | A07 · AC-SEC-PLT-37 · Given the stated number of failed sign-ins, when another is tried, then the account is locked for the stated ...; A07 · AC-SEC-PLT-38 · Given an idle or old session, when a request arrives after the limit, then it is refused; sign-out ends the ...; A07 · AC-SEC-PLT-39 · Given repeated sign-in or reset requests, when the limit is passed, then they are limited; the answer does ...; A07 · AC-SEC-PLT-40 · Given a valid single sign-on identity with no application account (or the identity service down), when ...; A07 · AC-SEC-PLT-41 · Given a cookie that holds a session value, when it is set, then it is not readable by page scripts, is sent ...; A07 · AC-SEC-PLT-42 · Given a role the project names as most privileged, when a person with that role signs in, then a second proof ... |
| Depends on | AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-PLT00-003-S08, TC-PLT00-003-S09, TC-PLT00-003-S10, TC-PLT00-003-S11, TC-PLT00-003-S12, TC-PLT00-003-S13 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/identity/src/services/session-verifier.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: a call that arrives after the user ended the session is refused |
| Done when | TC-PLT00-003-S08, TC-PLT00-003-S09, TC-PLT00-003-S10, TC-PLT00-003-S11, TC-PLT00-003-S12, TC-PLT00-003-S13 pass; the class is under its size limits; the trace tags name story US-PLT00-003 and the contracts; the security test TC-PLT00-003-S08 of AC-SEC-PLT-37 passes and `@owasp A07 AC-SEC-PLT-37` is in the class block of the pseudo-code; the security test TC-PLT00-003-S09 of AC-SEC-PLT-38 passes and `@owasp A07 AC-SEC-PLT-38` is in the class block of the pseudo-code; the security test TC-PLT00-003-S10 of AC-SEC-PLT-39 passes and `@owasp A07 AC-SEC-PLT-39` is in the class block of the pseudo-code; the security test TC-PLT00-003-S11 of AC-SEC-PLT-40 passes and `@owasp A07 AC-SEC-PLT-40` is in the class block of the pseudo-code; the security test TC-PLT00-003-S12 of AC-SEC-PLT-41 passes and `@owasp A07 AC-SEC-PLT-41` is in the class block of the pseudo-code; the security test TC-PLT00-003-S13 of AC-SEC-PLT-42 passes and `@owasp A07 AC-SEC-PLT-42` is in the class block of the pseudo-code |

### ST-PLT00-003-BE-03 - SecretMasker (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/security/src/secret-masker.ts |
| Classes and methods | `SecretMasker`: mask() - Show a secret only in masked form |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| OWASP | A02 · AC-SEC-PLT-06 · Given any request over plain HTTP, when it reaches the entry point, then it is redirected or refused; secure ...; A02 · AC-SEC-PLT-07 · Given stored business data, files and backups, when the storage settings are read, then encryption at rest is ...; A02 · AC-SEC-PLT-08 · Given the database after a password or token is saved, when the stored value is read, then it is a salted ...; A02 · AC-SEC-PLT-09 · Given the repository, the build images, the test fixtures and the logs, when they are scanned, then no ...; A02 · AC-SEC-PLT-10 · Given a response or a log line that carries a sensitive field, when it is produced, then the field is masked ...; A02 · AC-SEC-PLT-11 · Given a response that carries sensitive data (sign-in, personal data, documents, tokens), when it is ...; A02 · AC-SEC-PLT-12 · Given a token, session value, reset link or one-time value, when it is created, then it comes from the ...; A02 · AC-SEC-PLT-57 · Given a stored file, output or record of a tenant, when the storage is read directly, then it is encrypted ... |
| Depends on | none inside this story |
| Test first | TC-PLT00-003-S01, TC-PLT00-003-S02, TC-PLT00-003-S03, TC-PLT00-003-S04, TC-PLT00-003-S05, TC-PLT00-003-S06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/secret-masker.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: a call that arrives after the user ended the session is refused |
| Done when | TC-PLT00-003-S01, TC-PLT00-003-S02, TC-PLT00-003-S03, TC-PLT00-003-S04, TC-PLT00-003-S05, TC-PLT00-003-S06 pass; the class is under its size limits; the trace tags name story US-PLT00-003 and the contracts; the security test TC-PLT00-003-S01 of AC-SEC-PLT-06 passes and `@owasp A02 AC-SEC-PLT-06` is in the class block of the pseudo-code; the security test TC-PLT00-003-S02 of AC-SEC-PLT-07 passes and `@owasp A02 AC-SEC-PLT-07` is in the class block of the pseudo-code; the security test TC-PLT00-003-S03 of AC-SEC-PLT-08 passes and `@owasp A02 AC-SEC-PLT-08` is in the class block of the pseudo-code; the security test TC-PLT00-003-S04 of AC-SEC-PLT-09 passes and `@owasp A02 AC-SEC-PLT-09` is in the class block of the pseudo-code; the security test TC-PLT00-003-S05 of AC-SEC-PLT-10 passes and `@owasp A02 AC-SEC-PLT-10` is in the class block of the pseudo-code; the security test TC-PLT00-003-S06 of AC-SEC-PLT-11 passes and `@owasp A02 AC-SEC-PLT-11` is in the class block of the pseudo-code; the security test TC-PLT00-003-S07 of AC-SEC-PLT-12 passes and `@owasp A02 AC-SEC-PLT-12` is in the class block of the pseudo-code; the security test TC-PLT00-003-S14 of AC-SEC-PLT-57 passes and `@owasp A02 AC-SEC-PLT-57` is in the class block of the pseudo-code |

### ST-PLT00-003-BE-05 - RefreshTokenConsumer (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/identity/src/services/refresh-token-consumer.service.ts |
| Classes and methods | `RefreshTokenConsumer`: consume() - Check a refresh value and mark it used in one atomic step; refuse a second use |
| What to do | Write the use cases: consume: Check a refresh value and mark it used in one atomic step; refuse a second use (criteria AC-SEC-PLT-59). Keep each method under 30 lines and the class under 250. |
| OWASP | A07 · AC-SEC-PLT-59 · Given two requests that arrive at the same moment with the same refresh value, when both are handled... |
| Depends on | SessionEndService.end |
| Test first | TC-PLT00-003-S15 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/identity/src/services/refresh-token-consumer.service.ts` (status pseudo, written in LLD Pass 2, added 12 Dec 2026). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: a forced failure after the value is marked used must not leave a second session; Late call: a refresh that arrives after the session ended is refused; Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen) |
| Done when | TC-PLT00-003-S15 pass; the class is under its size limits; the trace tags name story US-PLT00-003 and the contracts; the security test TC-PLT00-003-S15 of AC-SEC-PLT-59 passes and `@owasp A07 AC-SEC-PLT-59` is in the class block of the pseudo-code |

### ST-PLT00-003-BE-06 - SessionEndService (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/identity/src/services/session-end.service.ts |
| Classes and methods | `SessionEndService`: end() - Revoke the session, remove it from the user's active list and write the audit entry; the one path for every ending |
| What to do | Write the use cases: end: Revoke the session, remove it from the user's active list and write the audit entry; the one path for every ending (criteria AC-SEC-PLT-60). Keep each method under 30 lines and the class under 250. |
| OWASP | A07 · AC-SEC-PLT-60 · Given a session that ends for any reason (sign-out, idle or absolute time-out, reuse, account lock, ... |
| Depends on | AuditWriter.write |
| Test first | TC-PLT00-003-S16 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/identity/src/services/session-end.service.ts` (status pseudo, written in LLD Pass 2, added 12 Dec 2026). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: a failed audit write must not leave a revoked session without its entry in the list cleanup; Late call: a call that arrives after the session ended is refused; Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen) |
| Done when | TC-PLT00-003-S16 pass; the class is under its size limits; the trace tags name story US-PLT00-003 and the contracts; the security test TC-PLT00-003-S16 of AC-SEC-PLT-60 passes and `@owasp A07 AC-SEC-PLT-60` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-PLT-06 | TC-PLT00-003-S01 | ST-PLT00-003-BE-03 | backend/libs/security/src/secret-masker.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-07 | TC-PLT00-003-S02 | ST-PLT00-003-BE-03 | backend/libs/security/src/secret-masker.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-08 | TC-PLT00-003-S03 | ST-PLT00-003-BE-03 | backend/libs/security/src/secret-masker.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-09 | TC-PLT00-003-S04 | ST-PLT00-003-BE-03 | backend/libs/security/src/secret-masker.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-10 | TC-PLT00-003-S05 | ST-PLT00-003-BE-03 | backend/libs/security/src/secret-masker.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-11 | TC-PLT00-003-S06 | ST-PLT00-003-BE-03 | backend/libs/security/src/secret-masker.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-12 | TC-PLT00-003-S07 | ST-PLT00-003-BE-03 | backend/libs/security/src/secret-masker.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-37 | TC-PLT00-003-S08 | ST-PLT00-003-BE-04 | backend/libs/identity/src/services/session-verifier.service.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-38 | TC-PLT00-003-S09 | ST-PLT00-003-BE-04 | backend/libs/identity/src/services/session-verifier.service.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-39 | TC-PLT00-003-S10 | ST-PLT00-003-BE-04 | backend/libs/identity/src/services/session-verifier.service.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-40 | TC-PLT00-003-S11 | ST-PLT00-003-BE-04 | backend/libs/identity/src/services/session-verifier.service.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-41 | TC-PLT00-003-S12 | ST-PLT00-003-BE-04 | backend/libs/identity/src/services/session-verifier.service.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-42 | TC-PLT00-003-S13 | ST-PLT00-003-BE-04 | backend/libs/identity/src/services/session-verifier.service.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-57 | TC-PLT00-003-S14 | ST-PLT00-003-BE-03 | backend/libs/security/src/secret-masker.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-59 | TC-PLT00-003-S15 | ST-PLT00-003-BE-05 | backend/libs/identity/src/services/refresh-token-consumer.service.ts | LLD EPIC-PLT-00 section 6.3 |
| AC-SEC-PLT-60 | TC-PLT00-003-S16 | ST-PLT00-003-BE-06 | backend/libs/identity/src/services/session-end.service.ts | LLD EPIC-PLT-00 section 6.3 |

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
| 0.1 | 12 Dec 2026 | Baseline v0.3 delta (no version change): ST-PLT00-003-BE-05, ST-PLT00-003-BE-06 added for AC-SEC-PLT-59, AC-SEC-PLT-60 |
