# LLD - EPIC-FBK-01 Feedback, annotations and collaboration

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-FBK-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-FBK-01 Feedback, annotations and collaboration |
| Module | M014 Annotation, Feedback & Collaboration |
| Stories | 13 (1 Frontend, 11 Backend, 1 Integration) |
| Contracts owned | 7 |
| Screens | TADM-25 |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 51 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

## 2. Approach in plain words

- **Reuse first.** The shared security parts (access guard, validator, audit writer and the rest) are built once in the Security Baseline epic and only reused here.
- **Thin controllers.** A controller has the route, the guard, the request shape and one call to a service. Rules live in services and policies; only the repository touches PostgreSQL.
- **One owner per contract.** The Backend story that owns a contract builds it; Frontend stories use it by ID.
- **Small classes.** A service that would pass 250 lines, or 30 lines in one method, is split here, before it is written.
- **Assume, never block.** Work owned by another epic is reached through a named interface with a stand-in (section 8).
- Class and file names below are suggestions; the sub-task step may rename them in agreement with this document.

## 3. Reuse and change register

| Item | Platform or domain | Action | Note |
|---|---|---|---|
| Back-end library `backend/libs/feedback` | Domain | Exists from the structure scaffold (S14): extend | keep door and module; add services, repositories, errors |
| Front-end feature `frontend/src/features/feedback` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `FileInspector` - Check a file by content, size and type | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/file-inspector.ts` |
| `IdempotencyInterceptor` - Return the first result for a repeated request | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| `TenantScopeFilter` - Add the caller's tenant to every read and write | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/tenant-scope.filter.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/feedback/` | Domain | Exists (empty, scaffold) | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/feedback`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract.

```mermaid
flowchart LR
  FE[Front-end pages and hooks] -->|HTTPS contract| CT[Controllers]
  CT --> SV[Services]
  SV --> RP[Repositories]
  RP --> DB[(PostgreSQL)]
  CT -.-> SEC[Shared security classes]
  SV -.-> SEC
