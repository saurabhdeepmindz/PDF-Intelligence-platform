# LLD - EPIC-ING-01 Document ingestion, batches and connectors

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-ING-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-ING-01 Document ingestion, batches and connectors |
| Module | M001 Document Ingestion & Intake |
| Stories | 10 (0 Frontend, 9 Backend, 1 Integration) |
| Contracts owned | 11 |
| Screens | none (no screen is drawn for this epic) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 56 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Back-end library `backend/libs/documents` | Domain | Exists from the structure scaffold (S14): extend | keep door and module; add services, repositories, errors |
| Front-end feature `frontend/src/features/documents` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| Python library `ai/libs/storage` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/queues` | Domain | Exists from the scaffold: extend | works through platform_client only |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/documents/` | Domain | Exists (empty, scaffold) | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/documents`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract. Python classes work through `platform_client`.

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
| US-ING01-001 | `batches` | `batches` | Every row carries the tenant identifier; changes in one transaction |
| US-ING01-002 | `batches` | `batches` | Every row carries the tenant identifier; changes in one transaction |
| US-ING01-003 | `batches` | `batches` | Every row carries the tenant identifier; changes in one transaction |
| US-ING01-004 | `batches` | `batches` | Every row carries the tenant identifier; changes in one transaction |
| US-ING01-005 | `batches` | `batches` | Every row carries the tenant identifier; changes in one transaction |
| US-ING01-006 | `batches` | `batches` | Every row carries the tenant identifier; changes in one transaction |
| US-ING01-007 | `batches` | none | Every row carries the tenant identifier; changes in one transaction |
| US-ING01-008 | `batches` | `batches` | Every row carries the tenant identifier; changes in one transaction |
| US-ING01-009 | `batches` | none | Every row carries the tenant identifier; changes in one transaction |
| US-ING01-010 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-ING01-001 - Single file upload: server rules (Backend)

Contracts: owns API-DOC-01; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/single-file-upload.controller.ts | `SingleFileUploadController`: createDocument() | US-ING01-001 | API-DOC-01 | ST-ING01-001-BE-01 |
| backend/libs/documents/src/services/single-file-upload.service.ts | `SingleFileUploadService`: createDocument() | US-ING01-001 | API-DOC-01 | ST-ING01-001-BE-02 |
| backend/libs/documents/src/repositories/single-file-upload/contract.ts, database.ts, index.ts | `SingleFileUploadRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-ING01-001 | - | ST-ING01-001-BE-03 |
| backend/apps/platform-api/src/dtos/documents/single-file-upload.dto.ts | `SingleFileUploadDto`: one request and one response shape per contract | US-ING01-001 | API-DOC-01 | ST-ING01-001-BE-04 |
| {blue}ai/libs/storage/single_file_upload_step.py{/blue} | {blue}`SingleFileUploadStep`: run() (works through platform_client; never touches the database){/blue} | US-ING01-001 | - | ST-ING01-001-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SingleFileUploadService.createDocument | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, SingleFileUploadRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as SingleFileUploadController
  participant G as AccessGuard
  participant S as SingleFileUploadService
  participant R as SingleFileUploadRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: createDocument
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.2 US-ING01-002 - Bulk / batch upload: server rules (Backend)

