# Sub-tasks - US-FBK01-012 Highlights & private notes: platform rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-FBK01-012 - Highlights & private notes: platform rules (Backend) |
| Epic | EPIC-FBK-01 Feedback, annotations and collaboration |
| Built from | Story set v0.1, LLD EPIC-FBK-01 v0.1 section 6.12, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 2 (ST-FBK01-012-BE-01, ST-FBK01-012-BE-02) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-FBK-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| FBK01-012-A01 | AC-FBK-39: Given the pre-requisites of section 7 are met and the caller has the right to use Highlights & private notes (FB-11); when the caller uses it, the ... | TC-FBK01-012-J01 | TC-FBK01-012-P01 | ST-FBK01-012-BE-01 |
| FBK01-012-A02 | AC-FBK-40: Given the pre-requisites of section 7 are met and the caller has the right to use Highlights & private notes (FB-11); when the caller uses it, ... | TC-FBK01-012-J02 | TC-FBK01-012-P02 | ST-FBK01-012-BE-01 |
| FBK01-012-A03 | AC-FBK-41: Given the pre-requisites of section 7 are met and the caller has the right to use Highlights & private notes (FB-11); when the caller uses it, they ... | TC-FBK01-012-J03 | TC-FBK01-012-P03 | ST-FBK01-012-BE-01 |
| FBK01-012-A04 | AC-FBK-42: Given the pre-requisites of section 7 are met and the caller has the right to use Highlights & private notes (FB-11); when the caller uses it, they ... | TC-FBK01-012-J04 | TC-FBK01-012-P04 | ST-FBK01-012-BE-01 |
| FBK01-012-A05 | AC-FBK-43: Given the pre-requisites of section 7 are met and the caller has the right to use Highlights & private notes (FB-11); when the caller uses it, the ... | TC-FBK01-012-J05 | TC-FBK01-012-P05 | ST-FBK01-012-BE-01 |

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-FBK01-012-BE-01, ST-FBK01-012-BE-02 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-FBK01-012-BE-01, ST-FBK01-012-BE-02 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-FBK01-012-BE-01, ST-FBK01-012-BE-02 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-FBK01-012-BE-02 | own unit tests of the class | `HighlightsPrivateNotesPolicy`: the decision of each rule, no I/O |
| 2 | ST-FBK01-012-BE-01 | TC-FBK01-012-J01, TC-FBK01-012-J02, TC-FBK01-012-J03, TC-FBK01-012-J04 | `HighlightsPrivateNotesRules`: one method per requirement of the story (see the steps ... |

The last card, ST-FBK01-012-BE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-FBK01-012-BE-02 - HighlightsPrivateNotesPolicy (policy)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/feedback/src/policies/highlights-private-notes.policy.ts |
| Classes and methods | `HighlightsPrivateNotesPolicy`: the decision of each rule, no I/O |
| What to do | Write the decision of each rule as a pure function with no I/O; test it with a table of cases. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/policies/highlights-private-notes.policy.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-012 and the contracts |

### ST-FBK01-012-BE-01 - HighlightsPrivateNotesRules (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/feedback/src/services/highlights-private-notes.rules.ts |
| Classes and methods | `HighlightsPrivateNotesRules`: one method per requirement of the story (see the steps table) |
| What to do | Write the use cases: checkFR116_1: Apply requirement FR-116.1 inside the operations that call it; checkFR116_2: Apply requirement FR-116.2 inside the operations that call it; checkFR116_3: Apply requirement FR-116.3 inside the operations that call it; checkFR116_4: Apply requirement FR-116.4 inside the operations that call it; checkFR116_5: Apply requirement FR-116.5 inside the operations that call it. Keep each method under 30 lines and the class under 250. |
| Depends on | AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-FBK01-012-J01/TC-FBK01-012-P01, TC-FBK01-012-J02/TC-FBK01-012-P02, TC-FBK01-012-J03/TC-FBK01-012-P03, TC-FBK01-012-J04/TC-FBK01-012-P04, TC-FBK01-012-J05/TC-FBK01-012-P05 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/highlights-private-notes.rules.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-FBK01-012-J01/TC-FBK01-012-P01, TC-FBK01-012-J02/TC-FBK01-012-P02, TC-FBK01-012-J03/TC-FBK01-012-P03, TC-FBK01-012-J04/TC-FBK01-012-P04, TC-FBK01-012-J05/TC-FBK01-012-P05 pass; the class is under its size limits; the trace tags name story US-FBK01-012 and the contracts |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-FBK-39 | TC-FBK01-012-J01, TC-FBK01-012-P01 | ST-FBK01-012-BE-01 | backend/libs/feedback/src/services/highlights-private-notes.rules.ts | LLD EPIC-FBK-01 section 6.12 |
| AC-FBK-40 | TC-FBK01-012-J02, TC-FBK01-012-P02 | ST-FBK01-012-BE-01 | backend/libs/feedback/src/services/highlights-private-notes.rules.ts | LLD EPIC-FBK-01 section 6.12 |
| AC-FBK-41 | TC-FBK01-012-J03, TC-FBK01-012-P03 | ST-FBK01-012-BE-01 | backend/libs/feedback/src/services/highlights-private-notes.rules.ts | LLD EPIC-FBK-01 section 6.12 |
| AC-FBK-42 | TC-FBK01-012-J04, TC-FBK01-012-P04 | ST-FBK01-012-BE-01 | backend/libs/feedback/src/services/highlights-private-notes.rules.ts | LLD EPIC-FBK-01 section 6.12 |
| AC-FBK-43 | TC-FBK01-012-J05, TC-FBK01-012-P05 | ST-FBK01-012-BE-01 | backend/libs/feedback/src/services/highlights-private-notes.rules.ts | LLD EPIC-FBK-01 section 6.12 |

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