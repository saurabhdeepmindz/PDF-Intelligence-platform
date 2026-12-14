# LLD - EPIC-PIP-01 Pipelines, profiles, jobs and processing logs

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-PIP-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-PIP-01 Pipelines, profiles, jobs and processing logs |
| Module | M018 Workflow & Pipeline Orchestration |
| Stories | 13 (4 Frontend, 8 Backend, 1 Integration) |
| Contracts owned | 12 |
| Screens | PADM-13, PADM-14, TADM-13, TADM-14 |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 61 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Front-end feature `frontend/src/features/pipelines` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| Python library `ai/libs/pipelines` | Domain | Does not exist yet: create | works through platform_client only |
| Python library `ai/libs/pipeline` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/queues` | Domain | Exists from the scaffold: extend | works through platform_client only |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `IdempotencyInterceptor` - Return the first result for a repeated request | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` |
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
| US-PIP01-001 | none directly | none directly | Data comes through the contracts the screen uses |
| US-PIP01-002 | none directly | none directly | Data comes through the contracts the screen uses |
| US-PIP01-003 | none directly | none directly | Data comes through the contracts the screen uses |
| US-PIP01-004 | none directly | none directly | Data comes through the contracts the screen uses |
| US-PIP01-005 | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | Every row carries the tenant identifier; changes in one transaction |
| US-PIP01-006 | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | Every row carries the tenant identifier; changes in one transaction |
| US-PIP01-007 | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | none | Every row carries the tenant identifier; changes in one transaction |
| US-PIP01-008 | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | Every row carries the tenant identifier; changes in one transaction |
| US-PIP01-009 | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | Every row carries the tenant identifier; changes in one transaction |
| US-PIP01-010 | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | Every row carries the tenant identifier; changes in one transaction |
| US-PIP01-011 | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | Every row carries the tenant identifier; changes in one transaction |
| US-PIP01-012 | `pipelines`, `profiles`, `jobs`, `job_steps`, `job_logs` | none | Every row carries the tenant identifier; changes in one transaction |
| US-PIP01-013 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-PIP01-001 - Pipelines and Profiles screen (Frontend)

Contracts: owns none; uses API-PIP-01, API-PIP-02, API-PIP-04, API-PIP-03, API-PIP-07, API-PIP-08. Screens: PADM-13.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | `PipelinesAndProfilesPage`: render(), handleReadyMadePipelines(), handleMyPipelines(), handleAddAStep(), handleInvalidPipeline(), handleRoutingRules(), renderRefusal(), maskSecret(), showLockedState() | US-PIP01-001 | API-PIP-01, API-PIP-02, API-PIP-04, API-PIP-03, API-PIP-07, API-PIP-08 | ST-PIP01-001-FE-01 |
| frontend/src/features/pipelines/hooks/usePipelinesAndProfiles.ts | `usePipelinesAndProfiles`: load(), submit(), reset() | US-PIP01-001 | API-PIP-01, API-PIP-02, API-PIP-04, API-PIP-03, API-PIP-07, API-PIP-08 | ST-PIP01-001-FE-02 |
| frontend/src/features/pipelines/services/pipelinesandprofiles.service.ts | `PipelinesAndProfilesService`: one method per contract used (listPipelines, getPipeline, configurePipeline, copyPipeline, getRoutingRules, setRoutingRules) | US-PIP01-001 | API-PIP-01, API-PIP-02, API-PIP-04, API-PIP-03, API-PIP-07, API-PIP-08 | ST-PIP01-001-FE-03 |
| frontend/src/features/pipelines/schemas/pipelinesandprofiles.schema.ts | `PipelinesAndProfilesSchema`: comfort checks of the fields (the server decides) | US-PIP01-001 | - | ST-PIP01-001-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PipelinesAndProfilesPage.render | Draw the states of the HF page (HF-PADM-13-pipelines-and-profiles.html states: Ready-made, Edit a ready-made pipeline, My pipeline (tenant, read only), Invalid pipeline, Routing rules, Step options); show only what the role may see | usePipelinesAndProfiles.load |
| PipelinesAndProfilesPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| usePipelinesAndProfiles.submit | Check comfort rules, send once, disable the button until the answer, show the result | PipelinesAndProfilesService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as PipelinesAndProfilesPage
  participant H as usePipelinesAndProfiles
  participant A as PipelinesAndProfilesService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.2 US-PIP01-002 - Jobs and Logs screen (Frontend)