Contracts: owns API-BAT-01, API-BAT-02, API-BAT-03; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/bulk-batch-upload.controller.ts | `BulkBatchUploadController`: createBatch(), listBatches(), getBatch() | US-ING01-002 | API-BAT-01, API-BAT-02, API-BAT-03 | ST-ING01-002-BE-01 |
| backend/libs/documents/src/services/bulk-batch-upload.service.ts | `BulkBatchUploadService`: createBatch(), listBatches(), getBatch() | US-ING01-002 | API-BAT-01, API-BAT-02, API-BAT-03 | ST-ING01-002-BE-02 |
| backend/libs/documents/src/repositories/bulk-batch-upload/contract.ts, database.ts, index.ts | `BulkBatchUploadRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-ING01-002 | - | ST-ING01-002-BE-03 |
| backend/apps/platform-api/src/dtos/documents/bulk-batch-upload.dto.ts | `BulkBatchUploadDto`: one request and one response shape per contract | US-ING01-002 | API-BAT-01, API-BAT-02, API-BAT-03 | ST-ING01-002-BE-04 |
| {blue}ai/libs/queues/bulk_batch_upload_step.py{/blue} | {blue}`BulkBatchUploadStep`: run() (works through platform_client; never touches the database){/blue} | US-ING01-002 | - | ST-ING01-002-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| BulkBatchUploadService.createBatch | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, BulkBatchUploadRepository.save, AuditWriter.write |
| BulkBatchUploadService.listBatches | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, BulkBatchUploadRepository.list |
| BulkBatchUploadService.getBatch | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, BulkBatchUploadRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as BulkBatchUploadController
  participant G as AccessGuard
  participant S as BulkBatchUploadService
  participant R as BulkBatchUploadRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/batches
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: createBatch
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.3 US-ING01-003 - Large file & resumable upload: server rules (Backend)

Contracts: owns API-DOC-02, API-DOC-04, API-DOC-03; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/large-file-resumable-upload.controller.ts | `LargeFileResumableUploadController`: startResumableUpload(), completeResumableUpload(), uploadPart() | US-ING01-003 | API-DOC-02, API-DOC-04, API-DOC-03 | ST-ING01-003-BE-01 |
| backend/libs/documents/src/services/large-file-resumable-upload.service.ts | `LargeFileResumableUploadService`: startResumableUpload(), completeResumableUpload(), uploadPart() | US-ING01-003 | API-DOC-02, API-DOC-04, API-DOC-03 | ST-ING01-003-BE-02 |
| backend/libs/documents/src/repositories/large-file-resumable-upload/contract.ts, database.ts, index.ts | `LargeFileResumableUploadRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-ING01-003 | - | ST-ING01-003-BE-03 |
| backend/apps/platform-api/src/dtos/documents/large-file-resumable-upload.dto.ts | `LargeFileResumableUploadDto`: one request and one response shape per contract | US-ING01-003 | API-DOC-02, API-DOC-04, API-DOC-03 | ST-ING01-003-BE-04 |
| {blue}ai/libs/storage/large_file_resumable_upload_step.py{/blue} | {blue}`LargeFileResumableUploadStep`: run() (works through platform_client; never touches the database){/blue} | US-ING01-003 | - | ST-ING01-003-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| LargeFileResumableUploadService.startResumableUpload | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, LargeFileResumableUploadRepository.save, AuditWriter.write |
| LargeFileResumableUploadService.completeResumableUpload | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, LargeFileResumableUploadRepository.save, AuditWriter.write |
| LargeFileResumableUploadService.uploadPart | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, LargeFileResumableUploadRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as LargeFileResumableUploadController
  participant G as AccessGuard
  participant S as LargeFileResumableUploadService
  participant R as LargeFileResumableUploadRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/uploads
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: startResumableUpload
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.4 US-ING01-004 - Ingest by reference: server rules (Backend)

