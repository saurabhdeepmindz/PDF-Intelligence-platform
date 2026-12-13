# Sub-tasks - US-NOT01-003 Webhooks: server rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-NOT01-003 - Webhooks: server rules (Backend) |
| Epic | EPIC-NOT-01 Notifications, events, e-mail and webhooks |
| Built from | Story set v0.1, LLD EPIC-NOT-01 v0.1 section 6.3, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 5 (ST-NOT01-003-BE-01, ST-NOT01-003-BE-02, ST-NOT01-003-BE-03, ST-NOT01-003-BE-04, ST-NOT01-003-BE-05) |
| Contracts | owns API-WHK-01, API-WHK-02, API-WHK-03, API-WHK-04, API-WHK-05, API-WHK-07, API-WHK-08, API-WHK-06; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-NOT-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| NOT01-003-A01 | AC-SEC-TADM-26-01: Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same ... | TC-NOT01-003-S01 (security suite) | - | ST-NOT01-003-BE-01 |
| NOT01-003-A02 | AC-SEC-TADM-26-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-NOT01-003-S02 (security suite) | - | ST-NOT01-003-BE-01 |
| NOT01-003-A03 | AC-SEC-TADM-26-03: Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or ... | TC-NOT01-003-S03 (security suite) | - | ST-NOT01-003-BE-02 |
| NOT01-003-A04 | AC-SEC-TADM-26-04: Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is ... | TC-NOT01-003-S04 (security suite) | - | ST-NOT01-003-BE-02 |
| NOT01-003-A05 | AC-SEC-TADM-26-05: Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the ... | TC-NOT01-003-S05 (security suite) | - | ST-NOT01-003-BE-02 |
| NOT01-003-A06 | AC-SEC-TADM-26-06: Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showing ... | TC-NOT01-003-S06 (security suite) | - | ST-NOT01-003-BE-02 |
| NOT01-003-A07 | AC-NOT-05: Given the pre-requisites of section 7 are met and the caller has the right to use Webhooks (NOT-02); when the caller uses it, each webhook call will ... | TC-NOT01-003-J01 | TC-NOT01-003-P01 | ST-NOT01-003-BE-02 |
| NOT01-003-A08 | AC-NOT-06: Given the pre-requisites of section 7 are met and the caller has the right to use Webhooks (NOT-02); when the caller uses it, the platform will retry ... | TC-NOT01-003-J02 | TC-NOT01-003-P02 | ST-NOT01-003-BE-02 |
| NOT01-003-A09 | AC-NOT-07: Given the pre-requisites of section 7 are met and the caller has the right to use Webhooks (NOT-02); when the caller uses it, a webhook address and ... | TC-NOT01-003-J03 | TC-NOT01-003-P03 | ST-NOT01-003-BE-02 |