Contracts: owns none; uses API-JOB-01, API-JOB-02, API-JOB-05, API-JOB-04, API-JOB-03. Screens: PADM-14.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/pipelines/components/JobsAndLogsPage/JobsAndLogsPage.tsx | `JobsAndLogsPage`: render(), handleQueueFigures(), handleJobList(), handleReRun(), handleProcessingLog(), handleRetryAndFailureRule(), renderRefusal(), maskSecret(), showLockedState() | US-PIP01-002 | API-JOB-01, API-JOB-02, API-JOB-05, API-JOB-04, API-JOB-03 | ST-PIP01-002-FE-01 |
| frontend/src/features/pipelines/hooks/useJobsAndLogs.ts | `useJobsAndLogs`: load(), submit(), reset() | US-PIP01-002 | API-JOB-01, API-JOB-02, API-JOB-05, API-JOB-04, API-JOB-03 | ST-PIP01-002-FE-02 |
| frontend/src/features/pipelines/services/jobsandlogs.service.ts | `JobsAndLogsService`: one method per contract used (listJobs, getJob, cancelJob, listJobLogs, rerunJob) | US-PIP01-002 | API-JOB-01, API-JOB-02, API-JOB-05, API-JOB-04, API-JOB-03 | ST-PIP01-002-FE-03 |
| frontend/src/features/pipelines/schemas/jobsandlogs.schema.ts | `JobsAndLogsSchema`: comfort checks of the fields (the server decides) | US-PIP01-002 | - | ST-PIP01-002-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| JobsAndLogsPage.render | Draw the states of the HF page (HF-PADM-14-jobs-and-logs.html states: Jobs, Failed jobs, Processing log of a job, Re-run limit reached, Scheduled and off-peak jobs); show only what the role may see | useJobsAndLogs.load |
| JobsAndLogsPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useJobsAndLogs.submit | Check comfort rules, send once, disable the button until the answer, show the result | JobsAndLogsService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as JobsAndLogsPage
  participant H as useJobsAndLogs
  participant A as JobsAndLogsService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.3 US-PIP01-003 - Pipelines and Profiles screen (Frontend)

Contracts: owns none; uses API-PIP-01, API-PIP-02, API-PIP-04, API-PIP-03, API-PIP-07, API-PIP-08. Screens: TADM-13.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | `PipelinesAndProfilesPage`: render(), handleReadyMadePipelines(), handleMyPipelines(), handleAddAStep(), handleInvalidPipeline(), handleRoutingRules(), renderRefusal(), maskSecret(), showLockedState() | US-PIP01-003 | API-PIP-01, API-PIP-02, API-PIP-04, API-PIP-03, API-PIP-07, API-PIP-08 | ST-PIP01-003-FE-01 |
| frontend/src/features/pipelines/hooks/usePipelinesAndProfiles.ts | `usePipelinesAndProfiles`: load(), submit(), reset() | US-PIP01-003 | API-PIP-01, API-PIP-02, API-PIP-04, API-PIP-03, API-PIP-07, API-PIP-08 | ST-PIP01-003-FE-02 |
| frontend/src/features/pipelines/services/pipelinesandprofiles.service.ts | `PipelinesAndProfilesService`: one method per contract used (listPipelines, getPipeline, configurePipeline, copyPipeline, getRoutingRules, setRoutingRules) | US-PIP01-003 | API-PIP-01, API-PIP-02, API-PIP-04, API-PIP-03, API-PIP-07, API-PIP-08 | ST-PIP01-003-FE-03 |
| frontend/src/features/pipelines/schemas/pipelinesandprofiles.schema.ts | `PipelinesAndProfilesSchema`: comfort checks of the fields (the server decides) | US-PIP01-003 | - | ST-PIP01-003-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PipelinesAndProfilesPage.render | Draw the states of the HF page (HF-TADM-13-pipelines-and-profiles.html states: Ready-made, View a ready-made pipeline, Copy a ready-made pipeline, My pipeline, Invalid pipeline, Routing rules); show only what the role may see | usePipelinesAndProfiles.load |
| PipelinesAndProfilesPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| usePipelinesAndProfiles.submit | Check comfort rules, send once, disable the button until the answer, show the result | PipelinesAndProfilesService |

```mermaid
sequenceDiagram
  actor U as Tenant administrator
  participant P as PipelinesAndProfilesPage
  participant H as usePipelinesAndProfiles
  participant A as PipelinesAndProfilesService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.4 US-PIP01-004 - Jobs and Logs screen (Frontend)

Contracts: owns none; uses API-JOB-01, API-JOB-02, API-JOB-05, API-JOB-04, API-JOB-03. Screens: TADM-14.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/pipelines/components/JobsAndLogsPage/JobsAndLogsPage.tsx | `JobsAndLogsPage`: render(), handleQueueFigures(), handleJobList(), handleReRun(), handleProcessingLog(), handleRetryAndFailureRule(), renderRefusal(), maskSecret(), showLockedState() | US-PIP01-004 | API-JOB-01, API-JOB-02, API-JOB-05, API-JOB-04, API-JOB-03 | ST-PIP01-004-FE-01 |
| frontend/src/features/pipelines/hooks/useJobsAndLogs.ts | `useJobsAndLogs`: load(), submit(), reset() | US-PIP01-004 | API-JOB-01, API-JOB-02, API-JOB-05, API-JOB-04, API-JOB-03 | ST-PIP01-004-FE-02 |
| frontend/src/features/pipelines/services/jobsandlogs.service.ts | `JobsAndLogsService`: one method per contract used (listJobs, getJob, cancelJob, listJobLogs, rerunJob) | US-PIP01-004 | API-JOB-01, API-JOB-02, API-JOB-05, API-JOB-04, API-JOB-03 | ST-PIP01-004-FE-03 |
| frontend/src/features/pipelines/schemas/jobsandlogs.schema.ts | `JobsAndLogsSchema`: comfort checks of the fields (the server decides) | US-PIP01-004 | - | ST-PIP01-004-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| JobsAndLogsPage.render | Draw the states of the HF page (HF-TADM-14-jobs-and-logs.html states: Jobs, Failed jobs, Processing log of a job, Re-run limit reached, Scheduled and off-peak jobs); show only what the role may see | useJobsAndLogs.load |
| JobsAndLogsPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useJobsAndLogs.submit | Check comfort rules, send once, disable the button until the answer, show the result | JobsAndLogsService |

```mermaid
sequenceDiagram
  actor U as Tenant administrator
  participant P as JobsAndLogsPage
  participant H as useJobsAndLogs
  participant A as JobsAndLogsService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.5 US-PIP01-005 - Predefined pipelines: server rules (Backend)

