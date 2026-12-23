# LLD - EPIC-SRC-01 Semantic search and knowledge base

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-SRC-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-SRC-01 Semantic search and knowledge base |
| Module | M010 Semantic Search & Knowledge Base |
| Stories | 7 (0 Frontend, 6 Backend, 1 Integration) |
| Contracts owned | 9 |
| Screens | none (no screen is drawn for this epic) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 31 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Front-end feature `frontend/src/features/search` | Domain | Does not exist yet: create | add components, hooks, services, schemas |
| Python library `ai/libs/search` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/search` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/search_index` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/model_gateway` | Domain | Exists from the scaffold: extend | works through platform_client only |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/.../` | Domain | Does not exist | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/...`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract. Python classes work through `platform_client`.

```mermaid
flowchart LR
  FE[Front-end pages and hooks] -->|HTTPS contract| CT[Controllers]
  CT --> SV[Services]
  SV --> RP[Repositories]
  RP --> DB[(PostgreSQL)]
  CT -.-> SEC[Shared security classes]
  SV -.-> SEC
  PY[Python step classes] -->|platform_client| CT
```

Status diagram: this epic has no lifecycle of its own that needs one; statuses of documents and jobs are drawn in the epics that own them.

## 5. Data

The schema is in the HLD data dictionary and the foundation data model; it is not repeated here. What each story reads and writes:

| Story | Reads | Writes | Note |
|---|---|---|---|
| US-SRC01-001 | `collections` | `collections` | Every row carries the tenant identifier; changes in one transaction |
| US-SRC01-002 | `collections` | `collections` | Every row carries the tenant identifier; changes in one transaction |
| US-SRC01-003 | `collections` | `collections` | Every row carries the tenant identifier; changes in one transaction |
| US-SRC01-004 | `collections` | `collections` | Every row carries the tenant identifier; changes in one transaction |
| US-SRC01-005 | `collections` | `collections` | Every row carries the tenant identifier; changes in one transaction |
| US-SRC01-006 | `collections` | `collections` | Every row carries the tenant identifier; changes in one transaction |
| US-SRC01-007 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-SRC01-001 - Full-text search: server rules (Backend)

Contracts: owns API-SRC-01; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/full-text-search.controller.ts | `FullTextSearchController`: searchDocuments() | US-SRC01-001 | API-SRC-01 | ST-SRC01-001-BE-01 |
| backend/libs/tenancy/src/services/full-text-search.service.ts | `FullTextSearchService`: searchDocuments() | US-SRC01-001 | API-SRC-01 | ST-SRC01-001-BE-02 |
| backend/libs/tenancy/src/repositories/full-text-search/contract.ts, database.ts, index.ts | `FullTextSearchRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-SRC01-001 | - | ST-SRC01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/full-text-search.dto.ts | `FullTextSearchDto`: one request and one response shape per contract | US-SRC01-001 | API-SRC-01 | ST-SRC01-001-BE-04 |
| {blue}ai/libs/search/full_text_search_step.py{/blue} | {blue}`FullTextSearchStep`: run() (works through platform_client; never touches the database){/blue} | US-SRC01-001 | - | ST-SRC01-001-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| FullTextSearchService.searchDocuments | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, FullTextSearchRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as FullTextSearchController
  participant G as AccessGuard
  participant S as FullTextSearchService
  participant R as FullTextSearchRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/search/query
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: searchDocuments
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.2 US-SRC01-002 - Semantic (vector) search: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/semantic-vector-search.rules.ts | `SemanticVectorSearchRules`: one method per requirement of the story (see the steps table) | US-SRC01-002 | - | ST-SRC01-002-BE-01 |
| backend/libs/tenancy/src/policies/semantic-vector-search.policy.ts | `SemanticVectorSearchPolicy`: the decision of each rule, no I/O | US-SRC01-002 | - | ST-SRC01-002-BE-02 |
| {blue}ai/libs/search/semantic_vector_search_step.py{/blue} | {blue}`SemanticVectorSearchStep`: run() (works through platform_client; never touches the database){/blue} | US-SRC01-002 | - | ST-SRC01-002-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SemanticVectorSearchRules.checkFR080_1 | Apply requirement FR-080.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SemanticVectorSearchRules.checkFR080_2 | Apply requirement FR-080.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SemanticVectorSearchRules.checkFR080_3 | Apply requirement FR-080.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SemanticVectorSearchRules.checkFR080_4 | Apply requirement FR-080.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SemanticVectorSearchRules.checkFR080_5 | Apply requirement FR-080.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as SemanticVectorSearchRules
  participant P as SemanticVectorSearchPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.3 US-SRC01-003 - Hybrid ranking: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/hybrid-ranking.rules.ts | `HybridRankingRules`: one method per requirement of the story (see the steps table) | US-SRC01-003 | - | ST-SRC01-003-BE-01 |