Contracts: owns API-DOC-05; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/ingest-by-reference.controller.ts | `IngestByReferenceController`: ingestByReference() | US-ING01-004 | API-DOC-05 | ST-ING01-004-BE-01 |
| backend/libs/documents/src/services/ingest-by-reference.service.ts | `IngestByReferenceService`: ingestByReference() | US-ING01-004 | API-DOC-05 | ST-ING01-004-BE-02 |
| backend/libs/documents/src/repositories/ingest-by-reference/contract.ts, database.ts, index.ts | `IngestByReferenceRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-ING01-004 | - | ST-ING01-004-BE-03 |
| backend/apps/platform-api/src/dtos/documents/ingest-by-reference.dto.ts | `IngestByReferenceDto`: one request and one response shape per contract | US-ING01-004 | API-DOC-05 | ST-ING01-004-BE-04 |
| {blue}ai/libs/queues/ingest_by_reference_step.py{/blue} | {blue}`IngestByReferenceStep`: run() (works through platform_client; never touches the database){/blue} | US-ING01-004 | - | ST-ING01-004-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| IngestByReferenceService.ingestByReference | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, IngestByReferenceRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as IngestByReferenceController
  participant G as AccessGuard
  participant S as IngestByReferenceService
  participant R as IngestByReferenceRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/by-reference
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: ingestByReference
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.5 US-ING01-005 - Connector-based ingestion: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/documents/src/services/connector-based-ingestion.rules.ts | `ConnectorBasedIngestionRules`: one method per requirement of the story (see the steps table) | US-ING01-005 | - | ST-ING01-005-BE-01 |
| backend/libs/documents/src/policies/connector-based-ingestion.policy.ts | `ConnectorBasedIngestionPolicy`: the decision of each rule, no I/O | US-ING01-005 | - | ST-ING01-005-BE-02 |
| {blue}ai/libs/storage/connector_based_ingestion_step.py{/blue} | {blue}`ConnectorBasedIngestionStep`: run() (works through platform_client; never touches the database){/blue} | US-ING01-005 | - | ST-ING01-005-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ConnectorBasedIngestionRules.checkFR005_1 | Apply requirement FR-005.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ConnectorBasedIngestionRules.checkFR005_2 | Apply requirement FR-005.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ConnectorBasedIngestionRules.checkFR005_3 | Apply requirement FR-005.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ConnectorBasedIngestionRules.checkFR005_4 | Apply requirement FR-005.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as ConnectorBasedIngestionRules
  participant P as ConnectorBasedIngestionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-ING01-006 - Client-supplied metadata & tags: server rules (Backend)

Contracts: owns API-DOC-08; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/client-supplied-metadata-tags.controller.ts | `ClientSuppliedMetadataTagsController`: updateDocumentMetadata() | US-ING01-006 | API-DOC-08 | ST-ING01-006-BE-01 |
| backend/libs/documents/src/services/client-supplied-metadata-tags.service.ts | `ClientSuppliedMetadataTagsService`: updateDocumentMetadata() | US-ING01-006 | API-DOC-08 | ST-ING01-006-BE-02 |
| backend/libs/documents/src/repositories/client-supplied-metadata-tags/contract.ts, database.ts, index.ts | `ClientSuppliedMetadataTagsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-ING01-006 | - | ST-ING01-006-BE-03 |
| backend/apps/platform-api/src/dtos/documents/client-supplied-metadata-tags.dto.ts | `ClientSuppliedMetadataTagsDto`: one request and one response shape per contract | US-ING01-006 | API-DOC-08 | ST-ING01-006-BE-04 |
| {blue}ai/libs/queues/client_supplied_metadata_tags_step.py{/blue} | {blue}`ClientSuppliedMetadataTagsStep`: run() (works through platform_client; never touches the database){/blue} | US-ING01-006 | - | ST-ING01-006-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ClientSuppliedMetadataTagsService.updateDocumentMetadata | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ClientSuppliedMetadataTagsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ClientSuppliedMetadataTagsController
  participant G as AccessGuard
  participant S as ClientSuppliedMetadataTagsService
  participant R as ClientSuppliedMetadataTagsRepository
  participant A as AuditWriter
  C->>K: PATCH /api/v1/documents/{document_id}
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: updateDocumentMetadata
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.7 US-ING01-007 - Processing profile selection: server rules (Backend)