Contracts: owns API-PIP-01, API-PIP-02, API-PIP-05; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/predefined-pipelines.controller.ts | `PredefinedPipelinesController`: listPipelines(), getPipeline(), runPipeline() | US-PIP01-005 | API-PIP-01, API-PIP-02, API-PIP-05 | ST-PIP01-005-BE-01 |
| backend/libs/tenancy/src/services/predefined-pipelines.service.ts | `PredefinedPipelinesService`: listPipelines(), getPipeline(), runPipeline() | US-PIP01-005 | API-PIP-01, API-PIP-02, API-PIP-05 | ST-PIP01-005-BE-02 |
| backend/libs/tenancy/src/repositories/predefined-pipelines/contract.ts, database.ts, index.ts | `PredefinedPipelinesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-PIP01-005 | - | ST-PIP01-005-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/predefined-pipelines.dto.ts | `PredefinedPipelinesDto`: one request and one response shape per contract | US-PIP01-005 | API-PIP-01, API-PIP-02, API-PIP-05 | ST-PIP01-005-BE-04 |
| {blue}ai/libs/pipeline/predefined_pipelines_step.py{/blue} | {blue}`PredefinedPipelinesStep`: run() (works through platform_client; never touches the database){/blue} | US-PIP01-005 | - | ST-PIP01-005-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PredefinedPipelinesService.listPipelines | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, PredefinedPipelinesRepository.list |
| PredefinedPipelinesService.getPipeline | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, PredefinedPipelinesRepository.list |
| PredefinedPipelinesService.runPipeline | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PredefinedPipelinesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as PredefinedPipelinesController
  participant G as AccessGuard
  participant S as PredefinedPipelinesService
  participant R as PredefinedPipelinesRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/pipelines
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listPipelines
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.6 US-PIP01-006 - Configurable pipelines: server rules (Backend)

Contracts: owns API-PIP-04, API-PIP-03; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/configurable-pipelines.controller.ts | `ConfigurablePipelinesController`: configurePipeline(), copyPipeline() | US-PIP01-006 | API-PIP-04, API-PIP-03 | ST-PIP01-006-BE-01 |
| backend/libs/tenancy/src/services/configurable-pipelines.service.ts | `ConfigurablePipelinesService`: configurePipeline(), copyPipeline() | US-PIP01-006 | API-PIP-04, API-PIP-03 | ST-PIP01-006-BE-02 |
| backend/libs/tenancy/src/repositories/configurable-pipelines/contract.ts, database.ts, index.ts | `ConfigurablePipelinesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-PIP01-006 | - | ST-PIP01-006-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/configurable-pipelines.dto.ts | `ConfigurablePipelinesDto`: one request and one response shape per contract | US-PIP01-006 | API-PIP-04, API-PIP-03 | ST-PIP01-006-BE-04 |
| {blue}ai/libs/queues/configurable_pipelines_step.py{/blue} | {blue}`ConfigurablePipelinesStep`: run() (works through platform_client; never touches the database){/blue} | US-PIP01-006 | - | ST-PIP01-006-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ConfigurablePipelinesService.configurePipeline | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ConfigurablePipelinesRepository.save, AuditWriter.write |
| ConfigurablePipelinesService.copyPipeline | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ConfigurablePipelinesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ConfigurablePipelinesController
  participant G as AccessGuard
  participant S as ConfigurablePipelinesService
  participant R as ConfigurablePipelinesRepository
  participant A as AuditWriter
  C->>K: PUT /api/v1/pipelines/{pipeline_id}
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: configurePipeline
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.7 US-PIP01-007 - Asynchronous job processing: server rules (Backend)