| backend/libs/tenancy/src/policies/hybrid-ranking.policy.ts | `HybridRankingPolicy`: the decision of each rule, no I/O | US-SRC01-003 | - | ST-SRC01-003-BE-02 |
| {blue}ai/libs/search_index/hybrid_ranking_step.py{/blue} | {blue}`HybridRankingStep`: run() (works through platform_client; never touches the database){/blue} | US-SRC01-003 | - | ST-SRC01-003-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HybridRankingRules.checkFR081_1 | Apply requirement FR-081.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HybridRankingRules.checkFR081_2 | Apply requirement FR-081.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HybridRankingRules.checkFR081_3 | Apply requirement FR-081.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HybridRankingRules.checkFR081_4 | Apply requirement FR-081.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as HybridRankingRules
  participant P as HybridRankingPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.4 US-SRC01-004 - Collections / knowledge spaces: server rules (Backend)

Contracts: owns API-SRC-03, API-SRC-04, API-SRC-05, API-SRC-06, API-SRC-07, API-SRC-08, API-SRC-09; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/collections-knowledge-spaces.controller.ts | `CollectionsKnowledgeSpacesController`: listCollections(), createCollection(), getCollection(), updateCollection(), deleteCollection(), addDocumentToCollection(), removeDocumentFromCollection() | US-SRC01-004 | API-SRC-03, API-SRC-04, API-SRC-05, API-SRC-06, API-SRC-07, API-SRC-08, API-SRC-09 | ST-SRC01-004-BE-01 |
| backend/libs/tenancy/src/services/collections-knowledge-spaces.service.ts | `CollectionsKnowledgeSpacesService`: listCollections(), createCollection(), getCollection(), updateCollection(), deleteCollection(), addDocumentToCollection(), removeDocumentFromCollection() | US-SRC01-004 | API-SRC-03, API-SRC-04, API-SRC-05, API-SRC-06, API-SRC-07, API-SRC-08, API-SRC-09 | ST-SRC01-004-BE-02 |
| backend/libs/tenancy/src/repositories/collections-knowledge-spaces/contract.ts, database.ts, index.ts | `CollectionsKnowledgeSpacesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-SRC01-004 | - | ST-SRC01-004-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/collections-knowledge-spaces.dto.ts | `CollectionsKnowledgeSpacesDto`: one request and one response shape per contract | US-SRC01-004 | API-SRC-03, API-SRC-04, API-SRC-05, API-SRC-06, API-SRC-07, API-SRC-08, API-SRC-09 | ST-SRC01-004-BE-04 |
| {blue}ai/libs/model_gateway/collections_knowledge_spaces_step.py{/blue} | {blue}`CollectionsKnowledgeSpacesStep`: run() (works through platform_client; never touches the database){/blue} | US-SRC01-004 | - | ST-SRC01-004-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| CollectionsKnowledgeSpacesService.listCollections | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, CollectionsKnowledgeSpacesRepository.list |
| CollectionsKnowledgeSpacesService.createCollection | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, CollectionsKnowledgeSpacesRepository.save, AuditWriter.write |
| CollectionsKnowledgeSpacesService.getCollection | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, CollectionsKnowledgeSpacesRepository.list |
| CollectionsKnowledgeSpacesService.updateCollection | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, CollectionsKnowledgeSpacesRepository.save, AuditWriter.write |
| CollectionsKnowledgeSpacesService.deleteCollection | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, CollectionsKnowledgeSpacesRepository.save, AuditWriter.write |
| CollectionsKnowledgeSpacesService.addDocumentToCollection | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, CollectionsKnowledgeSpacesRepository.save, AuditWriter.write |
| CollectionsKnowledgeSpacesService.removeDocumentFromCollection | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, CollectionsKnowledgeSpacesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as CollectionsKnowledgeSpacesController
  participant G as AccessGuard
  participant S as CollectionsKnowledgeSpacesService
  participant R as CollectionsKnowledgeSpacesRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/search/collections
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listCollections
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.5 US-SRC01-005 - Chat with document collections: server rules (Backend)

Contracts: owns API-SRC-02; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/chat-with-document-collections.controller.ts | `ChatWithDocumentCollectionsController`: askCollection() | US-SRC01-005 | API-SRC-02 | ST-SRC01-005-BE-01 |
| backend/libs/tenancy/src/services/chat-with-document-collections.service.ts | `ChatWithDocumentCollectionsService`: askCollection() | US-SRC01-005 | API-SRC-02 | ST-SRC01-005-BE-02 |
| backend/libs/tenancy/src/repositories/chat-with-document-collections/contract.ts, database.ts, index.ts | `ChatWithDocumentCollectionsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-SRC01-005 | - | ST-SRC01-005-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/chat-with-document-collections.dto.ts | `ChatWithDocumentCollectionsDto`: one request and one response shape per contract | US-SRC01-005 | API-SRC-02 | ST-SRC01-005-BE-04 |
| {blue}ai/libs/search/chat_with_document_collections_step.py{/blue} | {blue}`ChatWithDocumentCollectionsStep`: run() (works through platform_client; never touches the database){/blue} | US-SRC01-005 | - | ST-SRC01-005-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ChatWithDocumentCollectionsService.askCollection | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ChatWithDocumentCollectionsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ChatWithDocumentCollectionsController
  participant G as AccessGuard
  participant S as ChatWithDocumentCollectionsService
  participant R as ChatWithDocumentCollectionsRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/search/ask
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: askCollection
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.6 US-SRC01-006 - Permission-aware results: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/permission-aware-results.rules.ts | `PermissionAwareResultsRules`: one method per requirement of the story (see the steps table) | US-SRC01-006 | - | ST-SRC01-006-BE-01 |
| backend/libs/tenancy/src/policies/permission-aware-results.policy.ts | `PermissionAwareResultsPolicy`: the decision of each rule, no I/O | US-SRC01-006 | - | ST-SRC01-006-BE-02 |
| {blue}ai/libs/search/permission_aware_results_step.py{/blue} | {blue}`PermissionAwareResultsStep`: run() (works through platform_client; never touches the database){/blue} | US-SRC01-006 | - | ST-SRC01-006-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PermissionAwareResultsRules.checkFR084_1 | Apply requirement FR-084.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PermissionAwareResultsRules.checkFR084_2 | Apply requirement FR-084.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PermissionAwareResultsRules.checkFR084_3 | Apply requirement FR-084.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PermissionAwareResultsRules.checkFR084_4 | Apply requirement FR-084.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as PermissionAwareResultsRules
  participant P as PermissionAwareResultsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.7 US-SRC01-007 - Check access, input limits and audit of semantic search and knowledge base end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/src/test_security.py | `SRCSecurityPack`: runs the security cases against every operation of the epic | US-SRC01-007 | all of the epic | ST-SRC01-007-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SRCSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-SRC-02 | askCollection | POST /api/v1/search/ask | US-SRC01-005 | consuming applications and SDK |