Contracts: owns API-PIP-06; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/processing-profile-selection.controller.ts | `ProcessingProfileSelectionController`: listProcessingProfiles() | US-ING01-007 | API-PIP-06 | ST-ING01-007-BE-01 |
| backend/libs/documents/src/services/processing-profile-selection.service.ts | `ProcessingProfileSelectionService`: listProcessingProfiles() | US-ING01-007 | API-PIP-06 | ST-ING01-007-BE-02 |
| backend/libs/documents/src/repositories/processing-profile-selection/contract.ts, database.ts, index.ts | `ProcessingProfileSelectionRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-ING01-007 | - | ST-ING01-007-BE-03 |
| backend/apps/platform-api/src/dtos/documents/processing-profile-selection.dto.ts | `ProcessingProfileSelectionDto`: one request and one response shape per contract | US-ING01-007 | API-PIP-06 | ST-ING01-007-BE-04 |
| {blue}ai/libs/storage/processing_profile_selection_step.py{/blue} | {blue}`ProcessingProfileSelectionStep`: run() (works through platform_client; never touches the database){/blue} | US-ING01-007 | - | ST-ING01-007-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ProcessingProfileSelectionService.listProcessingProfiles | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, ProcessingProfileSelectionRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ProcessingProfileSelectionController
  participant G as AccessGuard
  participant S as ProcessingProfileSelectionService
  participant R as ProcessingProfileSelectionRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/pipelines/profiles
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listProcessingProfiles
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.8 US-ING01-008 - Duplicate detection: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/documents/src/services/duplicate-detection.rules.ts | `DuplicateDetectionRules`: one method per requirement of the story (see the steps table) | US-ING01-008 | - | ST-ING01-008-BE-01 |
| backend/libs/documents/src/policies/duplicate-detection.policy.ts | `DuplicateDetectionPolicy`: the decision of each rule, no I/O | US-ING01-008 | - | ST-ING01-008-BE-02 |
| {blue}ai/libs/queues/duplicate_detection_step.py{/blue} | {blue}`DuplicateDetectionStep`: run() (works through platform_client; never touches the database){/blue} | US-ING01-008 | - | ST-ING01-008-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DuplicateDetectionRules.checkFR008_1 | Apply requirement FR-008.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DuplicateDetectionRules.checkFR008_2 | Apply requirement FR-008.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DuplicateDetectionRules.checkFR008_3 | Apply requirement FR-008.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DuplicateDetectionRules.checkFR008_4 | Apply requirement FR-008.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DuplicateDetectionRules.checkFR008_5 | Apply requirement FR-008.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as DuplicateDetectionRules
  participant P as DuplicateDetectionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.9 US-ING01-009 - Processing status tracking: server rules (Backend)

Contracts: owns API-DOC-11; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/processing-status-tracking.controller.ts | `ProcessingStatusTrackingController`: getDocumentStatus() | US-ING01-009 | API-DOC-11 | ST-ING01-009-BE-01 |
| backend/libs/documents/src/services/processing-status-tracking.service.ts | `ProcessingStatusTrackingService`: getDocumentStatus() | US-ING01-009 | API-DOC-11 | ST-ING01-009-BE-02 |
| backend/libs/documents/src/repositories/processing-status-tracking/contract.ts, database.ts, index.ts | `ProcessingStatusTrackingRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-ING01-009 | - | ST-ING01-009-BE-03 |
| backend/apps/platform-api/src/dtos/documents/processing-status-tracking.dto.ts | `ProcessingStatusTrackingDto`: one request and one response shape per contract | US-ING01-009 | API-DOC-11 | ST-ING01-009-BE-04 |
| {blue}ai/libs/storage/processing_status_tracking_step.py{/blue} | {blue}`ProcessingStatusTrackingStep`: run() (works through platform_client; never touches the database){/blue} | US-ING01-009 | - | ST-ING01-009-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ProcessingStatusTrackingService.getDocumentStatus | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, ProcessingStatusTrackingRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ProcessingStatusTrackingController
  participant G as AccessGuard
  participant S as ProcessingStatusTrackingService
  participant R as ProcessingStatusTrackingRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/documents/{document_id}/status
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getDocumentStatus
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.10 US-ING01-010 - Check access, input limits and audit of document ingestion, batches and connectors end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/ing/test_security.py | `DocumentsSecurityPack`: runs the security cases against every operation of the epic | US-ING01-010 | all of the epic | ST-ING01-010-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DocumentsSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-BAT-01 | createBatch | POST /api/v1/batches | US-ING01-002 | consuming applications and SDK |
| API-BAT-02 | listBatches | GET /api/v1/batches | US-ING01-002 | consuming applications and SDK |
| API-BAT-03 | getBatch | GET /api/v1/batches/{batch_id} | US-ING01-002 | consuming applications and SDK |
| API-DOC-01 | createDocument | POST /api/v1/documents | US-ING01-001 | consuming applications and SDK |
| API-DOC-05 | ingestByReference | POST /api/v1/documents/by-reference | US-ING01-004 | consuming applications and SDK |
| API-DOC-02 | startResumableUpload | POST /api/v1/documents/uploads | US-ING01-003 | consuming applications and SDK |
| API-DOC-04 | completeResumableUpload | POST /api/v1/documents/uploads/{upload_id}/complete | US-ING01-003 | consuming applications and SDK |
| API-DOC-03 | uploadPart | PUT /api/v1/documents/uploads/{upload_id}/parts/{part_number} | US-ING01-003 | consuming applications and SDK |
| API-DOC-08 | updateDocumentMetadata | PATCH /api/v1/documents/{document_id} | US-ING01-006 | consuming applications and SDK |
| API-DOC-11 | getDocumentStatus | GET /api/v1/documents/{document_id}/status | US-ING01-009 | consuming applications and SDK |
| API-PIP-06 | listProcessingProfiles | GET /api/v1/pipelines/profiles | US-ING01-007 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-ING01-001 · API-DOC-01 | AccessGuard.canActivate | ST-ING01-001-BE-01 | AC-SEC-ING-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-ING01-001 · API-DOC-01 | RequestValidator.validate | ST-ING01-001-BE-02 | AC-SEC-ING-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-ING01-001 · API-DOC-01 | RateLimiter.check | ST-ING01-001-BE-02 | AC-SEC-ING-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-ING01-001 · API-DOC-01 | AuditWriter.write | ST-ING01-001-BE-02 | AC-SEC-ING-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Object storage | EXTERNAL-CONFIRMED | - | S3-compatible storage behind libs/storage | Real service or the test-data scripts | Storage chosen in the deployment epic |
| Validation and scanning | INTERNAL-TBD-Future | EPIC-VAL-01 | Check step before processing | Fake or in-memory stand-in behind the same interface | Validation epic merged |
| Connected sources (INT-01, INT-05) | EXTERNAL-CONFIRMED | - | Connector adapters; sources open | Real service or the test-data scripts | Customer names the sources |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-DOC-01 | Ingestion and validation (INTERNAL-TBD-Future) | createDocument (API-DOC-01) |
| EPIC-PIP-01 | Processing modules (steps a pipeline runs) (INTERNAL-TBD-Future) | Step contract in the pipeline library |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-ING01-001 - Single file upload: server rules | Owns the contracts the screens use |
| 2 | US-ING01-002 - Bulk / batch upload: server rules | Owns the contracts the screens use |
| 3 | US-ING01-003 - Large file & resumable upload: server rules | Owns the contracts the screens use |
| 4 | US-ING01-004 - Ingest by reference: server rules | Owns the contracts the screens use |
| 5 | US-ING01-005 - Connector-based ingestion: platform rules | Platform rules, no route of its own |
| 6 | US-ING01-006 - Client-supplied metadata & tags: server rules | Owns the contracts the screens use |
| 7 | US-ING01-007 - Processing profile selection: server rules | Owns the contracts the screens use |
| 8 | US-ING01-008 - Duplicate detection: platform rules | Platform rules, no route of its own |
| 9 | US-ING01-009 - Processing status tracking: server rules | Owns the contracts the screens use |
| 10 | US-ING01-010 - Check access, input limits and audit of document ingestion, batches and connectors end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 42 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 42 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 11 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 32 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W1, W2, W35 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W1 | Assumed - confirm: how often an application may ask for status is a limit set per tenant. | Customer (KCHSL) |
| W1 | Assumed - confirm: the duplicate choice (refuse, new version, or link) is set by the tenant. | Customer (KCHSL) |
| W2 | Assumed - confirm: ZIP files are unpacked by the platform and each PDF inside becomes a document. | Customer (KCHSL) |
| W35 | Assumed - confirm: which kinds of source are in the first release and how often they are checked. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 13.1 Release R29, Sprint S55; 14 Dec 2026

