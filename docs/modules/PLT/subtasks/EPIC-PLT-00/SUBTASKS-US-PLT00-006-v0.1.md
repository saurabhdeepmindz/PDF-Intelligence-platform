# Sub-tasks - US-PLT00-006 Baseline controls: Safe design: limits, repeats and errors

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-PLT00-006 - Baseline controls: Safe design: limits, repeats and errors (Backend) |
| Epic | EPIC-PLT-00 Security Baseline |
| Built from | Story set v0.1, LLD EPIC-PLT-00 v0.1 section 6.6, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-PLT00-006-BE-03, ST-PLT00-006-BE-04, ST-PLT00-006-BE-05, ST-PLT00-006-BE-06) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-PLT-00/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| PLT00-006-A01 | AC-SEC-PLT-20: Given an item in any status, when a change that is not an allowed transition is requested, then it is refused and the status is unchanged. | TC-PLT00-006-S01 (security suite) | - | ST-PLT00-006-BE-03 |
| PLT00-006-A02 | AC-SEC-PLT-21: Given an action sent twice (double click, retry, replay), when the second arrives, then it has no second effect. | TC-PLT00-006-S02 (security suite) | - | ST-PLT00-006-BE-04 |
| PLT00-006-A03 | AC-SEC-PLT-22: Given a request beyond the stated size, page size or rate, when it is sent, then it is refused or limited with the standard error. | TC-PLT00-006-S03 (security suite) | - | ST-PLT00-006-BE-05 |
| PLT00-006-A04 | AC-SEC-PLT-23: Given sign-in, signing, money, reassignment and similar flows, when the design is reviewed, then a short threat note exists with the abuse cases and ... | TC-PLT00-006-S04 (security suite) | - | ST-PLT00-006-BE-05 |
| PLT00-006-A05 | AC-SEC-PLT-24: Given an error inside a security check (permission lookup, token check, outside identity service), when the request is handled, then it is refused ... | TC-PLT00-006-S05 (security suite) | - | ST-PLT00-006-BE-05 |
| PLT00-006-A06 | AC-SEC-PLT-25: Given an action with several writes (import, approval, role change), when a step fails, then every earlier write of that action is undone and the ... | TC-PLT00-006-S06 (security suite) | - | ST-PLT00-006-BE-05 |
| PLT00-006-A07 | AC-SEC-PLT-61: Given an action that also clears a cache, revokes a session or sends mail, when its database step is rolled back, then none of those effects has happened; and when it commits, they follow, through an outbox where delivery must not be lost. A read between the write and the commit cannot refill the cache with the old value. | TC-PLT00-006-S07 (security suite) | - | ST-PLT00-006-BE-06 |

## 3. What must exist first

Nothing: this epic is the foundation. Its cards build the shared security classes that every other epic reuses.


## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-PLT00-006-BE-06 | TC-PLT00-006-S07 | `AfterCommitPublisher`: publish() - Run cache, session and mail effects only after the commit, through the outbox where delivery must not be lost |
| 2 | ST-PLT00-006-BE-03 | TC-PLT00-006-S01 | `StateGuard`: assertTransition() - Refuse a status change that is not an allowed ... |
| 3 | ST-PLT00-006-BE-04 | TC-PLT00-006-S02 | `IdempotencyInterceptor`: intercept() - Return the first result for a repeated request |
| 4 | ST-PLT00-006-BE-05 | TC-PLT00-006-S03, TC-PLT00-006-S04, TC-PLT00-006-S05, TC-PLT00-006-S06 | `RateLimiter`: check() - Refuse calls over the limit with the standard headers |

