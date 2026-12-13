# Sub-tasks - US-DOC01-011 Check access, input limits and audit of document repository, versions, retention and recycle bin end to end

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-DOC01-011 - Check access, input limits and audit of document repository, versions, retention and recycle bin end to end (Integration) |
| Epic | EPIC-DOC-01 Document repository, versions, retention and recycle bin |
| Built from | Story set v0.1, LLD EPIC-DOC-01 v0.1 section 6.11, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 1 (ST-DOC01-011-IN-01) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-DOC-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | pytest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| DOC01-011-A01 | AC-SEC-DOC-01: Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | TC-DOC01-011-S01 (security suite) | - | ST-DOC01-011-IN-01 |
| DOC01-011-A02 | AC-SEC-DOC-02: Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server ... | TC-DOC01-011-S02 (security suite) | - | ST-DOC01-011-IN-01 |
| DOC01-011-A03 | AC-SEC-DOC-03: Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused ... | TC-DOC01-011-S03 (security suite) | - | ST-DOC01-011-IN-01 |
| DOC01-011-A04 | AC-SEC-DOC-04: Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-DOC01-011-S04 (security suite) | - | ST-DOC01-011-IN-01 |

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

Waiting on later epics (assumed interface and stand-in are in section 8 of the LLD): TBD-Future: EPIC-ING-01, EPIC-VAL-01 (batch 2).

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-DOC01-011-IN-01 | TC-DOC01-011-S01, TC-DOC01-011-S02, TC-DOC01-011-S03, TC-DOC01-011-S04 | `DocumentsSecurityPack`: runs the security cases against every operation of the epic |

The last card, ST-DOC01-011-IN-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-DOC01-011-IN-01 - DocumentsSecurityPack (pack)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | tests/security/doc/test_security.py |
| Classes and methods | `DocumentsSecurityPack`: runs the security cases against every operation of the epic |
| What to do | Write the security pack: seed the test data, call each operation as each caller type (each role, another tenant, no sign-in), check the answer and the audit entry, reset the data, save the results in the security folder. |
| OWASP | A01 · AC-SEC-DOC-01 · Given a caller without the permission for an operation of this epic, when it calls the operation, then the ... (the shared control is built by ST-DOC01-004-BE-01 of US-DOC01-004; this card shows or applies it for this story); A03 · AC-SEC-DOC-02 · Given any request body or query of this epic, when it contains a field outside the contract (type, length, ... (the shared control is built by ST-DOC01-004-BE-02 of US-DOC01-004; this card shows or applies it for this story); A04 · AC-SEC-DOC-03 · Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit ... (the shared control is built by ST-DOC01-004-BE-02 of US-DOC01-004; this card shows or applies it for this story); A09 · AC-SEC-DOC-04 · Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail ... (the shared control is built by ST-DOC01-004-BE-02 of US-DOC01-004; this card shows or applies it for this story) |
| Depends on | every other story of the epic (it runs last) |
| Test first | TC-DOC01-011-S01, TC-DOC01-011-S02, TC-DOC01-011-S03, TC-DOC01-011-S04 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DOC-01/pseudo-code/tests/security/doc/test_security.py` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-DOC01-011-S01, TC-DOC01-011-S02, TC-DOC01-011-S03, TC-DOC01-011-S04 pass; the class is under its size limits; the trace tags name story US-DOC01-011 and the contracts; the security test TC-DOC01-011-S01 of AC-SEC-DOC-01 passes and `@owasp A01 AC-SEC-DOC-01` is in the class block of the pseudo-code; the security test TC-DOC01-011-S02 of AC-SEC-DOC-02 passes and `@owasp A03 AC-SEC-DOC-02` is in the class block of the pseudo-code; the security test TC-DOC01-011-S03 of AC-SEC-DOC-03 passes and `@owasp A04 AC-SEC-DOC-03` is in the class block of the pseudo-code; the security test TC-DOC01-011-S04 of AC-SEC-DOC-04 passes and `@owasp A09 AC-SEC-DOC-04` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-DOC-01 | TC-DOC01-011-S01 | ST-DOC01-011-IN-01 | tests/security/doc/test_security.py | LLD EPIC-DOC-01 section 6.11 |
| AC-SEC-DOC-02 | TC-DOC01-011-S02 | ST-DOC01-011-IN-01 | tests/security/doc/test_security.py | LLD EPIC-DOC-01 section 6.11 |
| AC-SEC-DOC-03 | TC-DOC01-011-S03 | ST-DOC01-011-IN-01 | tests/security/doc/test_security.py | LLD EPIC-DOC-01 section 6.11 |
| AC-SEC-DOC-04 | TC-DOC01-011-S04 | ST-DOC01-011-IN-01 | tests/security/doc/test_security.py | LLD EPIC-DOC-01 section 6.11 |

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