Story US-ING01-001 (single file upload) was built on a new table and a new library.

| Where | Added or decided | Why |
|---|---|---|
| SingleFileUploadService | Check the request, keep the file, make the document row, start the job, audit | AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-04 |
| Table documents | One row per document of a tenant; file key, size and content hash | AC-ING-01, AC-ING-02 |
| Storage port and folder store | Bytes kept under tenant and document identifiers only | AC-SEC-ING-02 |
| Multipart reader | Reads upload requests up to 25 MB; refuses badly formed bodies | AC-SEC-ING-02, AC-SEC-ING-03 |
| Route | POST /documents; right documents:create | API-DOC-01 |
| Not built here | Resumable upload, batches, duplicates, status route, widget | Later |

### 13.2 Release R29, Sprint S56; 14 Dec 2026

Stories US-ING01-009 (status) and US-ING01-006 (metadata and tags) were built on one new table, two new columns and two new services.

| Where | Added or decided | Why |
|---|---|---|
| ProcessingStatusTrackingService | Status from the job, progress, readable reason, history | AC-ING-38, AC-ING-39, AC-ING-40, AC-ING-41 |
| ClientSuppliedMetadataTagsService | Change title, description, tags, metadata, reference and owner; merge; audit | AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28 |
| Table document_status_events | One row for every change of status, with its time | AC-ING-41 |
| Columns external_ref and owner | Reference and owner information of a document | AC-ING-24 |
| Routes | GET /documents/{id}/status (documents:read); PATCH /documents/{id} (documents:update) | API-DOC-11, API-DOC-08 |
| Not built here | Batch status, document list and search, workers | Later |

