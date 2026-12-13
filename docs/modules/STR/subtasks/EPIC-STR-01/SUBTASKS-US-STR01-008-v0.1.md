# Sub-tasks - US-STR01-008 Confidence & ambiguity flags: platform rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-STR01-008 - Confidence & ambiguity flags: platform rules (Backend) |
| Epic | EPIC-STR-01 AI document structuring |
| Built from | Story set v0.1, LLD EPIC-STR-01 v0.1 section 6.8, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 3 (ST-STR01-008-BE-01, ST-STR01-008-BE-02, ST-STR01-008-BE-03) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-STR-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| STR01-008-A01 | AC-STR-33: Given the pre-requisites of section 7 are met and the caller has the right to use Confidence & ambiguity flags (STR-08); when the caller uses it, the ... | TC-STR01-008-J01 | TC-STR01-008-P01 | ST-STR01-008-BE-01 |
| STR01-008-A02 | AC-STR-34: Given the pre-requisites of section 7 are met and the caller has the right to use Confidence & ambiguity flags (STR-08); when the caller uses it, the ... | TC-STR01-008-J02 | TC-STR01-008-P02 | ST-STR01-008-BE-01 |
| STR01-008-A03 | AC-STR-35: Given the pre-requisites of section 7 are met and the caller has the right to use Confidence & ambiguity flags (STR-08); when the caller uses it, ... | TC-STR01-008-J03 | TC-STR01-008-P03 | ST-STR01-008-BE-01 |
| STR01-008-A04 | AC-STR-36: Given the pre-requisites of section 7 are met and the caller has the right to use Confidence & ambiguity flags (STR-08); when the caller uses it, the ... | TC-STR01-008-J04 | TC-STR01-008-P04 | ST-STR01-008-BE-01 |

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-STR01-008-BE-01, ST-STR01-008-BE-02, ST-STR01-008-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-STR01-008-BE-01, ST-STR01-008-BE-02, ST-STR01-008-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-STR01-008-BE-01, ST-STR01-008-BE-02, ST-STR01-008-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-STR01-008-BE-02 | own unit tests of the class | `ConfidenceAmbiguityFlagsPolicy`: the decision of each rule, no I/O |
| 2 | ST-STR01-008-BE-01 | TC-STR01-008-J01, TC-STR01-008-J02, TC-STR01-008-J03, TC-STR01-008-J04 | `ConfidenceAmbiguityFlagsRules`: one method per requirement of the story (see the steps ... |
| 3 | ST-STR01-008-BE-03 | own unit tests of the class | `ConfidenceAmbiguityFlagsStep`: run() (works through platform_client; never touches the ... |

The last card, ST-STR01-008-BE-03, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-STR01-008-BE-02 - ConfidenceAmbiguityFlagsPolicy (policy)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/tenancy/src/policies/confidence-ambiguity-flags.policy.ts |
| Classes and methods | `ConfidenceAmbiguityFlagsPolicy`: the decision of each rule, no I/O |
| What to do | Write the decision of each rule as a pure function with no I/O; test it with a table of cases. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-STR-01/pseudo-code/backend/libs/tenancy/src/policies/confidence-ambiguity-flags.policy.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-STR01-008 and the contracts |

### ST-STR01-008-BE-01 - ConfidenceAmbiguityFlagsRules (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/tenancy/src/services/confidence-ambiguity-flags.rules.ts |
| Classes and methods | `ConfidenceAmbiguityFlagsRules`: one method per requirement of the story (see the steps table) |
| What to do | Write the use cases: checkFR065_1: Apply requirement FR-065.1 inside the operations that call it; checkFR065_2: Apply requirement FR-065.2 inside the operations that call it; checkFR065_3: Apply requirement FR-065.3 inside the operations that call it; checkFR065_4: Apply requirement FR-065.4 inside the operations that call it. Keep each method under 30 lines and the class under 250. |
| Depends on | AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-STR01-008-J01/TC-STR01-008-P01, TC-STR01-008-J02/TC-STR01-008-P02, TC-STR01-008-J03/TC-STR01-008-P03, TC-STR01-008-J04/TC-STR01-008-P04 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-STR-01/pseudo-code/backend/libs/tenancy/src/services/confidence-ambiguity-flags.rules.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-STR01-008-J01/TC-STR01-008-P01, TC-STR01-008-J02/TC-STR01-008-P02, TC-STR01-008-J03/TC-STR01-008-P03, TC-STR01-008-J04/TC-STR01-008-P04 pass; the class is under its size limits; the trace tags name story US-STR01-008 and the contracts |

### ST-STR01-008-BE-03 - ConfidenceAmbiguityFlagsStep (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | {blue}ai/libs/structuring/confidence_ambiguity_flags_step.py{/blue} |
| Classes and methods | {blue}`ConfidenceAmbiguityFlagsStep`: run() (works through platform_client; never touches the database){/blue} |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-STR-01/pseudo-code/ai/libs/structuring/confidence_ambiguity_flags_step.py` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-STR01-008 and the contracts |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-STR-33 | TC-STR01-008-J01, TC-STR01-008-P01 | ST-STR01-008-BE-01 | backend/libs/tenancy/src/services/confidence-ambiguity-flags.rules.ts | LLD EPIC-STR-01 section 6.8 |
| AC-STR-34 | TC-STR01-008-J02, TC-STR01-008-P02 | ST-STR01-008-BE-01 | backend/libs/tenancy/src/services/confidence-ambiguity-flags.rules.ts | LLD EPIC-STR-01 section 6.8 |
| AC-STR-35 | TC-STR01-008-J03, TC-STR01-008-P03 | ST-STR01-008-BE-01 | backend/libs/tenancy/src/services/confidence-ambiguity-flags.rules.ts | LLD EPIC-STR-01 section 6.8 |
| AC-STR-36 | TC-STR01-008-J04, TC-STR01-008-P04 | ST-STR01-008-BE-01 | backend/libs/tenancy/src/services/confidence-ambiguity-flags.rules.ts | LLD EPIC-STR-01 section 6.8 |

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