```

Status diagram: this epic has no lifecycle of its own that needs one; statuses of documents and jobs are drawn in the epics that own them.

## 5. Data

The schema is in the HLD data dictionary and the foundation data model; it is not repeated here. What each story reads and writes:

| Story | Reads | Writes | Note |
|---|---|---|---|
| US-FBK01-001 | none directly | none directly | Data comes through the contracts the screen uses |
| US-FBK01-002 | `feedback_items`, `feedback_types`; the documents of the tenant | `feedback_items` | Every row carries the tenant identifier; the place, the version and the author are written once and never changed |
| US-FBK01-003 | `feedback_types` | `feedback_types` | Every row carries the tenant identifier; a type is retired, never deleted |
| US-FBK01-004 | `feedback_items`, `feedback_replies`, `annotations` | `feedback_items`, `feedback_replies`, `annotations` | Every row carries the tenant identifier; changes in one transaction |
| US-FBK01-005 | `feedback_items`, `feedback_replies` | `feedback_replies` | Every row carries the tenant identifier; the author and the time of a reply are written once and never changed |
| US-FBK01-006 | `feedback_items`, `feedback_statuses`, `feedback_status_changes` | `feedback_items` (status), `feedback_statuses`, `feedback_status_changes` | Every row carries the tenant identifier; a change of status is never lost: it is kept in the history |
| US-FBK01-007 | `feedback_items`, `feedback_replies`, `annotations` | `feedback_items`, `feedback_replies`, `annotations` | Every row carries the tenant identifier; changes in one transaction |
| US-FBK01-008 | `feedback_items` | none (an audit entry when refused) | Every query carries the tenant identifier; the cursor holds only a time and an identifier |
| US-FBK01-009 | `feedback_items`, `feedback_replies`, `annotations` | `feedback_items`, `feedback_replies`, `annotations` | Every row carries the tenant identifier; changes in one transaction |
| US-FBK01-010 | `feedback_items`, `feedback_replies`, `annotations` | `feedback_items`, `feedback_replies`, `annotations` | Every row carries the tenant identifier; changes in one transaction |
| US-FBK01-011 | `feedback_items`, `feedback_replies`, `annotations` | `feedback_items`, `feedback_replies`, `annotations` | Every row carries the tenant identifier; changes in one transaction |
| US-FBK01-012 | `feedback_items`, `feedback_replies`, `annotations` | `feedback_items`, `feedback_replies`, `annotations` | Every row carries the tenant identifier; changes in one transaction |
| US-FBK01-013 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-FBK01-001 - Feedback Console screen (Frontend)

Contracts: owns none; uses API-FBK-01, API-FBK-02, API-FBK-06, API-FBK-07, API-FBK-03, API-FBK-04, API-FBK-05. Screens: TADM-25.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | `FeedbackConsolePage`: render(), handleByDocumentAndSection(), handleFilters(), handleStatus(), handlePastDue(), handleOwnTenantOnly(), renderRefusal(), maskSecret(), showLockedState() | US-FBK01-001 | API-FBK-01, API-FBK-02, API-FBK-06, API-FBK-07, API-FBK-03, API-FBK-04, API-FBK-05 | ST-FBK01-001-FE-01 |
| frontend/src/features/feedback/hooks/useFeedbackConsole.ts | `useFeedbackConsole`: load(), submit(), reset() | US-FBK01-001 | API-FBK-01, API-FBK-02, API-FBK-06, API-FBK-07, API-FBK-03, API-FBK-04, API-FBK-05 | ST-FBK01-001-FE-02 |
| frontend/src/features/feedback/services/feedbackconsole.service.ts | `FeedbackConsoleService`: one method per contract used (createFeedback, listFeedback, createFeedbackExport, createFeedbackWindow, getFeedback, createFeedbackReply, setFeedbackStatus) | US-FBK01-001 | API-FBK-01, API-FBK-02, API-FBK-06, API-FBK-07, API-FBK-03, API-FBK-04, API-FBK-05 | ST-FBK01-001-FE-03 |
| frontend/src/features/feedback/schemas/feedbackconsole.schema.ts | `FeedbackConsoleSchema`: comfort checks of the fields (the server decides) | US-FBK01-001 | - | ST-FBK01-001-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| FeedbackConsolePage.render | Draw the states of the HF page (HF-TADM-25-feedback-console.html states: By section, Items of a section, Reply to feedback, Assign an owner, Feedback window closed, No feedback yet); show only what the role may see | useFeedbackConsole.load |
| FeedbackConsolePage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useFeedbackConsole.submit | Check comfort rules, send once, disable the button until the answer, show the result | FeedbackConsoleService |

```mermaid
sequenceDiagram
  actor U as Tenant administrator
  participant P as FeedbackConsolePage
  participant H as useFeedbackConsole
  participant A as FeedbackConsoleService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.2 US-FBK01-002 - Anchored feedback: server rules (Backend)

Contracts: owns API-FBK-01; uses none. Screens: none. Built at S183: a person leaves feedback on a whole document, a section, a subsection or a selected text; the exact selected text, its block, its place in the text and its page are kept, with the version the document had, the author and the time. Feedback is accepted only on a document of the caller's own tenant that can be used (an end user: only a published one), empty feedback and feedback over 4000 characters are refused. The type is one in use (the default is General Comment).

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/feedback/anchored-feedback.controller.ts | `AnchoredFeedbackController`: createFeedback() | US-FBK01-002 | API-FBK-01 | ST-FBK01-002-BE-01 |
| backend/libs/feedback/src/services/anchored-feedback.service.ts | `AnchoredFeedbackService`: createFeedback() (role, document and place, type, store, audit of numbers) | US-FBK01-002 | API-FBK-01 | ST-FBK01-002-BE-02 |
| backend/libs/documents/src/services/feedback-document-source.ts | `feedbackDocumentSource()`: gives feedback the documents of the tenant with their sections, text blocks and publication | US-FBK01-002 | API-FBK-01 | ST-FBK01-002-BE-06 |
| backend/libs/feedback/src/feedback-model.ts | `feedbackRequest()`, `placeOf()`: the decision of each rule, no I/O | US-FBK01-002 | API-FBK-01 | ST-FBK01-002-BE-05 |
| backend/libs/feedback/src/repositories/feedback-items/contract.ts, database.ts, index.ts | `FeedbackItemsRepository`: insert(), find() (the only code that touches PostgreSQL, rule B5) | US-FBK01-002 | - | ST-FBK01-002-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/anchored-feedback.dto.ts | `AnchoredFeedbackDto`: toItem() | US-FBK01-002 | API-FBK-01 | ST-FBK01-002-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AnchoredFeedbackService.createFeedback | Guard checks role and tenant; validate the request; read the document of the tenant (an end user: published only); check the place against its text; check the type is in use; keep the feedback with the version, author and time; write the audit entry (numbers only) | AccessGuard.canActivate, FeedbackDocuments.read, FeedbackTypesService.resolve, FeedbackItemsRepository.insert, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as AnchoredFeedbackController
  participant G as AccessGuard
  participant S as AnchoredFeedbackService
  participant R as AnchoredFeedbackRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/feedback
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: createFeedback
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.3 US-FBK01-003 - Feedback types: platform rules (Backend)

