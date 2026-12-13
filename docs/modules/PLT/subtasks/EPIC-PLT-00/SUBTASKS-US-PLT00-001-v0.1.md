# Sub-tasks - US-PLT00-001 Baseline controls: Access control

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-PLT00-001 - Baseline controls: Access control (Backend) |
| Epic | EPIC-PLT-00 Security Baseline |
| Built from | Story set v0.1, LLD EPIC-PLT-00 v0.1 section 6.1, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 2 (ST-PLT00-001-BE-03, ST-PLT00-001-BE-04) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-PLT-00/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| PLT00-001-A01 | AC-SEC-PLT-01: Given a caller without the permission, when they call any protected route, then the server refuses with the standard error and writes a security-log ... | TC-PLT00-001-S01 (security suite) | - | ST-PLT00-001-BE-03 |
| PLT00-001-A02 | AC-SEC-PLT-02: Given a signed-in user, when they change an ID in the request to another user's or another unit's record, then the record is not returned or changed. | TC-PLT00-001-S02 (security suite) | - | ST-PLT00-001-BE-03 |
| PLT00-001-A03 | AC-SEC-PLT-03: Given a button hidden for a role, when the same action is called directly on the API as that role, then it is refused. | TC-PLT00-001-S03 (security suite) | - | ST-PLT00-001-BE-03 |
| PLT00-001-A04 | AC-SEC-PLT-04: Given an item that waits for a named holder, when someone else tries to act on it, then it is refused and logged. | TC-PLT00-001-S04 (security suite) | - | ST-PLT00-001-BE-03 |
| PLT00-001-A05 | AC-SEC-PLT-05: Given a role or permission change, when the user makes their next request, then the new rights apply, and the change is in the audit log with who, ... | TC-PLT00-001-S05 (security suite) | - | ST-PLT00-001-BE-03 |
| PLT00-001-A06 | AC-SEC-PLT-56: Given a cache entry, a search index alias or an AI result cache key, when a caller from another tenant asks for the same content, then it is never ... | TC-PLT00-001-S06 (security suite) | - | ST-PLT00-001-BE-04 |

## 3. What must exist first

Nothing: this epic is the foundation. Its cards build the shared security classes that every other epic reuses.


## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-PLT00-001-BE-03 | TC-PLT00-001-S01, TC-PLT00-001-S02, TC-PLT00-001-S03, TC-PLT00-001-S04 | `AccessGuard`: canActivate() - Refuse the call unless the role holds the right; deny by ... |
| 2 | ST-PLT00-001-BE-04 | TC-PLT00-001-S06 | `TenantScopeFilter`: apply() - Add the caller's tenant to every read and write |

The last card, ST-PLT00-001-BE-04, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-PLT00-001-BE-03 - AccessGuard (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/guards/access.guard.ts |
| Classes and methods | `AccessGuard`: canActivate() - Refuse the call unless the role holds the right; deny by default |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| OWASP | A01 · AC-SEC-PLT-01 · Given a caller without the permission, when they call any protected route, then the server refuses with the ...; A01 · AC-SEC-PLT-02 · Given a signed-in user, when they change an ID in the request to another user's or another unit's record, ...; A01 · AC-SEC-PLT-03 · Given a button hidden for a role, when the same action is called directly on the API as that role, then it is ...; A01 · AC-SEC-PLT-04 · Given an item that waits for a named holder, when someone else tries to act on it, then it is refused and ...; A01 · AC-SEC-PLT-05 · Given a role or permission change, when the user makes their next request, then the new rights apply, and the ... |
| Depends on | none inside this story |
| Test first | TC-PLT00-001-S01, TC-PLT00-001-S02, TC-PLT00-001-S03, TC-PLT00-001-S04, TC-PLT00-001-S05 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/apps/platform-api/src/guards/access.guard.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-PLT00-001-S01, TC-PLT00-001-S02, TC-PLT00-001-S03, TC-PLT00-001-S04, TC-PLT00-001-S05 pass; the class is under its size limits; the trace tags name story US-PLT00-001 and the contracts; the security test TC-PLT00-001-S01 of AC-SEC-PLT-01 passes and `@owasp A01 AC-SEC-PLT-01` is in the class block of the pseudo-code; the security test TC-PLT00-001-S02 of AC-SEC-PLT-02 passes and `@owasp A01 AC-SEC-PLT-02` is in the class block of the pseudo-code; the security test TC-PLT00-001-S03 of AC-SEC-PLT-03 passes and `@owasp A01 AC-SEC-PLT-03` is in the class block of the pseudo-code; the security test TC-PLT00-001-S04 of AC-SEC-PLT-04 passes and `@owasp A01 AC-SEC-PLT-04` is in the class block of the pseudo-code; the security test TC-PLT00-001-S05 of AC-SEC-PLT-05 passes and `@owasp A01 AC-SEC-PLT-05` is in the class block of the pseudo-code |

### ST-PLT00-001-BE-04 - TenantScopeFilter (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/security/src/tenant-scope.filter.ts |
| Classes and methods | `TenantScopeFilter`: apply() - Add the caller's tenant to every read and write |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| OWASP | A01 · AC-SEC-PLT-56 · Given a cache entry, a search index alias or an AI result cache key, when a caller from another tenant asks ... |
| Depends on | none inside this story |
| Test first | TC-PLT00-001-S06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/tenant-scope.filter.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-PLT00-001-S06 pass; the class is under its size limits; the trace tags name story US-PLT00-001 and the contracts; the security test TC-PLT00-001-S06 of AC-SEC-PLT-56 passes and `@owasp A01 AC-SEC-PLT-56` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-PLT-01 | TC-PLT00-001-S01 | ST-PLT00-001-BE-03 | backend/apps/platform-api/src/guards/access.guard.ts | LLD EPIC-PLT-00 section 6.1 |
| AC-SEC-PLT-02 | TC-PLT00-001-S02 | ST-PLT00-001-BE-03 | backend/apps/platform-api/src/guards/access.guard.ts | LLD EPIC-PLT-00 section 6.1 |
| AC-SEC-PLT-03 | TC-PLT00-001-S03 | ST-PLT00-001-BE-03 | backend/apps/platform-api/src/guards/access.guard.ts | LLD EPIC-PLT-00 section 6.1 |
| AC-SEC-PLT-04 | TC-PLT00-001-S04 | ST-PLT00-001-BE-03 | backend/apps/platform-api/src/guards/access.guard.ts | LLD EPIC-PLT-00 section 6.1 |
| AC-SEC-PLT-05 | TC-PLT00-001-S05 | ST-PLT00-001-BE-03 | backend/apps/platform-api/src/guards/access.guard.ts | LLD EPIC-PLT-00 section 6.1 |
| AC-SEC-PLT-56 | TC-PLT00-001-S06 | ST-PLT00-001-BE-04 | backend/libs/security/src/tenant-scope.filter.ts | LLD EPIC-PLT-00 section 6.1 |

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