The last card, ST-PLT00-006-BE-05, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-PLT00-006-BE-03 - StateGuard (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/security/src/state-guard.ts |
| Classes and methods | `StateGuard`: assertTransition() - Refuse a status change that is not an allowed transition |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| OWASP | A04 · AC-SEC-PLT-20 · Given an item in any status, when a change that is not an allowed transition is requested, then it is refused ... |
| Depends on | none inside this story |
| Test first | TC-PLT00-006-S01 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/state-guard.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-PLT00-006-S01 pass; the class is under its size limits; the trace tags name story US-PLT00-006 and the contracts; the security test TC-PLT00-006-S01 of AC-SEC-PLT-20 passes and `@owasp A04 AC-SEC-PLT-20` is in the class block of the pseudo-code |

### ST-PLT00-006-BE-04 - IdempotencyInterceptor (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts |
| Classes and methods | `IdempotencyInterceptor`: intercept() - Return the first result for a repeated request |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| OWASP | A04 · AC-SEC-PLT-21 · Given an action sent twice (double click, retry, replay), when the second arrives, then it has no second ... |
| Depends on | none inside this story |
| Test first | TC-PLT00-006-S02 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-PLT00-006-S02 pass; the class is under its size limits; the trace tags name story US-PLT00-006 and the contracts; the security test TC-PLT00-006-S02 of AC-SEC-PLT-21 passes and `@owasp A04 AC-SEC-PLT-21` is in the class block of the pseudo-code |

### ST-PLT00-006-BE-05 - RateLimiter (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/security/src/rate-limiter.ts |
| Classes and methods | `RateLimiter`: check() - Refuse calls over the limit with the standard headers |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| OWASP | A04 · AC-SEC-PLT-22 · Given a request beyond the stated size, page size or rate, when it is sent, then it is refused or limited ...; A04 · AC-SEC-PLT-23 · Given sign-in, signing, money, reassignment and similar flows, when the design is reviewed, then a short ...; A04 · AC-SEC-PLT-24 · Given an error inside a security check (permission lookup, token check, outside identity service), when the ...; A04 · AC-SEC-PLT-25 · Given an action with several writes (import, approval, role change), when a step fails, then every earlier ... |
| Depends on | none inside this story |
| Test first | TC-PLT00-006-S03, TC-PLT00-006-S04, TC-PLT00-006-S05, TC-PLT00-006-S06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/rate-limiter.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-PLT00-006-S03, TC-PLT00-006-S04, TC-PLT00-006-S05, TC-PLT00-006-S06 pass; the class is under its size limits; the trace tags name story US-PLT00-006 and the contracts; the security test TC-PLT00-006-S03 of AC-SEC-PLT-22 passes and `@owasp A04 AC-SEC-PLT-22` is in the class block of the pseudo-code; the security test TC-PLT00-006-S04 of AC-SEC-PLT-23 passes and `@owasp A04 AC-SEC-PLT-23` is in the class block of the pseudo-code; the security test TC-PLT00-006-S05 of AC-SEC-PLT-24 passes and `@owasp A04 AC-SEC-PLT-24` is in the class block of the pseudo-code; the security test TC-PLT00-006-S06 of AC-SEC-PLT-25 passes and `@owasp A04 AC-SEC-PLT-25` is in the class block of the pseudo-code |

### ST-PLT00-006-BE-06 - AfterCommitPublisher (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/common/src/after-commit-publisher.ts |
| Classes and methods | `AfterCommitPublisher`: publish() - Run cache, session and mail effects only after the commit, through the outbox where delivery must not be lost |
| What to do | Write the use cases: publish: Run cache, session and mail effects only after the commit, through the outbox where delivery must not be lost (criteria AC-SEC-PLT-61). Keep each method under 30 lines and the class under 250. |
| OWASP | A04 · AC-SEC-PLT-61 · Given an action that also clears a cache, revokes a session or sends mail, when its database step is... |
| Depends on | none (leaf component) |
| Test first | TC-PLT00-006-S07 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/common/src/after-commit-publisher.ts` (status pseudo, written in LLD Pass 2, added 12 Dec 2026). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: a forced rollback leaves no cache clear, session revoke or mail; Late call: not applicable (not a call from a user); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen) |
| Done when | TC-PLT00-006-S07 pass; the class is under its size limits; the trace tags name story US-PLT00-006 and the contracts; the security test TC-PLT00-006-S07 of AC-SEC-PLT-61 passes and `@owasp A04 AC-SEC-PLT-61` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-PLT-20 | TC-PLT00-006-S01 | ST-PLT00-006-BE-03 | backend/libs/security/src/state-guard.ts | LLD EPIC-PLT-00 section 6.6 |
| AC-SEC-PLT-21 | TC-PLT00-006-S02 | ST-PLT00-006-BE-04 | backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts | LLD EPIC-PLT-00 section 6.6 |
| AC-SEC-PLT-22 | TC-PLT00-006-S03 | ST-PLT00-006-BE-05 | backend/libs/security/src/rate-limiter.ts | LLD EPIC-PLT-00 section 6.6 |
| AC-SEC-PLT-23 | TC-PLT00-006-S04 | ST-PLT00-006-BE-05 | backend/libs/security/src/rate-limiter.ts | LLD EPIC-PLT-00 section 6.6 |
| AC-SEC-PLT-24 | TC-PLT00-006-S05 | ST-PLT00-006-BE-05 | backend/libs/security/src/rate-limiter.ts | LLD EPIC-PLT-00 section 6.6 |
| AC-SEC-PLT-25 | TC-PLT00-006-S06 | ST-PLT00-006-BE-05 | backend/libs/security/src/rate-limiter.ts | LLD EPIC-PLT-00 section 6.6 |
| AC-SEC-PLT-61 | TC-PLT00-006-S07 | ST-PLT00-006-BE-06 | backend/libs/common/src/after-commit-publisher.ts | LLD EPIC-PLT-00 section 6.6 |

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
| 0.1 | 12 Dec 2026 | Baseline v0.3 delta (no version change): ST-PLT00-006-BE-06 added for AC-SEC-PLT-61 |
