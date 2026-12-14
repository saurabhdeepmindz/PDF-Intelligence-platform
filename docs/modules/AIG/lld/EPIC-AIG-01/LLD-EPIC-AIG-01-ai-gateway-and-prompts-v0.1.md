# LLD - EPIC-AIG-01 AI providers, routing, prompts, cost and quality

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-AIG-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-AIG-01 AI providers, routing, prompts, cost and quality |
| Module | M022 AI Model Gateway & Prompt Management |
| Stories | 13 (3 Frontend, 9 Backend, 1 Integration) |
| Contracts owned | 16 |
| Screens | PADM-10, PADM-11, PADM-12 |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 64 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Front-end feature `frontend/src/features/ai-models` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| Python library `ai/libs/model_gateway` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/model_gateway` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/llm_runtime` | Domain | Exists from the scaffold: extend | works through platform_client only |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `FileInspector` - Check a file by content, size and type | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/file-inspector.ts` |
| `IdempotencyInterceptor` - Return the first result for a repeated request | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` |
| `OutboundClient` - Call an outside address with a timeout, an allow-list and no internal detail in errors | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/outbound-client.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| `TenantScopeFilter` - Add the caller's tenant to every read and write | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/tenant-scope.filter.ts` |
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
| US-AIG01-001 | none directly | none directly | Data comes through the contracts the screen uses |
| US-AIG01-002 | none directly | none directly | Data comes through the contracts the screen uses |
| US-AIG01-003 | none directly | none directly | Data comes through the contracts the screen uses |
| US-AIG01-004 | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | Every row carries the tenant identifier; changes in one transaction |
| US-AIG01-005 | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | Every row carries the tenant identifier; changes in one transaction |
| US-AIG01-006 | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | Every row carries the tenant identifier; changes in one transaction |
| US-AIG01-007 | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | Every row carries the tenant identifier; changes in one transaction |
| US-AIG01-008 | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | Every row carries the tenant identifier; changes in one transaction |
| US-AIG01-009 | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | none | Every row carries the tenant identifier; changes in one transaction |
| US-AIG01-010 | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | Every row carries the tenant identifier; changes in one transaction |
| US-AIG01-011 | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | Every row carries the tenant identifier; changes in one transaction |
| US-AIG01-012 | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | `prompts`, `ai_providers`, `ai_models`, `price_tables`, `golden_sets`, `ai_cache` | Every row carries the tenant identifier; changes in one transaction |
| US-AIG01-013 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-AIG01-001 - AI Providers and Routing screen (Frontend)

Contracts: owns none; uses API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05. Screens: PADM-10.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/ai-models/components/AIProvidersAndRoutingPage/AIProvidersAndRoutingPage.tsx | `AIProvidersAndRoutingPage`: render(), handleProviders(), handleWhereItRuns(), handleRouting(), handleNoFallBack(), handlePrivateModel(), renderRefusal(), maskSecret(), showLockedState() | US-AIG01-001 | API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05 | ST-AIG01-001-FE-01 |
| frontend/src/features/ai-models/hooks/useAIProvidersAndRouting.ts | `useAIProvidersAndRouting`: load(), submit(), reset() | US-AIG01-001 | API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05 | ST-AIG01-001-FE-02 |
| frontend/src/features/ai-models/services/aiprovidersandrouting.service.ts | `AIProvidersAndRoutingService`: one method per contract used (listAiProviders, registerAiProvider, updateAiProvider, deleteAiProvider, testAiProvider) | US-AIG01-001 | API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05 | ST-AIG01-001-FE-03 |
| frontend/src/features/ai-models/schemas/aiprovidersandrouting.schema.ts | `AIProvidersAndRoutingSchema`: comfort checks of the fields (the server decides) | US-AIG01-001 | - | ST-AIG01-001-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AIProvidersAndRoutingPage.render | Draw the states of the HF page (HF-PADM-10-ai-providers-and-routing.html states: Providers, Routing, Add a provider, Test connection failed, Provider down, Edit routing); show only what the role may see | useAIProvidersAndRouting.load |
| AIProvidersAndRoutingPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useAIProvidersAndRouting.submit | Check comfort rules, send once, disable the button until the answer, show the result | AIProvidersAndRoutingService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as AIProvidersAndRoutingPage
  participant H as useAIProvidersAndRouting
  participant A as AIProvidersAndRoutingService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.2 US-AIG01-002 - Prompt Library screen (Frontend)

Contracts: owns none; uses API-AIG-11, API-AIG-15, API-AIG-16, API-AIG-06, API-AIG-07. Screens: PADM-11.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/ai-models/components/PromptLibraryPage/PromptLibraryPage.tsx | `PromptLibraryPage`: render(), handleTask(), handleVersions(), handleSource(), handleApproval(), handleRepairAttempts(), renderRefusal(), maskSecret(), showLockedState() | US-AIG01-002 | API-AIG-11, API-AIG-15, API-AIG-16, API-AIG-06, API-AIG-07 | ST-AIG01-002-FE-01 |
| frontend/src/features/ai-models/hooks/usePromptLibrary.ts | `usePromptLibrary`: load(), submit(), reset() | US-AIG01-002 | API-AIG-11, API-AIG-15, API-AIG-16, API-AIG-06, API-AIG-07 | ST-AIG01-002-FE-02 |
| frontend/src/features/ai-models/services/promptlibrary.service.ts | `PromptLibraryService`: one method per contract used (getAiCost, getGuardrails, setGuardrails, getAiRouting, setAiRouting) | US-AIG01-002 | API-AIG-11, API-AIG-15, API-AIG-16, API-AIG-06, API-AIG-07 | ST-AIG01-002-FE-03 |
| frontend/src/features/ai-models/schemas/promptlibrary.schema.ts | `PromptLibrarySchema`: comfort checks of the fields (the server decides) | US-AIG01-002 | - | ST-AIG01-002-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PromptLibraryPage.render | Draw the states of the HF page (HF-PADM-11-prompt-library.html states: Prompts, Versions of a prompt, Compare two versions, Test run result, Draft kept (not approved), Switch back); show only what the role may see | usePromptLibrary.load |
| PromptLibraryPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| usePromptLibrary.submit | Check comfort rules, send once, disable the button until the answer, show the result | PromptLibraryService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as PromptLibraryPage
  participant H as usePromptLibrary
  participant A as PromptLibraryService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.3 US-AIG01-003 - AI Cost, Cache and Quality screen (Frontend)