Contract tests: TC-NOT01-003-C01 (API-WHK-01, pytest), TC-NOT01-003-C02 (API-WHK-02, pytest), TC-NOT01-003-C03 (API-WHK-03, pytest), TC-NOT01-003-C04 (API-WHK-04, pytest), TC-NOT01-003-C05 (API-WHK-05, pytest), TC-NOT01-003-C07 (API-WHK-07, pytest), TC-NOT01-003-C08 (API-WHK-08, pytest), TC-NOT01-003-C06 (API-WHK-06, pytest).

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-NOT01-003-BE-01, ST-NOT01-003-BE-02, ST-NOT01-003-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-NOT01-003-BE-01, ST-NOT01-003-BE-02, ST-NOT01-003-BE-03 |
| IdempotencyInterceptor | ST-PLT00-006-BE-04 | ST-NOT01-003-BE-01, ST-NOT01-003-BE-02, ST-NOT01-003-BE-03 |
| OutboundClient | ST-PLT00-005-BE-06 | ST-NOT01-003-BE-01, ST-NOT01-003-BE-02, ST-NOT01-003-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-NOT01-003-BE-01, ST-NOT01-003-BE-02, ST-NOT01-003-BE-03 |
| TenantScopeFilter | ST-PLT00-001-BE-04 | ST-NOT01-003-BE-01, ST-NOT01-003-BE-02, ST-NOT01-003-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-NOT01-003-BE-04 | own unit tests of the class | `WebhooksDto`: one request and one response shape per contract |
| 2 | ST-NOT01-003-BE-03 | own unit tests of the class | `WebhooksRepository`: find(), list(), save(), remove() (the only code that touches ... |
| 3 | ST-NOT01-003-BE-02 | TC-NOT01-003-S03, TC-NOT01-003-S04, TC-NOT01-003-S05, TC-NOT01-003-S06 | `WebhooksService`: registerWebhook(), listWebhooks(), getWebhook(), updateWebhook(), ... |
| 4 | ST-NOT01-003-BE-01 | TC-NOT01-003-S01, TC-NOT01-003-S02 | `WebhooksController`: registerWebhook(), listWebhooks(), getWebhook(), updateWebhook(), ... |
| 5 | ST-NOT01-003-BE-05 | own unit tests of the class | `WebhooksStep`: run() (works through platform_client; never touches the database){/blue} |

The last card, ST-NOT01-003-BE-05, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-NOT01-003-BE-04 - WebhooksDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/messaging/webhooks.dto.ts |
| Classes and methods | `WebhooksDto`: one request and one response shape per contract |
| What to do | Write one request and one response shape per contract, with the validation rules of the contract (type, length, format, unknown fields refused). |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-NOT-01/pseudo-code/backend/apps/platform-api/src/dtos/messaging/webhooks.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-NOT01-003 and the contracts |

### ST-NOT01-003-BE-03 - WebhooksRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/messaging/src/repositories/webhooks/contract.ts, database.ts, index.ts |
| Classes and methods | `WebhooksRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. This is the only code that touches PostgreSQL; every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-NOT-01/pseudo-code/backend/libs/messaging/src/repositories/webhooks/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-NOT01-003 and the contracts |

### ST-NOT01-003-BE-02 - WebhooksService (service)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/messaging/src/services/webhooks.service.ts |
| Classes and methods | `WebhooksService`: registerWebhook(), listWebhooks(), getWebhook(), updateWebhook(), deleteWebhook(), listWebhookDeliveries(), resendWebhookDelivery(), testWebhook() |
| What to do | Write the use cases: registerWebhook: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry; listWebhooks: Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result; getWebhook: Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result; updateWebhook: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry; deleteWebhook: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry; listWebhookDeliveries: Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result. Keep each method under 30 lines and the class under 250. |
| OWASP | A03 · AC-SEC-TADM-26-03 · Given any field or search box on this screen, when text with quotes, comment marks, statement separators or ... (call the shared class, do not rebuild it); A04 · AC-SEC-TADM-26-05 · Given the same create or change request sent twice (double click or retry), when the second request arrives, ... (call the shared class, do not rebuild it); A09 · AC-SEC-TADM-26-04 · Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this ... (call the shared class, do not rebuild it); A10 · AC-SEC-TADM-26-06 · Given an address, key or setting for an outside system, when the platform calls it, then the call times out, ... (call the shared class, do not rebuild it) |
| Depends on | ST-NOT01-003-BE-03, ST-NOT01-003-BE-04, AccessGuard.canActivate, AuditWriter.write, AuditWriter (Security Baseline epic), IdempotencyInterceptor (Security Baseline epic), OutboundClient (Security Baseline epic), RequestValidator (Security Baseline epic) |
| Test first | TC-NOT01-003-S03, TC-NOT01-003-S04, TC-NOT01-003-S05, TC-NOT01-003-S06, TC-NOT01-003-J01/TC-NOT01-003-P01, TC-NOT01-003-J02/TC-NOT01-003-P02 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-NOT-01/pseudo-code/backend/libs/messaging/src/services/webhooks.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: make the second write fail and show the first is undone; Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-NOT01-003-S03, TC-NOT01-003-S04, TC-NOT01-003-S05, TC-NOT01-003-S06, TC-NOT01-003-J01/TC-NOT01-003-P01, TC-NOT01-003-J02/TC-NOT01-003-P02 pass; the class is under its size limits; the trace tags name story US-NOT01-003 and the contracts; the security test TC-NOT01-003-S03 of AC-SEC-TADM-26-03 passes and `@owasp A03 AC-SEC-TADM-26-03` is in the class block of the pseudo-code; the security test TC-NOT01-003-S05 of AC-SEC-TADM-26-05 passes and `@owasp A04 AC-SEC-TADM-26-05` is in the class block of the pseudo-code; the security test TC-NOT01-003-S04 of AC-SEC-TADM-26-04 passes and `@owasp A09 AC-SEC-TADM-26-04` is in the class block of the pseudo-code; the security test TC-NOT01-003-S06 of AC-SEC-TADM-26-06 passes and `@owasp A10 AC-SEC-TADM-26-06` is in the class block of the pseudo-code |

### ST-NOT01-003-BE-01 - WebhooksController (controller)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/apps/platform-api/src/controllers/messaging/webhooks.controller.ts |
| Classes and methods | `WebhooksController`: registerWebhook(), listWebhooks(), getWebhook(), updateWebhook(), deleteWebhook(), listWebhookDeliveries(), resendWebhookDelivery(), testWebhook() |
| What to do | Add the thin routes of the class: for each route use the guard, the request shape (DTO) and exactly one service call; map service errors to the standard error; no rule or query here. |
| OWASP | A01 · AC-SEC-TADM-26-01 · Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), ... (call the shared class, do not rebuild it); A01 · AC-SEC-TADM-26-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (call the shared class, do not rebuild it) |
| Depends on | ST-NOT01-003-BE-02, AccessGuard.canActivate, RequestValidator.validate, AccessGuard (Security Baseline epic), TenantScopeFilter (Security Baseline epic) |
| Test first | TC-NOT01-003-S01, TC-NOT01-003-S02 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-NOT-01/pseudo-code/backend/apps/platform-api/src/controllers/messaging/webhooks.controller.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: the shared pipe refuses a bad identifier; the route is added to the hostile-input sweep and the company-scope manifest; Rollback test: not applicable (no multi-row write in this card); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-NOT01-003-S01, TC-NOT01-003-S02 pass; the class is under its size limits; the trace tags name story US-NOT01-003 and the contracts; the security test TC-NOT01-003-S01 of AC-SEC-TADM-26-01 passes and `@owasp A01 AC-SEC-TADM-26-01` is in the class block of the pseudo-code; the security test TC-NOT01-003-S02 of AC-SEC-TADM-26-02 passes and `@owasp A01 AC-SEC-TADM-26-02` is in the class block of the pseudo-code |

### ST-NOT01-003-BE-05 - WebhooksStep (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | {blue}ai/libs/queues/webhooks_step.py{/blue} |
| Classes and methods | {blue}`WebhooksStep`: run() (works through platform_client; never touches the database){/blue} |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-NOT-01/pseudo-code/ai/libs/queues/webhooks_step.py` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-NOT01-003 and the contracts |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-TADM-26-01 | TC-NOT01-003-S01 | ST-NOT01-003-BE-01 | backend/apps/platform-api/src/controllers/messaging/webhooks.controller.ts | LLD EPIC-NOT-01 section 6.3 |
| AC-SEC-TADM-26-02 | TC-NOT01-003-S02 | ST-NOT01-003-BE-01 | backend/apps/platform-api/src/controllers/messaging/webhooks.controller.ts | LLD EPIC-NOT-01 section 6.3 |
| AC-SEC-TADM-26-03 | TC-NOT01-003-S03 | ST-NOT01-003-BE-02 | backend/libs/messaging/src/services/webhooks.service.ts | LLD EPIC-NOT-01 section 6.3 |
| AC-SEC-TADM-26-04 | TC-NOT01-003-S04 | ST-NOT01-003-BE-02 | backend/libs/messaging/src/services/webhooks.service.ts | LLD EPIC-NOT-01 section 6.3 |
| AC-SEC-TADM-26-05 | TC-NOT01-003-S05 | ST-NOT01-003-BE-02 | backend/libs/messaging/src/services/webhooks.service.ts | LLD EPIC-NOT-01 section 6.3 |
| AC-SEC-TADM-26-06 | TC-NOT01-003-S06 | ST-NOT01-003-BE-02 | backend/libs/messaging/src/services/webhooks.service.ts | LLD EPIC-NOT-01 section 6.3 |
| AC-NOT-05 | TC-NOT01-003-J01, TC-NOT01-003-P01 | ST-NOT01-003-BE-02 | backend/libs/messaging/src/services/webhooks.service.ts | LLD EPIC-NOT-01 section 6.3 |
| AC-NOT-06 | TC-NOT01-003-J02, TC-NOT01-003-P02 | ST-NOT01-003-BE-02 | backend/libs/messaging/src/services/webhooks.service.ts | LLD EPIC-NOT-01 section 6.3 |
| AC-NOT-07 | TC-NOT01-003-J03, TC-NOT01-003-P03 | ST-NOT01-003-BE-02 | backend/libs/messaging/src/services/webhooks.service.ts | LLD EPIC-NOT-01 section 6.3 |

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