| API-SRC-03 | listCollections | GET /api/v1/search/collections | US-SRC01-004 | consuming applications and SDK |
| API-SRC-04 | createCollection | POST /api/v1/search/collections | US-SRC01-004 | consuming applications and SDK |
| API-SRC-05 | getCollection | GET /api/v1/search/collections/{collection_id} | US-SRC01-004 | consuming applications and SDK |
| API-SRC-06 | updateCollection | PATCH /api/v1/search/collections/{collection_id} | US-SRC01-004 | consuming applications and SDK |
| API-SRC-07 | deleteCollection | DELETE /api/v1/search/collections/{collection_id} | US-SRC01-004 | consuming applications and SDK |
| API-SRC-08 | addDocumentToCollection | PUT /api/v1/search/collections/{collection_id}/documents/{document_id} | US-SRC01-004 | consuming applications and SDK |
| API-SRC-09 | removeDocumentFromCollection | DELETE /api/v1/search/collections/{collection_id}/documents/{document_id} | US-SRC01-004 | consuming applications and SDK |
| API-SRC-01 | searchDocuments | POST /api/v1/search/query | US-SRC01-001 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-SRC01-001 · API-SRC-01 | AccessGuard.canActivate | ST-SRC01-001-BE-01 | AC-SEC-SRC-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-SRC01-001 · API-SRC-01 | RequestValidator.validate | ST-SRC01-001-BE-02 | AC-SEC-SRC-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-SRC01-001 · API-SRC-01 | RateLimiter.check | ST-SRC01-001-BE-02 | AC-SEC-SRC-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-SRC01-001 · API-SRC-01 | AuditWriter.write | ST-SRC01-001-BE-02 | AC-SEC-SRC-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Documents (stored files and versions) | INTERNAL-CONFIRMED | EPIC-DOC-01 | Document and version references | Built before this epic in the build order | Documents epic merged |
| AI gateway (model calls and prompts) | INTERNAL-CONFIRMED | EPIC-AIG-01 | Model gateway port; prompt library | Built before this epic in the build order | AI gateway epic merged |
| Search engine (OpenSearch) | EXTERNAL-CONFIRMED | - | Index port behind search_index | Real service or the test-data scripts | Search engine chosen in the deployment epic |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-INS-01 | Search and retrieval (INTERNAL-TBD-Future) | Retrieval port for grounding |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-SRC01-001 - Full-text search: server rules | Owns the contracts the screens use |
| 2 | US-SRC01-002 - Semantic (vector) search: platform rules | Platform rules, no route of its own |
| 3 | US-SRC01-003 - Hybrid ranking: platform rules | Platform rules, no route of its own |
| 4 | US-SRC01-004 - Collections / knowledge spaces: server rules | Owns the contracts the screens use |
| 5 | US-SRC01-005 - Chat with document collections: server rules | Owns the contracts the screens use |
| 6 | US-SRC01-006 - Permission-aware results: platform rules | Platform rules, no route of its own |
| 7 | US-SRC01-007 - Check access, input limits and audit of semantic search and knowledge base end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 28 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 28 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 9 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 16 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W11 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W11 | Assumed - confirm: how many results come back per request is a limit set per tenant. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 6.1.1 Release R60, Sprint S138; 14 Dec 2026