Contracts: owns none; uses API-AIG-12, API-AIG-13, API-AIG-14, API-AIG-08, API-AIG-09, API-AIG-10. Screens: PADM-12.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/ai-models/components/AICostCacheAndQualityPage/AICostCacheAndQualityPage.tsx | `AICostCacheAndQualityPage`: render(), handleByTenantAndFeature(), handlePriceTables(), handleCache(), handleGoldenSets(), handleGuardrails(), renderRefusal(), maskSecret(), showLockedState() | US-AIG01-003 | API-AIG-12, API-AIG-13, API-AIG-14, API-AIG-08, API-AIG-09, API-AIG-10 | ST-AIG01-003-FE-01 |
| frontend/src/features/ai-models/hooks/useAICostCacheAndQuality.ts | `useAICostCacheAndQuality`: load(), submit(), reset() | US-AIG01-003 | API-AIG-12, API-AIG-13, API-AIG-14, API-AIG-08, API-AIG-09, API-AIG-10 | ST-AIG01-003-FE-02 |
| frontend/src/features/ai-models/services/aicostcacheandquality.service.ts | `AICostCacheAndQualityService`: one method per contract used (listGoldenSets, createGoldenSet, runEvaluation, listPrompts, createPromptVersion, approvePromptVersion) | US-AIG01-003 | API-AIG-12, API-AIG-13, API-AIG-14, API-AIG-08, API-AIG-09, API-AIG-10 | ST-AIG01-003-FE-03 |
| frontend/src/features/ai-models/schemas/aicostcacheandquality.schema.ts | `AICostCacheAndQualitySchema`: comfort checks of the fields (the server decides) | US-AIG01-003 | - | ST-AIG01-003-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AICostCacheAndQualityPage.render | Draw the states of the HF page (HF-PADM-12-ai-cost-cache-and-quality.html states: Cost, Cache, Quality, Guardrails, Budget warning, Cache cleared); show only what the role may see | useAICostCacheAndQuality.load |
| AICostCacheAndQualityPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useAICostCacheAndQuality.submit | Check comfort rules, send once, disable the button until the answer, show the result | AICostCacheAndQualityService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as AICostCacheAndQualityPage
  participant H as useAICostCacheAndQuality
  participant A as AICostCacheAndQualityService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.4 US-AIG01-004 - Multi-provider support: server rules (Backend)