Contracts: owns API-FBK-08, API-FBK-09, API-FBK-10; uses none. Screens: none. Built at S182: a tenant starts with four types (Suggestion, Question, Concern, General Comment), adds its own with names in other languages, and retires a type instead of deleting it so that old feedback keeps its type. New feedback can use only a type in use; the list shows every type, retired ones marked, with the name in the language asked for. Roles: the tenant administrator sets types up; every feedback user reads them.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/feedback/feedback-types.controller.ts | `FeedbackTypesController`: createFeedbackType(), listFeedbackTypes(), updateFeedbackType() | US-FBK01-003 | API-FBK-08, API-FBK-09, API-FBK-10 | ST-FBK01-003-BE-01 |
| backend/libs/feedback/src/services/feedback-types.service.ts | `FeedbackTypesService`: create(), list(), update(), resolve(), defaultKey() (role, the four starting types, names in languages, retire, audit) | US-FBK01-003 | API-FBK-08, API-FBK-09, API-FBK-10 | ST-FBK01-003-BE-01 |
| backend/libs/feedback/src/types-model.ts | `typeRequest()`, `typeChange()`, `DEFAULT_TYPES`: the decision of each rule, no I/O | US-FBK01-003 | API-FBK-08, API-FBK-10 | ST-FBK01-003-BE-02 |
| backend/libs/feedback/src/repositories/feedback-types/contract.ts, database.ts, index.ts | `FeedbackTypesRepository`: list(), find(), findByKey(), seed(), insert(), update() (the only code that touches PostgreSQL, rule B5) | US-FBK01-003 | - | ST-FBK01-003-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/feedback-types.dto.ts | `FeedbackTypesDto`: toType() | US-FBK01-003 | API-FBK-08, API-FBK-09, API-FBK-10 | ST-FBK01-003-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| FeedbackTypesService.create | Guard checks role and tenant; validate the type; give the tenant its four starting types if it has none; refuse a used key or more than 50; save; write the audit entry | AccessGuard.canActivate, FeedbackTypesRepository.insert, AuditWriter.write |
| FeedbackTypesService.update | Guard checks role and tenant; find the type of the tenant; validate the change; refuse retiring the last type in use; save; write the audit entry | AccessGuard.canActivate, FeedbackTypesRepository.update, AuditWriter.write |
| FeedbackTypesService.list | Guard checks role and tenant; give the starting types if none; show each type with its name in the language asked for | AccessGuard.canActivate, FeedbackTypesRepository.list |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as FeedbackTypesRules
  participant P as FeedbackTypesPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.4 US-FBK01-004 - Context linkage: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/feedback/src/services/context-linkage.rules.ts | `ContextLinkageRules`: one method per requirement of the story (see the steps table) | US-FBK01-004 | - | ST-FBK01-004-BE-01 |
| backend/libs/feedback/src/policies/context-linkage.policy.ts | `ContextLinkagePolicy`: the decision of each rule, no I/O | US-FBK01-004 | - | ST-FBK01-004-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ContextLinkageRules.checkFR108_1 | Apply requirement FR-108.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ContextLinkageRules.checkFR108_2 | Apply requirement FR-108.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ContextLinkageRules.checkFR108_3 | Apply requirement FR-108.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ContextLinkageRules.checkFR108_4 | Apply requirement FR-108.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as ContextLinkageRules
  participant P as ContextLinkagePolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.5 US-FBK01-005 - Threaded replies: server rules (Backend)