Contracts: owns API-JOB-01, API-JOB-02; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/asynchronous-job-processing.controller.ts | `AsynchronousJobProcessingController`: listJobs(), getJob() | US-PIP01-007 | API-JOB-01, API-JOB-02 | ST-PIP01-007-BE-01 |
| backend/libs/tenancy/src/services/asynchronous-job-processing.service.ts | `AsynchronousJobProcessingService`: listJobs(), getJob() | US-PIP01-007 | API-JOB-01, API-JOB-02 | ST-PIP01-007-BE-02 |
| backend/libs/tenancy/src/repositories/asynchronous-job-processing/contract.ts, database.ts, index.ts | `AsynchronousJobProcessingRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-PIP01-007 | - | ST-PIP01-007-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/asynchronous-job-processing.dto.ts | `AsynchronousJobProcessingDto`: one request and one response shape per contract | US-PIP01-007 | API-JOB-01, API-JOB-02 | ST-PIP01-007-BE-04 |
| {blue}ai/libs/pipelines/asynchronous_job_processing_step.py{/blue} | {blue}`AsynchronousJobProcessingStep`: run() (works through platform_client; never touches the database){/blue} | US-PIP01-007 | - | ST-PIP01-007-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AsynchronousJobProcessingService.listJobs | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, AsynchronousJobProcessingRepository.list |
| AsynchronousJobProcessingService.getJob | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, AsynchronousJobProcessingRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as AsynchronousJobProcessingController
  participant G as AccessGuard
  participant S as AsynchronousJobProcessingService
  participant R as AsynchronousJobProcessingRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/jobs
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listJobs
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.8 US-PIP01-008 - Error handling & retry: server rules (Backend)

Contracts: owns API-JOB-03; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/error-handling-retry.controller.ts | `ErrorHandlingRetryController`: rerunJob() | US-PIP01-008 | API-JOB-03 | ST-PIP01-008-BE-01 |
| backend/libs/tenancy/src/services/error-handling-retry.service.ts | `ErrorHandlingRetryService`: rerunJob() | US-PIP01-008 | API-JOB-03 | ST-PIP01-008-BE-02 |
| backend/libs/tenancy/src/repositories/error-handling-retry/contract.ts, database.ts, index.ts | `ErrorHandlingRetryRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-PIP01-008 | - | ST-PIP01-008-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/error-handling-retry.dto.ts | `ErrorHandlingRetryDto`: one request and one response shape per contract | US-PIP01-008 | API-JOB-03 | ST-PIP01-008-BE-04 |
| {blue}ai/libs/pipeline/error_handling_retry_step.py{/blue} | {blue}`ErrorHandlingRetryStep`: run() (works through platform_client; never touches the database){/blue} | US-PIP01-008 | - | ST-PIP01-008-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ErrorHandlingRetryService.rerunJob | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ErrorHandlingRetryRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ErrorHandlingRetryController
  participant G as AccessGuard
  participant S as ErrorHandlingRetryService
  participant R as ErrorHandlingRetryRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/jobs/{job_id}/rerun
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: rerunJob
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.9 US-PIP01-009 - Priority & scheduling: server rules (Backend)

Contracts: owns API-JOB-05; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/priority-scheduling.controller.ts | `PrioritySchedulingController`: cancelJob() | US-PIP01-009 | API-JOB-05 | ST-PIP01-009-BE-01 |
| backend/libs/tenancy/src/services/priority-scheduling.service.ts | `PrioritySchedulingService`: cancelJob() | US-PIP01-009 | API-JOB-05 | ST-PIP01-009-BE-02 |
| backend/libs/tenancy/src/repositories/priority-scheduling/contract.ts, database.ts, index.ts | `PrioritySchedulingRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-PIP01-009 | - | ST-PIP01-009-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/priority-scheduling.dto.ts | `PrioritySchedulingDto`: one request and one response shape per contract | US-PIP01-009 | API-JOB-05 | ST-PIP01-009-BE-04 |
| {blue}ai/libs/queues/priority_scheduling_step.py{/blue} | {blue}`PrioritySchedulingStep`: run() (works through platform_client; never touches the database){/blue} | US-PIP01-009 | - | ST-PIP01-009-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PrioritySchedulingService.cancelJob | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PrioritySchedulingRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as PrioritySchedulingController
  participant G as AccessGuard
  participant S as PrioritySchedulingService
  participant R as PrioritySchedulingRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/jobs/{job_id}/cancel
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: cancelJob
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.10 US-PIP01-010 - Custom steps / plug-ins: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/custom-steps-plug-ins.rules.ts | `CustomStepsPlugInsRules`: one method per requirement of the story (see the steps table) | US-PIP01-010 | - | ST-PIP01-010-BE-01 |
| backend/libs/tenancy/src/policies/custom-steps-plug-ins.policy.ts | `CustomStepsPlugInsPolicy`: the decision of each rule, no I/O | US-PIP01-010 | - | ST-PIP01-010-BE-02 |
| {blue}ai/libs/pipelines/custom_steps_plug_ins_step.py{/blue} | {blue}`CustomStepsPlugInsStep`: run() (works through platform_client; never touches the database){/blue} | US-PIP01-010 | - | ST-PIP01-010-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| CustomStepsPlugInsRules.checkFR140_1 | Apply requirement FR-140.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CustomStepsPlugInsRules.checkFR140_2 | Apply requirement FR-140.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CustomStepsPlugInsRules.checkFR140_3 | Apply requirement FR-140.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CustomStepsPlugInsRules.checkFR140_4 | Apply requirement FR-140.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CustomStepsPlugInsRules.checkFR140_5 | Apply requirement FR-140.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as CustomStepsPlugInsRules
  participant P as CustomStepsPlugInsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.11 US-PIP01-011 - Conditional routing: server rules (Backend)

Contracts: owns API-PIP-07, API-PIP-08; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/conditional-routing.controller.ts | `ConditionalRoutingController`: getRoutingRules(), setRoutingRules() | US-PIP01-011 | API-PIP-07, API-PIP-08 | ST-PIP01-011-BE-01 |
| backend/libs/tenancy/src/services/conditional-routing.service.ts | `ConditionalRoutingService`: getRoutingRules(), setRoutingRules() | US-PIP01-011 | API-PIP-07, API-PIP-08 | ST-PIP01-011-BE-02 |
| backend/libs/tenancy/src/repositories/conditional-routing/contract.ts, database.ts, index.ts | `ConditionalRoutingRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-PIP01-011 | - | ST-PIP01-011-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/conditional-routing.dto.ts | `ConditionalRoutingDto`: one request and one response shape per contract | US-PIP01-011 | API-PIP-07, API-PIP-08 | ST-PIP01-011-BE-04 |
| {blue}ai/libs/pipeline/conditional_routing_step.py{/blue} | {blue}`ConditionalRoutingStep`: run() (works through platform_client; never touches the database){/blue} | US-PIP01-011 | - | ST-PIP01-011-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ConditionalRoutingService.getRoutingRules | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, ConditionalRoutingRepository.list |
| ConditionalRoutingService.setRoutingRules | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ConditionalRoutingRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ConditionalRoutingController
  participant G as AccessGuard
  participant S as ConditionalRoutingService
  participant R as ConditionalRoutingRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/pipelines/{pipeline_id}/routing-rules
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getRoutingRules
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.12 US-PIP01-012 - Processing logs: server rules (Backend)