Contracts: owns API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/multi-provider-support.controller.ts | `MultiProviderSupportController`: listAiProviders(), registerAiProvider(), updateAiProvider(), deleteAiProvider(), testAiProvider() | US-AIG01-004 | API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05 | ST-AIG01-004-BE-01 |
| backend/libs/tenancy/src/services/multi-provider-support.service.ts | `MultiProviderSupportService`: listAiProviders(), registerAiProvider(), updateAiProvider(), deleteAiProvider(), testAiProvider() | US-AIG01-004 | API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05 | ST-AIG01-004-BE-02 |
| backend/libs/tenancy/src/repositories/multi-provider-support/contract.ts, database.ts, index.ts | `MultiProviderSupportRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-AIG01-004 | - | ST-AIG01-004-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/multi-provider-support.dto.ts | `MultiProviderSupportDto`: one request and one response shape per contract | US-AIG01-004 | API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05 | ST-AIG01-004-BE-04 |
| {blue}ai/libs/model_gateway/multi_provider_support_step.py{/blue} | {blue}`MultiProviderSupportStep`: run() (works through platform_client; never touches the database){/blue} | US-AIG01-004 | - | ST-AIG01-004-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| MultiProviderSupportService.listAiProviders | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, MultiProviderSupportRepository.list |
| MultiProviderSupportService.registerAiProvider | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, MultiProviderSupportRepository.save, AuditWriter.write |
| MultiProviderSupportService.updateAiProvider | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, MultiProviderSupportRepository.save, AuditWriter.write |
| MultiProviderSupportService.deleteAiProvider | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, MultiProviderSupportRepository.save, AuditWriter.write |
| MultiProviderSupportService.testAiProvider | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, MultiProviderSupportRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as MultiProviderSupportController
  participant G as AccessGuard
  participant S as MultiProviderSupportService
  participant R as MultiProviderSupportRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/ai/providers
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listAiProviders
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.5 US-AIG01-005 - On-premise / private models: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/on-premise-private-models.rules.ts | `OnPremisePrivateModelsRules`: one method per requirement of the story (see the steps table) | US-AIG01-005 | - | ST-AIG01-005-BE-01 |
| backend/libs/tenancy/src/policies/on-premise-private-models.policy.ts | `OnPremisePrivateModelsPolicy`: the decision of each rule, no I/O | US-AIG01-005 | - | ST-AIG01-005-BE-02 |
| {blue}ai/libs/model_gateway/on_premise_private_models_step.py{/blue} | {blue}`OnPremisePrivateModelsStep`: run() (works through platform_client; never touches the database){/blue} | US-AIG01-005 | - | ST-AIG01-005-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| OnPremisePrivateModelsRules.checkFR168_1 | Apply requirement FR-168.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OnPremisePrivateModelsRules.checkFR168_2 | Apply requirement FR-168.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OnPremisePrivateModelsRules.checkFR168_3 | Apply requirement FR-168.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OnPremisePrivateModelsRules.checkFR168_4 | Apply requirement FR-168.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as OnPremisePrivateModelsRules
  participant P as OnPremisePrivateModelsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-AIG01-006 - Model routing & fallback: server rules (Backend)

Contracts: owns API-AIG-06, API-AIG-07; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/model-routing-fallback.controller.ts | `ModelRoutingFallbackController`: getAiRouting(), setAiRouting() | US-AIG01-006 | API-AIG-06, API-AIG-07 | ST-AIG01-006-BE-01 |
| backend/libs/tenancy/src/services/model-routing-fallback.service.ts | `ModelRoutingFallbackService`: getAiRouting(), setAiRouting() | US-AIG01-006 | API-AIG-06, API-AIG-07 | ST-AIG01-006-BE-02 |
| backend/libs/tenancy/src/repositories/model-routing-fallback/contract.ts, database.ts, index.ts | `ModelRoutingFallbackRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-AIG01-006 | - | ST-AIG01-006-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/model-routing-fallback.dto.ts | `ModelRoutingFallbackDto`: one request and one response shape per contract | US-AIG01-006 | API-AIG-06, API-AIG-07 | ST-AIG01-006-BE-04 |
| {blue}ai/libs/llm_runtime/model_routing_fallback_step.py{/blue} | {blue}`ModelRoutingFallbackStep`: run() (works through platform_client; never touches the database){/blue} | US-AIG01-006 | - | ST-AIG01-006-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ModelRoutingFallbackService.getAiRouting | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, ModelRoutingFallbackRepository.list |
| ModelRoutingFallbackService.setAiRouting | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ModelRoutingFallbackRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ModelRoutingFallbackController
  participant G as AccessGuard
  participant S as ModelRoutingFallbackService
  participant R as ModelRoutingFallbackRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/ai/routing
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getAiRouting
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.7 US-AIG01-007 - Prompt library & versioning: server rules (Backend)