### 13.3 Release R30, Sprint S57; 14 Dec 2026

Story US-ING01-003 (resumable upload) was built on two new tables and a larger storage port.

| Where | Added or decided | Why |
|---|---|---|
| LargeFileResumableUploadService | Start, receive parts, join and check, expire; audit | AC-ING-11, AC-ING-12, AC-ING-13, AC-ING-14, AC-ING-15 |
| Tables document_uploads and document_upload_parts | The upload and the parts received | AC-ING-12 |
| Storage port: putPart, join, removeMany | Parts kept under identifiers only; joined by streaming with the hash made on the way | AC-ING-14, AC-SEC-ING-02 |
| Routes | POST /documents/uploads; PUT .../parts/{n} (raw bytes up to 8 MB); POST .../complete; right documents:create | API-DOC-02, API-DOC-03, API-DOC-04 |
| Not built here | Per-tenant size setting, scheduler, SDK helper | Later |

### 13.4 Release R30, Sprint S58; 14 Dec 2026

Story US-ING01-007 (profile selection) added a profile catalogue, four tenant settings and one route.

| Where | Added or decided | Why |
|---|---|---|
| ProcessingProfileSelectionService | List the profiles with allowed and default marks | AC-ING-29, AC-ING-30, AC-ING-31 |
| Profile catalogue (tenancy) | Six profiles, each running a ready-made pipeline; review profiles need the workflows module | AC-ING-30, AC-ING-32 |
| Tenant ingestion settings | default_profile, max_upload_mb, duplicate_policy, reuse_duplicate_results | AC-ING-31, AC-ING-32 |
| Routes | GET /pipelines/profiles; right pipelines:read | API-PIP-06 |
| Not built here | Duplicate choice applied, document-type profiles | S59, later |

### 13.5 Release R31, Sprint S59; 14 Dec 2026

Stories US-ING01-008 (duplicates) and US-ING01-004 (by reference) added a shared intake step, two columns and one route.

| Where | Added or decided | Why |
|---|---|---|
| DuplicateDetectionService | Find an identical file of the same tenant and apply the tenant choice | AC-ING-33, AC-ING-35, AC-ING-36, AC-ING-37 |
| DocumentIntake (shared) | Keep the bytes, write the row, queue the job, audit; used by single upload and by reference | AC-ING-01, AC-ING-16 |
| IngestByReferenceService | Check the address, fetch, keep the source, Failed status on a bad fetch | AC-ING-16, AC-ING-17, AC-ING-18, AC-ING-19 |
| Address rules and web fetcher | https only, allowed hosts, public network addresses only, no redirects, limits | AC-ING-17, AC-SEC-ING-02 |
| Columns original_id and source_location | Version group and fetch source | AC-ING-18, AC-ING-37 |
| Routes | POST /documents/by-reference; right documents:create | API-DOC-05 |
| Not built here | Reuse of results, other sources | Later |

### 13.6 Release R31, Sprint S60; 14 Dec 2026

Story US-ING01-002 (batches) added a table, a column, a strict ZIP reader and three routes.

| Where | Added or decided | Why |
|---|---|---|
| BulkBatchUploadService | Create from files or ZIP, per-file outcome, list, get with file status and counts | AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10 |
| Table batches; column documents.batch_id | The batch and its documents | AC-ING-07, AC-ING-08 |
| ZIP reader | Strict reader with size and entry limits | AC-ING-06, AC-SEC-ING-02 |
| Tenant settings max_batch_files, max_batch_mb | Limits of one batch | AC-ING-10 |
| Routes | POST /batches (documents:create); GET /batches and GET /batches/{id} (documents:read) | API-BAT-01, API-BAT-02, API-BAT-03 |
| Not built here | Streaming, batch cancel or retry | Later |

### 13.7 Release R32, Sprint S61; 14 Dec 2026

Story US-ING01-010 (security pack) added a test pack and one rule in the document field checks.

| Where | Added or decided | Why |
|---|---|---|
| Security pack | Abuse cases on every built ING operation | AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04 |
| checkFields | Refuses control characters in text fields, tags and metadata | AC-SEC-ING-02 |
| Not built here | 429 rate limiting, environment controls | Later |