Contracts: owns API-FBK-04, API-FBK-11; uses API-FBK-03. Screens: none. Built at S185: an administrator (or the person who left the feedback) replies to a piece of feedback; replies keep their order and show the document, version and place of the feedback; the author of the feedback is told when someone else replies (recorded in the audit trail until the notification module exists); the author of a reply can change it for 15 minutes and the reply then shows it was edited. One piece of feedback is read with its replies (API-FBK-03).

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/feedback/threaded-replies.controller.ts | `ThreadedRepliesController`: createFeedbackReply(), editFeedbackReply() | US-FBK01-005 | API-FBK-04, API-FBK-11 | ST-FBK01-005-BE-01 |
| backend/libs/feedback/src/services/threaded-replies.service.ts | `ThreadedRepliesService`: createFeedbackReply(), editFeedbackReply() (role, thread, text, store, notice to the author, audit) | US-FBK01-005 | API-FBK-04, API-FBK-11 | ST-FBK01-005-BE-02 |
| backend/libs/feedback/src/repositories/feedback-replies/contract.ts, database.ts, index.ts | `FeedbackRepliesRepository`: insert(), find(), list(), edit() (the only code that touches PostgreSQL, rule B5) | US-FBK01-005 | - | ST-FBK01-005-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/threaded-replies.dto.ts | `ThreadedRepliesDto`: reply(), toReply() | US-FBK01-005 | API-FBK-04, API-FBK-11 | ST-FBK01-005-BE-04 |
| backend/libs/feedback/src/reply-model.ts | `replyRequest()`, `mayReply()`, `mayEdit()`: the decision of each rule, no I/O | US-FBK01-005 | API-FBK-04, API-FBK-11 | ST-FBK01-005-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ThreadedRepliesService.createFeedbackReply | Guard checks role and tenant; read the feedback of the tenant that the caller may reply to; validate the text; keep the reply; tell the author of the feedback when someone else replies; write the audit entry (numbers only) | AccessGuard.canActivate, FeedbackItemsRepository.find, FeedbackRepliesRepository.insert, AuditWriter.write |
| ThreadedRepliesService.editFeedbackReply | Guard checks role and tenant; read the feedback and the reply; validate the text; check the caller is the author and the window is open; change the reply and mark it as edited; write the audit entry | AccessGuard.canActivate, FeedbackRepliesRepository.find, FeedbackRepliesRepository.edit, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ThreadedRepliesController
  participant G as AccessGuard
  participant S as ThreadedRepliesService
  participant R as ThreadedRepliesRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/feedback/{feedback_id}/replies
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: createFeedbackReply
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.6 US-FBK01-006 - Status workflow: server rules (Backend)

Contracts: owns API-FBK-05, API-FBK-12, API-FBK-13; uses API-FBK-03. Screens: none. Built at S186: every tenant starts with Pending, Reviewed and Resolved and may set its own ordered list (the first is the status of new feedback); an administrator or reviewer moves a piece of feedback to a status of the list with an optional note; each change is kept with who, when and why and is read with the feedback; the author of the feedback is told.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/feedback/status-workflow.controller.ts | `StatusWorkflowController`: listFeedbackStatuses(), replaceFeedbackStatuses(), setFeedbackStatus() | US-FBK01-006 | API-FBK-05, API-FBK-12, API-FBK-13 | ST-FBK01-006-BE-01 |
| backend/libs/feedback/src/services/status-workflow.service.ts | `StatusWorkflowService`: listStatuses(), replaceStatuses(), setFeedbackStatus(), initialKey() (role, list, change, history, notice, audit) | US-FBK01-006 | API-FBK-05, API-FBK-12, API-FBK-13 | ST-FBK01-006-BE-02 |
| backend/libs/feedback/src/repositories/feedback-statuses/contract.ts, database.ts, index.ts | `FeedbackStatusesRepository`: list(), replaceAll(), addHistory(), history() (the only code that touches PostgreSQL, rule B5) | US-FBK01-006 | - | ST-FBK01-006-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/status-workflow.dto.ts | `StatusWorkflowDto`: toStatuses(), change(), toResult() | US-FBK01-006 | API-FBK-05, API-FBK-12, API-FBK-13 | ST-FBK01-006-BE-04 |
| backend/libs/feedback/src/status-model.ts | `statusSetRequest()`, `statusChange()`, `DEFAULT_STATUSES`: the decision of each rule, no I/O | US-FBK01-006 | API-FBK-05, API-FBK-12, API-FBK-13 | ST-FBK01-006-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| StatusWorkflowService.setFeedbackStatus | Guard checks role and tenant; read the feedback of the tenant; validate the change; check the status is in the list and is new; change the status; keep who, when and the note; tell the author; write the audit entry (numbers only) | AccessGuard.canActivate, FeedbackItemsRepository.setStatus, FeedbackStatusesRepository.addHistory, AuditWriter.write |
| StatusWorkflowService.replaceStatuses | Guard checks role and tenant; validate the list; refuse removing a status that feedback holds; replace the list in one step; write the audit entry | AccessGuard.canActivate, FeedbackItemsRepository.statusesInUse, FeedbackStatusesRepository.replaceAll, AuditWriter.write |
| StatusWorkflowService.listStatuses | Guard checks role and tenant; read the list (the three starting statuses when the tenant has set none) | AccessGuard.canActivate, FeedbackStatusesRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as StatusWorkflowController
  participant G as AccessGuard
  participant S as StatusWorkflowService
  participant R as StatusWorkflowRepository
  participant A as AuditWriter
  C->>K: PUT /api/v1/feedback/{feedback_id}/status
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: setFeedbackStatus
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.7 US-FBK01-007 - Visibility rules: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/feedback/src/services/visibility-rules.rules.ts | `VisibilityRulesRules`: one method per requirement of the story (see the steps table) | US-FBK01-007 | - | ST-FBK01-007-BE-01 |
| backend/libs/feedback/src/policies/visibility-rules.policy.ts | `VisibilityRulesPolicy`: the decision of each rule, no I/O | US-FBK01-007 | - | ST-FBK01-007-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| VisibilityRulesRules.checkFR111_1 | Apply requirement FR-111.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| VisibilityRulesRules.checkFR111_2 | Apply requirement FR-111.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| VisibilityRulesRules.checkFR111_3 | Apply requirement FR-111.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| VisibilityRulesRules.checkFR111_4 | Apply requirement FR-111.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| VisibilityRulesRules.checkFR111_5 | Apply requirement FR-111.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as VisibilityRulesRules
  participant P as VisibilityRulesPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.8 US-FBK01-008 - Admin feedback console: server rules (Backend)