Story US-SRC01-001 added the word search on API-SRC-01.

| Where | Added or decided | Why |
|---|---|---|
| controller and dto full-text-search | Route API-SRC-01 | AC-SRC-01, AC-SEC-SRC-01 |
| search/search-request | Reads the words, limits and filters, refuses the rest | AC-SRC-02, AC-SRC-05, AC-SEC-SRC-02 |
| search/fulltext | Words, BM25 ranking, extract with marked words | AC-SRC-01, AC-SRC-03 |
| services/full-text-search | Tenant-only search over the documents, results with place, audit as digest | AC-SRC-01, AC-SRC-02, AC-SRC-04, AC-SEC-SRC-04 |

### 6.2.1 Release R61, Sprint S139; 14 Dec 2026

Story US-SRC01-002 added the meaning mode to the search route.

| Where | Added or decided | Why |
|---|---|---|
| search/embedding | Meaning model port, stand-in model, closeness | AC-SRC-06, AC-SRC-08, AC-SRC-10 |
| services/full-text-search (meaning) | Closest passages above the floor, tenant/document limits, numbers kept per model, rebuild | AC-SRC-07, AC-SRC-09 |

### 6.3.1 Release R61, Sprint S140; 14 Dec 2026

Story US-SRC01-003 added the hybrid mode to the search route.

| Where | Added or decided | Why |
|---|---|---|
| search/hybrid | Puts the two scores into one by weights and keeps both parts | AC-SRC-11, AC-SRC-12, AC-SRC-14 |
| services/full-text-search (both) | Mode both, weights for a request, scoring on each result | AC-SRC-11, AC-SRC-13 |

### 6.4.1 Release R61, Sprint S141; 14 Dec 2026

Story US-SRC01-004 added the collections, their store and the limit of a search to collections.

| Where | Added or decided | Why |
|---|---|---|
| controller and dto search-collections | Routes API-SRC-03 to API-SRC-09 | AC-SRC-15, AC-SEC-SRC-01 |
| services/search-collections | Create, read, change, delete, add and remove documents, own tenant only, audit | AC-SRC-15, AC-SRC-16, AC-SRC-17, AC-SRC-19, AC-SEC-SRC-04 |
| repositories/search-collections | The only code that touches the collection tables; the tenant on every row | AC-SRC-15, AC-SRC-18 |
| services/full-text-search (collection_ids) | Search limited to the documents of collections | AC-SRC-18 |

### 6.5.1 Release R62, Sprint S142; 14 Dec 2026

Story US-SRC01-005 added the questions across collections.

| Where | Added or decided | Why |
|---|---|---|
| controller and dto collection-chat | Route API-SRC-02 | AC-SRC-20, AC-SEC-SRC-01 |
| services/collection-chat | Search, read the best passages, answer only with tied sources, follow-up, audit | AC-SRC-20, AC-SRC-21, AC-SRC-22, AC-SRC-23, AC-SEC-SRC-04 |
| search/ask-request | The body: question, collections, history, language | AC-SEC-SRC-02 |
| services/full-text-search (retrieve) | The passages and their documents for a search, shared by search and ask | AC-SRC-20 |

### 6.6.1 Release R62, Sprint S143; 14 Dec 2026

Story US-SRC01-006 added the rule of who sees what.

| Where | Added or decided | Why |
|---|---|---|
| search/visibility | VisibilityPort and the rule of today (own tenant, usable status, not deleted) | AC-SRC-25, AC-SRC-27, AC-SRC-28 |
| services/full-text-search (candidates) | Asks the rule for every candidate on every request; the same candidates feed results, counts, extracts, highlights and answers | AC-SRC-25, AC-SRC-26, AC-SRC-27 |

### 6.7.1 Release R63, Sprint S144; 14 Dec 2026

Story US-SRC01-007 added the security pack; one fix in services/search-collections (identifier checked before the store).

| Where | Added or decided | Why |
|---|---|---|
| tests/security/src | The security pack of the epic | AC-SEC-SRC-01, AC-SEC-SRC-02, AC-SEC-SRC-03, AC-SEC-SRC-04 |
| services/search-collections (removeDocument) | A malformed document identifier is answered 404 and never sent to the store | AC-SEC-SRC-02 |