Contracts: owns API-JOB-04; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/processing-logs.controller.ts | `ProcessingLogsController`: listJobLogs() | US-PIP01-012 | API-JOB-04 | ST-PIP01-012-BE-01 |
| backend/libs/tenancy/src/services/processing-logs.service.ts | `ProcessingLogsService`: listJobLogs() | US-PIP01-012 | API-JOB-04 | ST-PIP01-012-BE-02 |
| backend/libs/tenancy/src/repositories/processing-logs/contract.ts, database.ts, index.ts | `ProcessingLogsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-PIP01-012 | - | ST-PIP01-012-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/processing-logs.dto.ts | `ProcessingLogsDto`: one request and one response shape per contract | US-PIP01-012 | API-JOB-04 | ST-PIP01-012-BE-04 |
| {blue}ai/libs/queues/processing_logs_step.py{/blue} | {blue}`ProcessingLogsStep`: run() (works through platform_client; never touches the database){/blue} | US-PIP01-012 | - | ST-PIP01-012-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ProcessingLogsService.listJobLogs | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, ProcessingLogsRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ProcessingLogsController
  participant G as AccessGuard
  participant S as ProcessingLogsService
  participant R as ProcessingLogsRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/jobs/{job_id}/logs
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listJobLogs
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.13 US-PIP01-013 - Check access, input limits and audit of pipelines, profiles, jobs and processing logs end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/pip/test_security.py | `PIPSecurityPack`: runs the security cases against every operation of the epic | US-PIP01-013 | all of the epic | ST-PIP01-013-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PIPSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-JOB-01 | listJobs | GET /api/v1/jobs | US-PIP01-007 | US-PIP01-002, US-PIP01-004 |
| API-JOB-02 | getJob | GET /api/v1/jobs/{job_id} | US-PIP01-007 | US-PIP01-002, US-PIP01-004 |
| API-JOB-05 | cancelJob | POST /api/v1/jobs/{job_id}/cancel | US-PIP01-009 | US-PIP01-002, US-PIP01-004 |
| API-JOB-04 | listJobLogs | GET /api/v1/jobs/{job_id}/logs | US-PIP01-012 | US-PIP01-002, US-PIP01-004 |
| API-JOB-03 | rerunJob | POST /api/v1/jobs/{job_id}/rerun | US-PIP01-008 | US-PIP01-002, US-PIP01-004 |
| API-PIP-01 | listPipelines | GET /api/v1/pipelines | US-PIP01-005 | US-PIP01-001, US-PIP01-003 |
| API-PIP-02 | getPipeline | GET /api/v1/pipelines/{pipeline_id} | US-PIP01-005 | US-PIP01-001, US-PIP01-003 |
| API-PIP-04 | configurePipeline | PUT /api/v1/pipelines/{pipeline_id} | US-PIP01-006 | US-PIP01-001, US-PIP01-003 |
| API-PIP-03 | copyPipeline | POST /api/v1/pipelines/{pipeline_id}/copy | US-PIP01-006 | US-PIP01-001, US-PIP01-003 |
| API-PIP-07 | getRoutingRules | GET /api/v1/pipelines/{pipeline_id}/routing-rules | US-PIP01-011 | US-PIP01-001, US-PIP01-003 |
| API-PIP-08 | setRoutingRules | PUT /api/v1/pipelines/{pipeline_id}/routing-rules | US-PIP01-011 | US-PIP01-001, US-PIP01-003 |
| API-PIP-05 | runPipeline | POST /api/v1/pipelines/{pipeline_id}/runs | US-PIP01-005 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ope... | US-PIP01-005 · API-PIP-01, API-PIP-02 | AccessGuard.canActivate | ST-PIP01-005-BE-01 | AC-SEC-PADM-13-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-PIP01-005 · API-PIP-01, API-PIP-02 | TenantScopeFilter.apply | ST-PIP01-005-BE-01 | AC-SEC-PADM-13-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ope... | US-PIP01-007 · API-JOB-01, API-JOB-02 | AccessGuard.canActivate | ST-PIP01-007-BE-01 | AC-SEC-PADM-14-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-PIP01-007 · API-JOB-01, API-JOB-02 | TenantScopeFilter.apply | ST-PIP01-007-BE-01 | AC-SEC-PADM-14-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-PIP01-006 · API-PIP-04, API-PIP-03 | AccessGuard.canActivate | ST-PIP01-006-BE-01 | AC-SEC-PIP-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ope... | US-PIP01-005 · API-PIP-01, API-PIP-02 | AccessGuard.canActivate | ST-PIP01-005-BE-01 | AC-SEC-TADM-13-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-PIP01-005 · API-PIP-01, API-PIP-02 | TenantScopeFilter.apply | ST-PIP01-005-BE-01 | AC-SEC-TADM-13-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ope... | US-PIP01-007 · API-JOB-01, API-JOB-02 | AccessGuard.canActivate | ST-PIP01-007-BE-01 | AC-SEC-TADM-14-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-PIP01-007 · API-JOB-01, API-JOB-02 | TenantScopeFilter.apply | ST-PIP01-007-BE-01 | AC-SEC-TADM-14-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-PIP01-005 · API-PIP-01, API-PIP-02 | RequestValidator.validate | ST-PIP01-005-BE-02 | AC-SEC-PADM-13-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-PIP01-007 · API-JOB-01, API-JOB-02 | RequestValidator.validate | ST-PIP01-007-BE-02 | AC-SEC-PADM-14-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-PIP01-006 · API-PIP-04, API-PIP-03 | RequestValidator.validate | ST-PIP01-006-BE-02 | AC-SEC-PIP-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-PIP01-005 · API-PIP-01, API-PIP-02 | RequestValidator.validate | ST-PIP01-005-BE-02 | AC-SEC-TADM-13-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-PIP01-007 · API-JOB-01, API-JOB-02 | RequestValidator.validate | ST-PIP01-007-BE-02 | AC-SEC-TADM-14-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-PIP01-005 · API-PIP-01, API-PIP-02 | IdempotencyInterceptor.intercept | ST-PIP01-005-BE-02 | AC-SEC-PADM-13-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-PIP01-006 · API-PIP-04, API-PIP-03 | RateLimiter.check | ST-PIP01-006-BE-02 | AC-SEC-PIP-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-PIP01-005 · API-PIP-01, API-PIP-02 | IdempotencyInterceptor.intercept | ST-PIP01-005-BE-02 | AC-SEC-TADM-13-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-PIP01-005 · API-PIP-01, API-PIP-02 | AuditWriter.write | ST-PIP01-005-BE-02 | AC-SEC-PADM-13-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-PIP01-006 · API-PIP-04, API-PIP-03 | AuditWriter.write | ST-PIP01-006-BE-02 | AC-SEC-PIP-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-PIP01-005 · API-PIP-01, API-PIP-02 | AuditWriter.write | ST-PIP01-005-BE-02 | AC-SEC-TADM-13-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Processing modules (steps a pipeline runs) | INTERNAL-CONFIRMED | EPIC-ING-01 to EPIC-RDX-01 (batch 2) | Step contract in the pipeline library | Fake or in-memory stand-in behind the same interface | Batch 2 epics written |
| Message broker | EXTERNAL-CONFIRMED | - | Queue contracts in libs/queues | Real service or the test-data scripts | Broker chosen in the deployment epic |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-ADM-01 | Jobs, usage and audit figures on the dashboards (INTERNAL-CONFIRMED) | Summary reads |
| EPIC-EXT-01 | Pipeline runner (runs this step) (INTERNAL-CONFIRMED) | Step contract in the pipeline library |
| EPIC-GEN-01 | Pipeline runner (runs this step) (INTERNAL-CONFIRMED) | Step contract in the pipeline library |
| EPIC-OPS-01 | Pipeline runner (runs this step) (INTERNAL-CONFIRMED) | Step contract in the pipeline library |
| EPIC-RCH-01 | Pipeline runner (runs this step) (INTERNAL-CONFIRMED) | Step contract in the pipeline library |
| EPIC-STR-01 | Pipeline runner (runs this step) (INTERNAL-CONFIRMED) | Step contract in the pipeline library |
| EPIC-VAL-01 | Pipeline runner (runs this step) (INTERNAL-CONFIRMED) | Step contract in the pipeline library |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-PIP01-005 - Predefined pipelines: server rules | Owns the contracts the screens use |
| 2 | US-PIP01-006 - Configurable pipelines: server rules | Owns the contracts the screens use |
| 3 | US-PIP01-007 - Asynchronous job processing: server rules | Owns the contracts the screens use |
| 4 | US-PIP01-008 - Error handling & retry: server rules | Owns the contracts the screens use |
| 5 | US-PIP01-009 - Priority & scheduling: server rules | Owns the contracts the screens use |
| 6 | US-PIP01-010 - Custom steps / plug-ins: platform rules | Platform rules, no route of its own |
| 7 | US-PIP01-011 - Conditional routing: server rules | Owns the contracts the screens use |
| 8 | US-PIP01-012 - Processing logs: server rules | Owns the contracts the screens use |
| 9 | US-PIP01-001 - Pipelines and Profiles screen | Uses the contracts built before |
| 10 | US-PIP01-002 - Jobs and Logs screen | Uses the contracts built before |
| 11 | US-PIP01-003 - Pipelines and Profiles screen | Uses the contracts built before |
| 12 | US-PIP01-004 - Jobs and Logs screen | Uses the contracts built before |
| 13 | US-PIP01-013 - Check access, input limits and audit of pipelines, profiles, jobs and processing logs end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 57 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 26 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 31 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 34 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 48 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 29 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W19, W20 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| PADM-13 Ready-made pipelines | Which ready-made pipelines are needed? (CQ-08) | Customer (KCHSL) |
| PADM-13 | The list of ready-made pipelines is not agreed. | Product owner and KCHSL |
| PADM-13 | Not drawn: Custom step registration | Product owner |
| PADM-14 Retry and failure rule | After how many retries is a job failed, and who is told? (CQ-09) | Customer (KCHSL) |
| PADM-14 | The retry count and who is told are not agreed. | Product owner and KCHSL |
| PADM-14 | Not drawn: Time limits per step | Product owner |
| TADM-13 Ready-made pipelines | Which ready-made pipelines are needed? (CQ-08) | Customer (KCHSL) |
| TADM-13 | The list of ready-made pipelines is not agreed. | Product owner and KCHSL |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |

## 13. Differences found while building

Each built story adds a section here: what was added or decided that the design above did not fix, and what was not built. Built on stand-ins: the document modules (any valid document identifier is accepted for now) and the queue and workers (jobs are written as queued and wait).

### 13.1 Release R17, Sprint S31; 14 Dec 2026

Story US-PIP01-005 (predefined pipelines, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Tables `pipelines`, `jobs`, `job_steps` | New migration: pipelines of the platform or of one tenant (unique name per owner, ready-made only for the platform, 1 to 12 steps, version), jobs with the pipeline version, steps per job; the four ready-made pipelines as seed rows | AC-PIP-01, 02, 03 |
| `pipeline-rules.ts` | Steps, order rules, run request (1 to 50 different documents), the ready-made list | AC-PIP-01, AC-SEC-PADM-13-03 |
| PredefinedPipelinesService | List (ready-made first, then own, paged), get (visible only), run (one job and steps per document in one transaction, audited, idempotent, queue after commit) | AC-PIP-01, 02, 03, AC-SEC-PADM-13-01, 02, 04, 05 |
| Routes and rights | `GET /api/v1/pipelines`, `GET /api/v1/pipelines/{pipeline_id}`, `POST /api/v1/pipelines/{pipeline_id}/runs` (202); rights pipelines:read and pipelines:run | API-PIP-01, 02, 05 |
| Documentation | `docs/modules/PIP/ready-made-pipelines.md`, checked by a test against the list in code | AC-PIP-02 |
| Not built here | Document check, queue and workers, copy and change, job routes, the Python step | Document module, PIP stories 006 to 012 |

### 13.2 Release R17, Sprint S32; 14 Dec 2026

Story US-PIP01-006 (configurable pipelines, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Steps as settings | Migration: each step of a pipeline is `{step, enabled, options}`, the list order is the run order; the ready-made pipelines were converted; the database checks that a step is an object | AC-PIP-04, 05 |
| `pipeline-rules.ts` | Options of each step (suggested), `checkConfigure` (switches, options, order rules on the steps that are on, reasons told), `checkCopy`, `sameSettings` | AC-PIP-04, 05, AC-SEC-PIP-02 |
| ConfigurablePipelinesService | Copy (own copy, version 1, source remembered, name unique per tenant without regard to capitals, up to 50), configure (own pipelines only, ready-made read-only, new version when the steps change, no silent overwrite), audited and idempotent | AC-PIP-04, 05, 06, AC-SEC-PIP-01, 02, 04 |
| Routes and rights | `PUT /api/v1/pipelines/{pipeline_id}` (200), `POST /api/v1/pipelines/{pipeline_id}/copy` (201); right pipelines:configure | API-PIP-04, 03 |
| Jobs | Only the enabled steps become the steps of a job; the job keeps the version | AC-PIP-05 |
| Not built here | Routing rules, profiles, the Python step | PIP stories 011 and later |

### 13.3 Release R18, Sprint S33; 14 Dec 2026

Story US-PIP01-007 (asynchronous job processing, reading side) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Job steps | Migration: tries and error code per step, the database refuses a negative count | AC-PIP-07, 09 |
| `job-rules.ts` | States, progress, restart point (first step not done), time limits with suggested defaults, list questions | AC-PIP-07, 08, 09 |
| AsynchronousJobProcessingService | List and get; tenant sees only its own, platform administrator all (read only); other tenant's job is not found; refusals audited without values | AC-SEC-PADM-14-01 to 03, AC-SEC-TADM-14-01 to 03 |
| Routes and rights | `GET /api/v1/jobs`, `GET /api/v1/jobs/{job_id}`; right jobs:read | API-JOB-01, 02 |
| Not built here | Queue, workers, retry, rerun, cancel, priority, logs | PIP stories 008 and later |

### 13.4 Release R18, Sprint S34; 14 Dec 2026

Story US-PIP01-008 (error handling and retry) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Retry rules | `job-rules.ts`: retries per step (tenant value 0 to 10 or default), waits 30 s doubling up to 15 min, decision, reasons from a short list of codes | AC-PIP-10, 12 |
| ErrorHandlingRetryService | `recordStepFailure` counts the try, retries or fails step and job together, raises the failed event once, audits; `rerunJob` restarts a failed job from the failed step, owner tenant or platform administrator, idempotent | AC-PIP-10, 11, 12, AC-SEC-PIP-01, 02, 04 |
| Route and right | `POST /api/v1/jobs/{job_id}/rerun` (202); right jobs:rerun; JOB_NOT_RERUNNABLE 409 | API-JOB-03 |
| Not built here | Workers, event channel, tenant retry setting, logs | PIP stories 009 and later |

### 13.5 Release R19, Sprint S35; 14 Dec 2026

Story US-PIP01-009 (priority, scheduling and cancel) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Jobs | Migration: lane (high, normal, low, checked) and run_after; jobs show both | AC-PIP-13, 14 |
| `scheduling-rules.ts` | Lanes by plan (suggested), ageing of one rank per 10 minutes, dispatch order, off-peak window with a platform default, `startFor` (time within 30 days or off-peak, not both) | AC-PIP-13, 14, 15, 16 |
| PrioritySchedulingService | `nextJobs` for workers; `cancelJob` (queued or running, own tenant or platform administrator, job and open steps together, audited, idempotent) | AC-PIP-15, AC-SEC-PIP-01, 02, 04 |
| Run request | Optional `run_at` and `off_peak`; wrong values refused naming the field | AC-PIP-14 |
| Route and right | `POST /api/v1/jobs/{job_id}/cancel` (200); right jobs:cancel; JOB_NOT_CANCELLABLE 409 | API-JOB-05 |
| Not built here | Workers, plan table, tenant lane and off-peak settings | PIP stories 010 and later |

### 13.6 Release R19, Sprint S36; 14 Dec 2026

Story US-PIP01-010 (custom steps, platform rules) was built. No skeleton file existed for it; the contract lives in `step-plugin.ts`.

| Where | Added or decided | Why |
|---|---|---|
| `step-plugin.ts` | Code form `custom.<name>`, registry (one code once, up to 50), data door that refuses another tenant, run guard with time limit that turns every failure into a short code | AC-PIP-17, 19, 20 |
| `pipeline-rules.ts` | A registered custom code is accepted in a pipeline with its own options; an unregistered code is refused naming the field | AC-PIP-18 |
| `job-rules.ts` | Limit and retries work for any step; custom default 300 s and 2 | AC-PIP-19 |
| Not built here | Loading plug-ins, workers, tenant limits for custom steps | Worker stories |

### 13.7 Release R20, Sprint S37; 14 Dec 2026

Story US-PIP01-011 (conditional routing, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Routing records | Migration: one row per pipeline with the rules (a list of at most 20) and a version; goes away with the pipeline | AC-PIP-21, 22 |
| `routing-rules.ts` | A rule is one condition (type, language, confidence, page count; operators by kind) and one action; checks name the field; first rule that fits decides; low-confidence line 0.6; reasons never contain document text | AC-PIP-21, 22, 23 |
| ConditionalRoutingService | Read and replace rules of own or ready-made pipelines (ready-made read-only), `if_version` for safe change, `dry_run` with a sample, all or none with the audit entry, `routeFor` for workers writes the route and reason to the audit trail | AC-PIP-21, 22, 23, AC-SEC-PIP-01, 02, 04 |
| Routes | `GET` and `PUT /api/v1/pipelines/{pipeline_id}/routing-rules` (200); rights pipelines:read and pipelines:configure | API-PIP-07, 08 |
| Not built here | Workers, the route on the document record, logs | PIP story 012 and the worker stories |

### 13.8 Release R20, Sprint S38; 14 Dec 2026

Story US-PIP01-012 (processing logs) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Log records | Migration: `job_logs` with checks on event, result and attempt; lines are removed with the job | AC-PIP-24, 26 |
| `log-rules.ts` | Events and results, keeping time of a tenant (default 90 days, 7 to 3650), list questions (limit up to 200, step, result) | AC-PIP-24, 26 |
| ProcessingLogsService | `listLogs` (own tenant, support any, reason from a fixed list), `record` (never stops the work), `purgeExpired` (audited); retry, rerun and cancel write their lines through an optional port | AC-PIP-24, 25, 26, AC-SEC-PIP-01, 02, 04 |
| Route | `GET /api/v1/jobs/{job_id}/logs` (200); right jobs:read | API-JOB-04 |
| Not built here | Worker lines, tenant keeping-time setting, scheduled purge, support role | Worker and settings stories |

### 13.9 Release R21, Sprint S39; 14 Dec 2026

Story US-PIP01-013 (the epic security pack) was built as tests only. The skeleton in the pseudo-code mirror is kept as the design; the built pack is in the repository `tests/` folder as `test_pip_security.py`.

| Where | Added or decided | Why |
|---|---|---|
| `tests/security/pip/test_pip_security.py` | One parametrised sweep over 12 operations for each caller type plus input, limit, log, key-repeat, size and error-shape cases and one journey | AC-SEC-PIP-01 to 04 |
| Skipped cases | 429 and audit read-back, each with a named owner | Pending since the TEN pack |
| Not built here | Processing profiles (API-PIP-06), workers, queue, tenant settings | Product owner; worker stories |