Contracts: owns API-FBK-02, API-FBK-03; uses API-FBK-01. Screens: none. Built at S184: the feedback of the tenant is listed newest first in pages, grouped by document and section with a count for each section, narrowed by document, section, status, type, user and date; one piece of feedback is read with its replies. A reader who does not manage feedback sees only what they wrote.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/feedback/admin-feedback-console.controller.ts | `AdminFeedbackConsoleController`: listFeedback(), getFeedback() | US-FBK01-008 | API-FBK-02, API-FBK-03 | ST-FBK01-008-BE-01 |
| backend/libs/feedback/src/services/admin-feedback-console.service.ts | `AdminFeedbackConsoleService`: listFeedback(), getFeedback() (role, filters, pages, counts, audit of refusals) | US-FBK01-008 | API-FBK-02, API-FBK-03 | ST-FBK01-008-BE-02 |
| backend/libs/feedback/src/repositories/feedback-items/contract.ts, database.ts, index.ts | `FeedbackItemsRepository`: list(), countBySection() added (the only code that touches PostgreSQL, rule B5) | US-FBK01-008 | - | ST-FBK01-008-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/admin-feedback-console.dto.ts | `AdminFeedbackConsoleDto`: toPage(), toOne() | US-FBK01-008 | API-FBK-02, API-FBK-03 | ST-FBK01-008-BE-04 |
| backend/libs/feedback/src/list-model.ts | `listQuery()`, `readCursor()`, `writeCursor()`, `mayRead()`: the decision of each rule, no I/O | US-FBK01-008 | API-FBK-02, API-FBK-03 | ST-FBK01-008-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AdminFeedbackConsoleService.listFeedback | Guard checks role and tenant; validate the filters and cursor; narrow a reader who does not manage feedback to their own; read one page and the counts of each section; write the audit entry when refused | AccessGuard.canActivate, FeedbackItemsRepository.list, FeedbackItemsRepository.countBySection, AuditWriter.write |
| AdminFeedbackConsoleService.getFeedback | Guard checks role and tenant; read the feedback of the tenant; check the reader may see it; write the audit entry when refused | AccessGuard.canActivate, FeedbackItemsRepository.find, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as AdminFeedbackConsoleController
  participant G as AccessGuard
  participant S as AdminFeedbackConsoleService
  participant R as AdminFeedbackConsoleRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/feedback
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listFeedback
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.9 US-FBK01-009 - Feedback windows: server rules (Backend)