Contracts: owns API-AIG-08, API-AIG-09, API-AIG-10; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/prompt-library-versioning.controller.ts | `PromptLibraryVersioningController`: listPrompts(), createPromptVersion(), approvePromptVersion() | US-AIG01-007 | API-AIG-08, API-AIG-09, API-AIG-10 | ST-AIG01-007-BE-01 |
| backend/libs/tenancy/src/services/prompt-library-versioning.service.ts | `PromptLibraryVersioningService`: listPrompts(), createPromptVersion(), approvePromptVersion() | US-AIG01-007 | API-AIG-08, API-AIG-09, API-AIG-10 | ST-AIG01-007-BE-02 |
| backend/libs/tenancy/src/repositories/prompt-library-versioning/contract.ts, database.ts, index.ts | `PromptLibraryVersioningRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-AIG01-007 | - | ST-AIG01-007-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/prompt-library-versioning.dto.ts | `PromptLibraryVersioningDto`: one request and one response shape per contract | US-AIG01-007 | API-AIG-08, API-AIG-09, API-AIG-10 | ST-AIG01-007-BE-04 |
| {blue}ai/libs/model_gateway/prompt_library_versioning_step.py{/blue} | {blue}`PromptLibraryVersioningStep`: run() (works through platform_client; never touches the database){/blue} | US-AIG01-007 | - | ST-AIG01-007-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PromptLibraryVersioningService.listPrompts | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, PromptLibraryVersioningRepository.list |
| PromptLibraryVersioningService.createPromptVersion | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PromptLibraryVersioningRepository.save, AuditWriter.write |
| PromptLibraryVersioningService.approvePromptVersion | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PromptLibraryVersioningRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as PromptLibraryVersioningController
  participant G as AccessGuard
  participant S as PromptLibraryVersioningService
  participant R as PromptLibraryVersioningRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/ai/prompts
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listPrompts
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.8 US-AIG01-008 - Structured output enforcement: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/structured-output-enforcement.rules.ts | `StructuredOutputEnforcementRules`: one method per requirement of the story (see the steps table) | US-AIG01-008 | - | ST-AIG01-008-BE-01 |
| backend/libs/tenancy/src/policies/structured-output-enforcement.policy.ts | `StructuredOutputEnforcementPolicy`: the decision of each rule, no I/O | US-AIG01-008 | - | ST-AIG01-008-BE-02 |
| {blue}ai/libs/model_gateway/structured_output_enforcement_step.py{/blue} | {blue}`StructuredOutputEnforcementStep`: run() (works through platform_client; never touches the database){/blue} | US-AIG01-008 | - | ST-AIG01-008-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| StructuredOutputEnforcementRules.checkFR171_1 | Apply requirement FR-171.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| StructuredOutputEnforcementRules.checkFR171_2 | Apply requirement FR-171.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| StructuredOutputEnforcementRules.checkFR171_3 | Apply requirement FR-171.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| StructuredOutputEnforcementRules.checkFR171_4 | Apply requirement FR-171.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as StructuredOutputEnforcementRules
  participant P as StructuredOutputEnforcementPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.9 US-AIG01-009 - Token & cost tracking: server rules (Backend)

Contracts: owns API-AIG-11; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/token-cost-tracking.controller.ts | `TokenCostTrackingController`: getAiCost() | US-AIG01-009 | API-AIG-11 | ST-AIG01-009-BE-01 |
| backend/libs/tenancy/src/services/token-cost-tracking.service.ts | `TokenCostTrackingService`: getAiCost() | US-AIG01-009 | API-AIG-11 | ST-AIG01-009-BE-02 |
| backend/libs/tenancy/src/repositories/token-cost-tracking/contract.ts, database.ts, index.ts | `TokenCostTrackingRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-AIG01-009 | - | ST-AIG01-009-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/token-cost-tracking.dto.ts | `TokenCostTrackingDto`: one request and one response shape per contract | US-AIG01-009 | API-AIG-11 | ST-AIG01-009-BE-04 |
| {blue}ai/libs/llm_runtime/token_cost_tracking_step.py{/blue} | {blue}`TokenCostTrackingStep`: run() (works through platform_client; never touches the database){/blue} | US-AIG01-009 | - | ST-AIG01-009-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TokenCostTrackingService.getAiCost | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, TokenCostTrackingRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as TokenCostTrackingController
  participant G as AccessGuard
  participant S as TokenCostTrackingService
  participant R as TokenCostTrackingRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/ai/cost
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getAiCost
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.10 US-AIG01-010 - Caching: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/caching.rules.ts | `CachingRules`: one method per requirement of the story (see the steps table) | US-AIG01-010 | - | ST-AIG01-010-BE-01 |
| backend/libs/tenancy/src/policies/caching.policy.ts | `CachingPolicy`: the decision of each rule, no I/O | US-AIG01-010 | - | ST-AIG01-010-BE-02 |
| {blue}ai/libs/model_gateway/caching_step.py{/blue} | {blue}`CachingStep`: run() (works through platform_client; never touches the database){/blue} | US-AIG01-010 | - | ST-AIG01-010-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| CachingRules.checkFR173_1 | Apply requirement FR-173.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CachingRules.checkFR173_2 | Apply requirement FR-173.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CachingRules.checkFR173_3 | Apply requirement FR-173.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CachingRules.checkFR173_4 | Apply requirement FR-173.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as CachingRules
  participant P as CachingPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.11 US-AIG01-011 - Evaluation & quality benchmarks: server rules (Backend)