Contracts: owns API-FBK-07; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/feedback/feedback-windows.controller.ts | `FeedbackWindowsController`: createFeedbackWindow() | US-FBK01-009 | API-FBK-07 | ST-FBK01-009-BE-01 |
| backend/libs/feedback/src/services/feedback-windows.service.ts | `FeedbackWindowsService`: createFeedbackWindow() | US-FBK01-009 | API-FBK-07 | ST-FBK01-009-BE-02 |
| backend/libs/feedback/src/repositories/feedback-windows/contract.ts, database.ts, index.ts | `FeedbackWindowsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-FBK01-009 | - | ST-FBK01-009-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/feedback-windows.dto.ts | `FeedbackWindowsDto`: one request and one response shape per contract | US-FBK01-009 | API-FBK-07 | ST-FBK01-009-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| FeedbackWindowsService.createFeedbackWindow | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, FeedbackWindowsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as FeedbackWindowsController
  participant G as AccessGuard
  participant S as FeedbackWindowsService
  participant R as FeedbackWindowsRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/feedback/windows
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: createFeedbackWindow
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.10 US-FBK01-010 - Export & reports: server rules (Backend)

Contracts: owns API-FBK-06; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/feedback/export-reports.controller.ts | `ExportReportsController`: createFeedbackExport() | US-FBK01-010 | API-FBK-06 | ST-FBK01-010-BE-01 |
| backend/libs/feedback/src/services/export-reports.service.ts | `ExportReportsService`: createFeedbackExport() | US-FBK01-010 | API-FBK-06 | ST-FBK01-010-BE-02 |
| backend/libs/feedback/src/repositories/export-reports/contract.ts, database.ts, index.ts | `ExportReportsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-FBK01-010 | - | ST-FBK01-010-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/export-reports.dto.ts | `ExportReportsDto`: one request and one response shape per contract | US-FBK01-010 | API-FBK-06 | ST-FBK01-010-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ExportReportsService.createFeedbackExport | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ExportReportsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ExportReportsController
  participant G as AccessGuard
  participant S as ExportReportsService
  participant R as ExportReportsRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/feedback/exports
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: createFeedbackExport
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.11 US-FBK01-011 - Assignments & SLAs: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/feedback/src/services/assignments-slas.rules.ts | `AssignmentsSLAsRules`: one method per requirement of the story (see the steps table) | US-FBK01-011 | - | ST-FBK01-011-BE-01 |
| backend/libs/feedback/src/policies/assignments-slas.policy.ts | `AssignmentsSLAsPolicy`: the decision of each rule, no I/O | US-FBK01-011 | - | ST-FBK01-011-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AssignmentsSLAsRules.checkFR115_1 | Apply requirement FR-115.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AssignmentsSLAsRules.checkFR115_2 | Apply requirement FR-115.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AssignmentsSLAsRules.checkFR115_3 | Apply requirement FR-115.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AssignmentsSLAsRules.checkFR115_4 | Apply requirement FR-115.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as AssignmentsSLAsRules
  participant P as AssignmentsSLAsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.12 US-FBK01-012 - Highlights & private notes: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/feedback/src/services/highlights-private-notes.rules.ts | `HighlightsPrivateNotesRules`: one method per requirement of the story (see the steps table) | US-FBK01-012 | - | ST-FBK01-012-BE-01 |
| backend/libs/feedback/src/policies/highlights-private-notes.policy.ts | `HighlightsPrivateNotesPolicy`: the decision of each rule, no I/O | US-FBK01-012 | - | ST-FBK01-012-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HighlightsPrivateNotesRules.checkFR116_1 | Apply requirement FR-116.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HighlightsPrivateNotesRules.checkFR116_2 | Apply requirement FR-116.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HighlightsPrivateNotesRules.checkFR116_3 | Apply requirement FR-116.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HighlightsPrivateNotesRules.checkFR116_4 | Apply requirement FR-116.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HighlightsPrivateNotesRules.checkFR116_5 | Apply requirement FR-116.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as HighlightsPrivateNotesRules
  participant P as HighlightsPrivateNotesPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.13 US-FBK01-013 - Check access, input limits and audit of feedback, annotations and collaboration end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/fbk/test_security.py | `FeedbackSecurityPack`: runs the security cases against every operation of the epic | US-FBK01-013 | all of the epic | ST-FBK01-013-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| FeedbackSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