Contracts: owns API-AIG-12, API-AIG-13, API-AIG-14; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/evaluation-quality-benchmarks.controller.ts | `EvaluationQualityBenchmarksController`: listGoldenSets(), createGoldenSet(), runEvaluation() | US-AIG01-011 | API-AIG-12, API-AIG-13, API-AIG-14 | ST-AIG01-011-BE-01 |
| backend/libs/tenancy/src/services/evaluation-quality-benchmarks.service.ts | `EvaluationQualityBenchmarksService`: listGoldenSets(), createGoldenSet(), runEvaluation() | US-AIG01-011 | API-AIG-12, API-AIG-13, API-AIG-14 | ST-AIG01-011-BE-02 |
| backend/libs/tenancy/src/repositories/evaluation-quality-benchmarks/contract.ts, database.ts, index.ts | `EvaluationQualityBenchmarksRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-AIG01-011 | - | ST-AIG01-011-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/evaluation-quality-benchmarks.dto.ts | `EvaluationQualityBenchmarksDto`: one request and one response shape per contract | US-AIG01-011 | API-AIG-12, API-AIG-13, API-AIG-14 | ST-AIG01-011-BE-04 |
| {blue}ai/libs/model_gateway/evaluation_quality_benchmarks_step.py{/blue} | {blue}`EvaluationQualityBenchmarksStep`: run() (works through platform_client; never touches the database){/blue} | US-AIG01-011 | - | ST-AIG01-011-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| EvaluationQualityBenchmarksService.listGoldenSets | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, EvaluationQualityBenchmarksRepository.list |
| EvaluationQualityBenchmarksService.createGoldenSet | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, EvaluationQualityBenchmarksRepository.save, AuditWriter.write |
| EvaluationQualityBenchmarksService.runEvaluation | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, EvaluationQualityBenchmarksRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as EvaluationQualityBenchmarksController
  participant G as AccessGuard
  participant S as EvaluationQualityBenchmarksService
  participant R as EvaluationQualityBenchmarksRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/ai/golden-sets
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listGoldenSets
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.12 US-AIG01-012 - Guardrails: server rules (Backend)

Contracts: owns API-AIG-15, API-AIG-16; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/guardrails.controller.ts | `GuardrailsController`: getGuardrails(), setGuardrails() | US-AIG01-012 | API-AIG-15, API-AIG-16 | ST-AIG01-012-BE-01 |
| backend/libs/tenancy/src/services/guardrails.service.ts | `GuardrailsService`: getGuardrails(), setGuardrails() | US-AIG01-012 | API-AIG-15, API-AIG-16 | ST-AIG01-012-BE-02 |
| backend/libs/tenancy/src/repositories/guardrails/contract.ts, database.ts, index.ts | `GuardrailsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-AIG01-012 | - | ST-AIG01-012-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/guardrails.dto.ts | `GuardrailsDto`: one request and one response shape per contract | US-AIG01-012 | API-AIG-15, API-AIG-16 | ST-AIG01-012-BE-04 |
| {blue}ai/libs/llm_runtime/guardrails_step.py{/blue} | {blue}`GuardrailsStep`: run() (works through platform_client; never touches the database){/blue} | US-AIG01-012 | - | ST-AIG01-012-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| GuardrailsService.getGuardrails | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, GuardrailsRepository.list |
| GuardrailsService.setGuardrails | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, GuardrailsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as GuardrailsController
  participant G as AccessGuard
  participant S as GuardrailsService
  participant R as GuardrailsRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/ai/guardrails
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getGuardrails
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.13 US-AIG01-013 - Check access, input limits and audit of ai providers, routing, prompts, cost and quality end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/aig/test_security.py | `AIGSecurityPack`: runs the security cases against every operation of the epic | US-AIG01-013 | all of the epic | ST-AIG01-013-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AIGSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-AIG-11 | getAiCost | GET /api/v1/ai/cost | US-AIG01-009 | US-AIG01-002 |
| API-AIG-12 | listGoldenSets | GET /api/v1/ai/golden-sets | US-AIG01-011 | US-AIG01-003 |
| API-AIG-13 | createGoldenSet | POST /api/v1/ai/golden-sets | US-AIG01-011 | US-AIG01-003 |
| API-AIG-14 | runEvaluation | POST /api/v1/ai/golden-sets/{golden_set_id}/runs | US-AIG01-011 | US-AIG01-003 |
| API-AIG-15 | getGuardrails | GET /api/v1/ai/guardrails | US-AIG01-012 | US-AIG01-002 |
| API-AIG-16 | setGuardrails | PUT /api/v1/ai/guardrails | US-AIG01-012 | US-AIG01-002 |
| API-AIG-08 | listPrompts | GET /api/v1/ai/prompts | US-AIG01-007 | US-AIG01-003 |
| API-AIG-09 | createPromptVersion | POST /api/v1/ai/prompts | US-AIG01-007 | US-AIG01-003 |
| API-AIG-10 | approvePromptVersion | POST /api/v1/ai/prompts/{prompt_id}/approve | US-AIG01-007 | US-AIG01-003 |
| API-AIG-01 | listAiProviders | GET /api/v1/ai/providers | US-AIG01-004 | US-AIG01-001 |
| API-AIG-02 | registerAiProvider | POST /api/v1/ai/providers | US-AIG01-004 | US-AIG01-001 |
| API-AIG-03 | updateAiProvider | PATCH /api/v1/ai/providers/{provider_id} | US-AIG01-004 | US-AIG01-001 |
| API-AIG-04 | deleteAiProvider | DELETE /api/v1/ai/providers/{provider_id} | US-AIG01-004 | US-AIG01-001 |
| API-AIG-05 | testAiProvider | POST /api/v1/ai/providers/{provider_id}/test | US-AIG01-004 | US-AIG01-001 |
| API-AIG-06 | getAiRouting | GET /api/v1/ai/routing | US-AIG01-006 | US-AIG01-002 |
| API-AIG-07 | setAiRouting | PUT /api/v1/ai/routing | US-AIG01-006 | US-AIG01-002 |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-AIG01-006 · API-AIG-06, API-AIG-07 | AccessGuard.canActivate | ST-AIG01-006-BE-01 | AC-SEC-AIG-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-AIG01-004 · API-AIG-01, API-AIG-02 | AccessGuard.canActivate | ST-AIG01-004-BE-01 | AC-SEC-PADM-10-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-AIG01-004 · API-AIG-01, API-AIG-02 | TenantScopeFilter.apply | ST-AIG01-004-BE-01 | AC-SEC-PADM-10-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-AIG01-007 · API-AIG-08, API-AIG-09 | AccessGuard.canActivate | ST-AIG01-007-BE-01 | AC-SEC-PADM-11-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-AIG01-007 · API-AIG-08, API-AIG-09 | TenantScopeFilter.apply | ST-AIG01-007-BE-01 | AC-SEC-PADM-11-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-AIG01-009 · API-AIG-11 | AccessGuard.canActivate | ST-AIG01-009-BE-01 | AC-SEC-PADM-12-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-AIG01-009 · API-AIG-11 | TenantScopeFilter.apply | ST-AIG01-009-BE-01 | AC-SEC-PADM-12-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A02 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is ... | US-AIG01-003 | AICostCacheAndQualityPage.maskSecret | ST-AIG01-003-FE-01 | AC-SEC-PADM-12-06 | New (screen-specific) |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-AIG01-006 · API-AIG-06, API-AIG-07 | RequestValidator.validate | ST-AIG01-006-BE-02 | AC-SEC-AIG-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-AIG01-007 · API-AIG-08, API-AIG-09 | RequestValidator.validate | ST-AIG01-007-BE-02 | AC-SEC-PADM-11-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-AIG01-009 · API-AIG-11 | RequestValidator.validate | ST-AIG01-009-BE-02 | AC-SEC-PADM-12-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-AIG01-006 · API-AIG-06, API-AIG-07 | RateLimiter.check | ST-AIG01-006-BE-02 | AC-SEC-AIG-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-AIG01-004 · API-AIG-01, API-AIG-02 | IdempotencyInterceptor.intercept | ST-AIG01-004-BE-02 | AC-SEC-PADM-10-04 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-AIG01-007 · API-AIG-08, API-AIG-09 | IdempotencyInterceptor.intercept | ST-AIG01-007-BE-02 | AC-SEC-PADM-11-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-AIG01-009 · API-AIG-11 | IdempotencyInterceptor.intercept | ST-AIG01-009-BE-02 | AC-SEC-PADM-12-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, and... | US-AIG01-003 | AICostCacheAndQualityPage.showLockedState | ST-AIG01-003-FE-01 | AC-SEC-PADM-12-08 | New (screen-specific) |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-AIG01-009 · API-AIG-11 | FileInspector.inspect | ST-AIG01-009-BE-02 | AC-SEC-PADM-12-07 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-AIG01-006 · API-AIG-06, API-AIG-07 | AuditWriter.write | ST-AIG01-006-BE-02 | AC-SEC-AIG-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-AIG01-004 · API-AIG-01, API-AIG-02 | AuditWriter.write | ST-AIG01-004-BE-02 | AC-SEC-PADM-10-03 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-AIG01-007 · API-AIG-08, API-AIG-09 | AuditWriter.write | ST-AIG01-007-BE-02 | AC-SEC-PADM-11-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-AIG01-009 · API-AIG-11 | AuditWriter.write | ST-AIG01-009-BE-02 | AC-SEC-PADM-12-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showin... | US-AIG01-004 · API-AIG-01, API-AIG-02 | OutboundClient.call | ST-AIG01-004-BE-02 | AC-SEC-PADM-10-05 | Reuse OutboundClient (LLD of EPIC-PLT-00) |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | AI guard, outside-call client | Built before this epic in the build order | Baseline merged in sprint 1 |
| AI service providers and local models | EXTERNAL-CONFIRMED | - | Provider adapters behind llm_runtime; provider choice open (Q-005) | Real service or the test-data scripts | Provider chosen with the customer |
| Usage metering (AI cost per tenant) | INTERNAL-CONFIRMED | EPIC-USG-01 | Usage record per AI call | Fake or in-memory stand-in behind the same interface | Usage epic written |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-INS-01 | AI gateway (model calls and prompts) (INTERNAL-CONFIRMED) | Model gateway port; prompt library |
| EPIC-RDX-01 | AI gateway (model calls and prompts) (INTERNAL-CONFIRMED) | Model gateway port; prompt library |
| EPIC-SRC-01 | AI gateway (model calls and prompts) (INTERNAL-CONFIRMED) | Model gateway port; prompt library |
| EPIC-STR-01 | AI gateway (model calls and prompts) (INTERNAL-CONFIRMED) | Model gateway port; prompt library |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-AIG01-004 - Multi-provider support: server rules | Owns the contracts the screens use |
| 2 | US-AIG01-005 - On-premise / private models: platform rules | Platform rules, no route of its own |
| 3 | US-AIG01-006 - Model routing & fallback: server rules | Owns the contracts the screens use |
| 4 | US-AIG01-007 - Prompt library & versioning: server rules | Owns the contracts the screens use |
| 5 | US-AIG01-008 - Structured output enforcement: platform rules | Platform rules, no route of its own |
| 6 | US-AIG01-009 - Token & cost tracking: server rules | Owns the contracts the screens use |
| 7 | US-AIG01-010 - Caching: platform rules | Platform rules, no route of its own |
| 8 | US-AIG01-011 - Evaluation & quality benchmarks: server rules | Owns the contracts the screens use |
| 9 | US-AIG01-012 - Guardrails: server rules | Owns the contracts the screens use |
| 10 | US-AIG01-001 - AI Providers and Routing screen | Uses the contracts built before |
| 11 | US-AIG01-002 - Prompt Library screen | Uses the contracts built before |
| 12 | US-AIG01-003 - AI Cost, Cache and Quality screen | Uses the contracts built before |
| 13 | US-AIG01-013 - Check access, input limits and audit of ai providers, routing, prompts, cost and quality end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 46 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 22 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 24 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 32 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 40 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 19 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W26, W27, W34 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| PADM-10 Providers | Which providers and models first? (CQ-10) | Customer (KCHSL) |
| PADM-10 | The first providers and models are not agreed. | Product owner and KCHSL |
| PADM-10 | Not drawn: Fall-back order | Product owner |
| PADM-11 Approval | Who approves a new prompt version? (CQ-11) | Customer (KCHSL) |
| PADM-11 | The approver is not agreed. | Product owner and KCHSL |
| PADM-11 | Not drawn: Test documents | Product owner |
| PADM-12 Price tables | Which price tables are used for cost? (CQ-12) | Customer (KCHSL) |
| PADM-12 | Prices and the quality bar are not agreed. | Product owner and KCHSL |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
## 13. Differences found while building