```mermaid
sequenceDiagram
  participant Q as QA engineer
  participant T as SecurityPack
  participant API as platform-api
  participant D as Test data
  Q->>T: run
  T->>D: seed
  T->>API: calls per caller type
  API-->>T: answers
  T->>D: reset
  T-->>Q: results
```

## 7. Contract ownership

| Contract | Operation | Method and path | Owner story | Used by |
|---|---|---|---|---|
| API-FBK-01 | createFeedback | POST /api/v1/feedback | US-FBK01-002 | US-FBK01-001 |
| API-FBK-02 | listFeedback | GET /api/v1/feedback | US-FBK01-008 | US-FBK01-001 |
| API-FBK-06 | createFeedbackExport | POST /api/v1/feedback/exports | US-FBK01-010 | US-FBK01-001 |
| API-FBK-07 | createFeedbackWindow | POST /api/v1/feedback/windows | US-FBK01-009 | US-FBK01-001 |
| API-FBK-03 | getFeedback | GET /api/v1/feedback/{feedback_id} | US-FBK01-008 | US-FBK01-001 |
| API-FBK-04 | createFeedbackReply | POST /api/v1/feedback/{feedback_id}/replies | US-FBK01-005 | US-FBK01-001 |
| API-FBK-05 | setFeedbackStatus | PUT /api/v1/feedback/{feedback_id}/status | US-FBK01-006 | US-FBK01-001 |
| API-FBK-08 | createFeedbackType | POST /api/v1/feedback-types | US-FBK01-003 | consuming applications and SDK |
| API-FBK-09 | listFeedbackTypes | GET /api/v1/feedback-types | US-FBK01-003 | consuming applications and SDK |
| API-FBK-10 | updateFeedbackType | PUT /api/v1/feedback-types/{type_id} | US-FBK01-003 | consuming applications and SDK |
| API-FBK-11 | editFeedbackReply | PUT /api/v1/feedback/{feedback_id}/replies/{reply_id} | US-FBK01-005 | consuming applications and SDK |
| API-FBK-12 | listFeedbackStatuses | GET /api/v1/feedback-statuses | US-FBK01-006 | consuming applications and SDK |
| API-FBK-13 | replaceFeedbackStatuses | PUT /api/v1/feedback-statuses | US-FBK01-006 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-FBK01-002 · API-FBK-01 | AccessGuard.canActivate | ST-FBK01-002-BE-01 | AC-SEC-FBK-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same o... | US-FBK01-008 · API-FBK-02, API-FBK-03 | AccessGuard.canActivate | ST-FBK01-008-BE-01 | AC-SEC-TADM-25-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-FBK01-008 · API-FBK-02, API-FBK-03 | TenantScopeFilter.apply | ST-FBK01-008-BE-01 | AC-SEC-TADM-25-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-FBK01-002 · API-FBK-01 | RequestValidator.validate | ST-FBK01-002-BE-02 | AC-SEC-FBK-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-FBK01-008 · API-FBK-02, API-FBK-03 | RequestValidator.validate | ST-FBK01-008-BE-02 | AC-SEC-TADM-25-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-FBK01-002 · API-FBK-01 | RateLimiter.check | ST-FBK01-002-BE-02 | AC-SEC-FBK-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-FBK01-008 · API-FBK-02, API-FBK-03 | IdempotencyInterceptor.intercept | ST-FBK01-008-BE-02 | AC-SEC-TADM-25-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-FBK01-008 · API-FBK-02, API-FBK-03 | FileInspector.inspect | ST-FBK01-008-BE-02 | AC-SEC-TADM-25-06 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-FBK01-002 · API-FBK-01 | AuditWriter.write | ST-FBK01-002-BE-02 | AC-SEC-FBK-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-FBK01-008 · API-FBK-02, API-FBK-03 | AuditWriter.write | ST-FBK01-008-BE-02 | AC-SEC-TADM-25-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, input validation | Built before this epic in the build order | Baseline merged in sprint 1 |
| Documents | INTERNAL-CONFIRMED | EPIC-DOC-01 | Document and version references | Built before this epic in the build order | Documents epic merged |
| Notifications | INTERNAL-TBD-Future | EPIC-NOT-01 | Event on new feedback | Fake or in-memory stand-in behind the same interface | Notifications epic merged |

**What other epics need from this one**

No other epic names this one as a dependency yet.

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-FBK01-002 - Anchored feedback: server rules | Owns the contracts the screens use |
| 2 | US-FBK01-003 - Feedback types: platform rules | Platform rules, no route of its own |
| 3 | US-FBK01-004 - Context linkage: platform rules | Platform rules, no route of its own |
| 4 | US-FBK01-005 - Threaded replies: server rules | Owns the contracts the screens use |
| 5 | US-FBK01-006 - Status workflow: server rules | Owns the contracts the screens use |
| 6 | US-FBK01-007 - Visibility rules: platform rules | Platform rules, no route of its own |
| 7 | US-FBK01-008 - Admin feedback console: server rules | Owns the contracts the screens use |
| 8 | US-FBK01-009 - Feedback windows: server rules | Owns the contracts the screens use |
| 9 | US-FBK01-010 - Export & reports: server rules | Owns the contracts the screens use |
| 10 | US-FBK01-011 - Assignments & SLAs: platform rules | Platform rules, no route of its own |
| 11 | US-FBK01-012 - Highlights & private notes: platform rules | Platform rules, no route of its own |
| 12 | US-FBK01-001 - Feedback Console screen | Uses the contracts built before |
| 13 | US-FBK01-013 - Check access, input limits and audit of feedback, annotations and collaboration end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 53 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 43 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 10 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 14 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 32 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 7 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W15 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| TADM-25 Past due | Within what time must feedback be answered? (CQ-22) | Customer (KCHSL) |
| TADM-25 | The response time is not agreed. | Product owner and KCHSL |
| TADM-25 | Not drawn: Export in the background | Product owner |
| W15 | Assumed - confirm: how long a service level for replies lasts is set per tenant. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 6.3.1 Release R71, Sprint S182; 14 Dec 2026

Story US-FBK01-003 built the feedback types (three new contracts, one new table, the library libs/feedback).

| Where | Added or decided | Why |
|---|---|---|
| types-model | The four starting types and the checks of a type and of a change | AC-FBK-06, AC-FBK-07, AC-FBK-09 |
| services/feedback-types | Starting types, add, translate, retire, audit | AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09 |
| repositories/feedback-types | Table feedback_types | AC-FBK-08 |

### 6.2.1 Release R71, Sprint S183; 14 Dec 2026

Story US-FBK01-002 built leaving feedback (API-FBK-01 in detail, one new table).

| Where | Added or decided | Why |
|---|---|---|
| feedback-model | The request and the check of a place against the text of the document | AC-FBK-01, AC-FBK-02, AC-FBK-04 |
| services/anchored-feedback | Document and place, type, keeping the feedback, audit | AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04 |
| repositories/feedback-items | Table feedback_items | AC-FBK-01 |

### 6.8.1 Release R71, Sprint S184; 14 Dec 2026

Story US-FBK01-008 built reading feedback (API-FBK-02, API-FBK-03 in detail, no new table).

| Where | Added or decided | Why |
|---|---|---|
| list-model | Filters, dates, page size, cursor and who may read | AC-FBK-27 |
| services/admin-feedback-console | The list with counts per section, one item, audit of refusals | AC-FBK-27 |
| repositories/feedback-items | list() and countBySection() | AC-FBK-27 |

### 6.5.1 Release R71, Sprint S185; 14 Dec 2026

Story US-FBK01-005 built replies (API-FBK-04 in detail, API-FBK-11 new, one new table).

| Where | Added or decided | Why |
|---|---|---|
| reply-model | The text, who may reply, the window of editing | AC-FBK-14, AC-FBK-18 |
| services/threaded-replies | Reply, notice to the author, edit, audit | AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18 |
| repositories/feedback-replies | Table feedback_replies | AC-FBK-15 |

### 6.6.1 Release R71, Sprint S186; 14 Dec 2026

Story US-FBK01-006 built statuses (API-FBK-05 in detail, API-FBK-12 and API-FBK-13 new, two new tables).

| Where | Added or decided | Why |
|---|---|---|
| status-model | The starting list, the list a tenant sets, a change of status | AC-FBK-19, AC-FBK-20 |
| services/status-workflow | List, set, change, history, notice, audit | AC-FBK-19, AC-FBK-20, AC-FBK-21 |
| repositories/feedback-statuses | Tables feedback_statuses and feedback_status_changes | AC-FBK-20 |