Each built story adds a section here: what was added or decided that the design above did not fix, and what was not built. Built on stand-ins: no real call to a model provider is made, and no real provider key is used.

### 13.1 Release R12, Sprint S21; 14 Dec 2026

Story US-AIG01-004 (multi-provider support, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Table `ai_providers` | New migration: name (unique), kind (cloud or local), connector, address, key reference, enabled, health and time, with database checks for kind, connector and a local address | AC-AIG-01, 03 |
| `ai-provider-rules.ts` | Connectors openai, anthropic, openai_compatible (more by plug-in); cloud needs a key and a public https address; local needs an address and may be private but not the machine itself or the metadata address; 50 providers at most | AC-AIG-01, AC-SEC-PADM-10-05 |
| MultiProviderSupportService | Platform administrator only; key stored in the key service and only its reference saved; a failed save withdraws the new key; a replaced or removed key is withdrawn after the save; idempotent and audited; the test asks the gateway port within a time limit and reports ok, unreachable or refused | AC-AIG-02, 03, AC-SEC-PADM-10-03, 04 |
| Routes and errors | `/api/v1/ai/providers` (GET, POST), `/{provider_id}` (PATCH, DELETE), `/{provider_id}/test` (POST); rights ai:read and ai:manage; PROVIDER_NOT_FOUND 404, PROVIDER_NAME_TAKEN 422, PROVIDER_LIMIT_REACHED 422 | API-AIG-01 to 05 |
| Not built here | Real provider call, tenant-held providers, routing protection | Gateway and routing stories |

### 13.2 Release R12, Sprint S22; 14 Dec 2026

Story US-AIG01-005 (on-premise and private models, platform rules) was built. The skeleton rules and policy files were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Setting `ai_private_models_only` | New tenant setting (yes or no, default no), kept with the limits of the settings row (no migration); shown as `settings.ai.private_models_only`; set and reset with the existing settings calls | AC-AIG-04 |
| `on-premise-private-models.policy.ts` | `decide` (a cloud provider is refused for a private-only tenant, a disabled one never allowed), `usable`, `lessCapable` (pictures, long documents, fixed result format, other languages) | AC-AIG-04, 05 |
| `on-premise-private-models.rules.ts` | Reads the setting each time, refuses with PRIVATE_MODELS_ONLY before any call, writes `ai.outside_call_refused`, fails closed on an unreadable setting or bad tenant id | AC-AIG-04, AC-SEC-PADM-10-01, 03 |
| Shared request validator | A field sent as null is refused with the field named (it used to pass through on optional fields) | AC-SEC-PLT-13 |
| Not built here | Callers of the gate, real model capabilities | Routing and gateway stories |

### 13.3 Release R13, Sprint S23; 14 Dec 2026

Story US-AIG01-006 (model routing and fall-back, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Table `ai_routing` | New migration: scope key (`platform` or the tenant), rules, time limit (5 to 120), forbidden providers, with checks on the scope, the limit and the list forms | AC-AIG-06, 07 |
| `ai-routing-rules.ts` | Rules by task and cost tier (each once), chain of 1 to 4 distinct providers with an optional model, 20 rules, a tenant list of 50; every problem names its exact field such as `rules[0].chain[1].provider_id` | AC-SEC-AIG-02 |
| ModelRoutingFallbackService | Platform administrator replaces the rules and the limit; tenant administrator replaces its forbidden list; every provider named must exist; the tenant view marks usable steps and rules with none; audited and idempotent | AC-AIG-07, AC-SEC-AIG-01, 04 |
| `ModelRouter` | Library: resolves the usable chain (forbidden, disabled and, for private-only tenants, cloud providers are skipped with no call), tries each within the limit, falls back on a failure or a delay, records the answering provider and model | AC-AIG-04, 06 |
| Routes and rights | `GET` and `PUT /api/v1/ai/routing`; rights routing:read and routing:write for both administrators | API-AIG-06, 07 |
| Not built here | The gateway service that uses the router, the model catalogue | Gateway and catalogue stories |

### 13.4 Release R13, Sprint S24; 14 Dec 2026

Story US-AIG01-007 (prompt library and versioning, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Table `prompts` | New migration: one row per version with scope key, slot (task and document type), version, state, unique active slot, with checks on state, version, scope and text length | AC-AIG-08 |
| `prompt-rules.ts` | Task from the routing list, optional document type, text 10 to 20,000 characters with no control characters, unknown or null fields refused with exact field names | AC-SEC-AIG-02 |
| PromptLibraryVersioningService | New version = next number of the slot as draft; approving makes it active and retires the previous one in one transaction; an earlier version approved again is the switch back; tenant scope only; audited without the text; idempotent | AC-AIG-08, AC-SEC-AIG-01, 04 |
| `resolveActivePrompt` | Tenant override, else platform prompt for the document type, else platform prompt for the task; returns the version so a result can record it | AC-AIG-08 |
| Routes and rights | `GET` and `POST /api/v1/ai/prompts`, `POST /api/v1/ai/prompts/{prompt_id}/approve`; rights prompts:read and prompts:write for both administrators | API-AIG-08 to 10 |
| Not built here | The gateway that uses the prompt and records its version on each result | Gateway story |

### 13.5 Release R14, Sprint S25; 14 Dec 2026

Story US-AIG01-008 (structured output enforcement, platform rules) was built. The skeleton files for the rules and the policy were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| `structured-output-rules.ts` | A small structure language, a structure for each of the five tasks, a reader that accepts one JSON object (one fenced block allowed), and a checker whose problems name the path and the rule, never the value | AC-AIG-09 |
| StructuredOutputEnforcementPolicy | Judges an answer, decides accept, repair or fail from the repairs done and the limit, and writes the repair note from paths and rules only | AC-AIG-09, AC-AIG-10 |
| StructuredOutputEnforcementRules | Loop: ask, check, repair up to the limit; a failed model call counts as a wrong answer; a failed result has no value; audits `ai.structure_repaired` and `ai.structure_failed` without the answer | AC-AIG-10, AC-AIG-11 |
| Not built here | Python gateway step, structures editable by the platform administrator | Gateway story |

### 13.6 Release R14, Sprint S26; 14 Dec 2026

Story US-AIG01-009 (token and cost tracking, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Tables `price_tables`, `ai_calls` | New migration: a price with its start date per provider and model; one call per tenant and request with tokens, cost in micro-units, priced and cached marks; checks on prices, tokens and cost | AC-AIG-12 |
| `ai-cost-rules.ts` | Cost in whole numbers (BigInt, half up), query with real calendar days and a range of at most a year, call and price records checked, amounts shown as text with six decimals | AC-SEC-PADM-12-03 |
| TokenCostTrackingService | `getAiCost` (platform administrator only; totals and groups or calls), `recordCall` (price at the call time, once per request, cost to usage metering, a metering failure keeps the record), `addPrice` (history kept, provider must exist, audited) | AC-AIG-12, 13, AC-SEC-PADM-12-01, 04 |
| Route and rights | `GET /api/v1/ai/cost`; right ai:read | API-AIG-11 |
| Not built here | The gateway that records calls, the usage module, a route to maintain prices | Gateway and USG stories |

### 13.7 Release R15, Sprint S27; 14 Dec 2026

Story US-AIG01-010 (caching, platform rules) was built. The skeleton files for the rules and the policy were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Table `ai_cache` | New migration: one entry per tenant and key (64-character hash), result, hit count, end of life; removed with the tenant | AC-AIG-14, 15 |
| Setting `ai_cache_hours` | New tenant setting (0 to 720, default 24, 0 = off), read each time from the tenant own setting | AC-AIG-15 |
| `ai-cache-rules.ts` | Key = SHA-256 of tenant, task, prompt, prompt version, model and input; end-of-life and size helpers | AC-AIG-14, 15 |
| CachingPolicy | Reuse only for the same tenant, while alive and while reuse is on; limits the period; stores only a non-empty result up to 1 MB | AC-AIG-14, 15 |
| CachingRules | Look up, compute and keep, mark reused results `cached`; expired entries removed when met; an unreadable setting switches reuse off; `purgeExpired` | AC-AIG-14, 15, 16 |
| Not built here | Python gateway step, scheduled purge | Gateway and OPX |

### 13.8 Release R15, Sprint S28; 14 Dec 2026

Story US-AIG01-011 (evaluation and quality benchmarks, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Tables `golden_sets`, `golden_runs` | New migration: sets by owner with unique names, items and the last-run summary; runs with state (queued, completed, failed), accuracy in thousandths, per-document results; checks on scope, state, accuracy and target | AC-AIG-17, 19 |
| `evaluation-rules.ts` | Set body with 1 to 100 test documents, run target (a prompt version, or a provider with a model), scoring of expected values by path in whole thousandths, comparison with the earlier run | AC-AIG-17, 18, AC-SEC-AIG-02 |
| EvaluationQualityBenchmarksService | List, create (limits, unique name, idempotent, audited), run (owner only, one open run, prompt and provider checked, private-only gate), `completeRun` and `failRun` for the gateway; outcome and set summary saved in one transaction | AC-AIG-17, 18, 19, AC-SEC-AIG-01, 04 |
| Routes and rights | `GET` and `POST /api/v1/ai/golden-sets`, `POST /api/v1/ai/golden-sets/{golden_set_id}/runs` (202); rights golden:read and golden:write | API-AIG-12 to 14 |
| Not built here | The gateway that runs the documents, the job route, the Python step | Gateway and PIP |

### 13.9 Release R16, Sprint S29; 14 Dec 2026

Story US-AIG01-012 (guardrails, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Table `guardrail_settings` | New migration: one row for the platform and one per tenant; filter rules, masking switch and kinds, action for hidden instructions; checks on scope, action and list shape | AC-AIG-20, 21 |
| `guardrail-rules.ts` | Body checks, replace-what-is-named change, masking on needs a kind, the platform floor combined with a tenant (block beats flag) | AC-AIG-20, 21, AC-SEC-AIG-02 |
| GuardrailsPolicy | Masks phone, e-mail, card (check digit) and national identity numbers; finds hidden-instruction sentences; filters four kinds; decides allowed, masked, flagged or blocked; no text on a block | AC-AIG-20, 21, 22 |
| GuardrailsService | Get and set (floor or tenant, idempotent, audited, all or nothing), `checkText` for the gateway with an audit entry of kinds and counts only | AC-AIG-20, 21, 22, AC-SEC-AIG-01, 04 |
| Routes and rights | `GET` and `PUT /api/v1/ai/guardrails`; rights guardrails:read and guardrails:write | API-AIG-15, 16 |
| Not built here | The gateway that calls `checkText`, the Python step, the review queue | Gateway and REV |

### 13.10 Release R16, Sprint S30; 14 Dec 2026

Story US-AIG01-013 (the epic security pack) was built as tests only. The skeleton `tests/security/aig/test_security.py` in the pseudo-code mirror is kept as the design; the built pack is in the repository `tests/` folder as `test_aig_security.py`.

| Where | Added or decided | Why |
|---|---|---|
| `tests/security/aig/test_aig_security.py` | One parametrised sweep over 16 operations for each caller type plus input, key, size and error-shape cases and one journey | AC-SEC-AIG-01 to 04 |
| Skipped cases | 429 and audit read-back, each with a named owner | Pending since the TEN pack |
| Not built here | The AI gateway service that joins router, cache, guardrails, structured output and cost for each request | Gateway story |
