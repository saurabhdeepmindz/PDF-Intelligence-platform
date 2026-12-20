# LLD - EPIC-DOC-01 Document repository, versions, retention and recycle bin

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-DOC-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-DOC-01 Document repository, versions, retention and recycle bin |
| Module | M003 Document Repository, Versioning & Lifecycle |
| Stories | 11 (2 Frontend, 8 Backend, 1 Integration) |
| Contracts owned | 12 |
| Screens | TADM-24, TADM-27 |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 57 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `FileInspector` - Check a file by content, size and type | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/file-inspector.ts` |
| `IdempotencyInterceptor` - Return the first result for a repeated request | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| `TenantScopeFilter` - Add the caller's tenant to every read and write | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/tenant-scope.filter.ts` |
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
| US-DOC01-001 | none directly | none directly | Data comes through the contracts the screen uses |
| US-DOC01-002 | none directly | none directly | Data comes through the contracts the screen uses |
| US-DOC01-003 | `storage_backends`, `documents`, `document_versions`, `stored_files` | `storage_backends`, `documents`, `document_versions`, `stored_files` | Every row carries the tenant identifier; changes in one transaction |
| US-DOC01-004 | `storage_backends`, `documents`, `document_versions`, `stored_files` | none | Every row carries the tenant identifier; changes in one transaction |
| US-DOC01-005 | `storage_backends`, `documents`, `document_versions`, `stored_files` | `storage_backends`, `documents`, `document_versions`, `stored_files` | Every row carries the tenant identifier; changes in one transaction |
| US-DOC01-006 | `storage_backends`, `documents`, `document_versions`, `stored_files` | `storage_backends`, `documents`, `document_versions`, `stored_files` | Every row carries the tenant identifier; changes in one transaction |
| US-DOC01-007 | `storage_backends`, `documents`, `document_versions`, `stored_files` | `storage_backends`, `documents`, `document_versions`, `stored_files` | Every row carries the tenant identifier; changes in one transaction |
| US-DOC01-008 | `storage_backends`, `documents`, `document_versions`, `stored_files` | `storage_backends`, `documents`, `document_versions`, `stored_files` | Every row carries the tenant identifier; changes in one transaction |
| US-DOC01-009 | `storage_backends`, `documents`, `document_versions`, `stored_files` | `storage_backends`, `documents`, `document_versions`, `stored_files` | Every row carries the tenant identifier; changes in one transaction |
| US-DOC01-010 | `storage_backends`, `documents`, `document_versions`, `stored_files` | `storage_backends`, `documents`, `document_versions`, `stored_files` | Every row carries the tenant identifier; changes in one transaction |
| US-DOC01-011 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-DOC01-001 - Documents screen (Frontend)

Contracts: owns none; uses API-DOC-06, API-DOC-07, API-DOC-09, API-DOC-10. Screens: TADM-24.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/documents/components/DocumentsPage/DocumentsPage.tsx | `DocumentsPage`: render(), handleFilters(), handleStatus(), handleWhereItIs(), handleReRun(), handleMoreActions(), renderRefusal(), maskSecret(), showLockedState() | US-DOC01-001 | API-DOC-06, API-DOC-07, API-DOC-09, API-DOC-10 | ST-DOC01-001-FE-01 |
| frontend/src/features/documents/hooks/useDocuments.ts | `useDocuments`: load(), submit(), reset() | US-DOC01-001 | API-DOC-06, API-DOC-07, API-DOC-09, API-DOC-10 | ST-DOC01-001-FE-02 |
| frontend/src/features/documents/services/documents.service.ts | `DocumentsService`: one method per contract used (listDocuments, getDocument, deleteDocument, restoreDocument) | US-DOC01-001 | API-DOC-06, API-DOC-07, API-DOC-09, API-DOC-10 | ST-DOC01-001-FE-03 |
| frontend/src/features/documents/schemas/documents.schema.ts | `DocumentsSchema`: comfort checks of the fields (the server decides) | US-DOC01-001 | - | ST-DOC01-001-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DocumentsPage.render | Draw the states of the HF page (HF-TADM-24-documents.html states: Documents, Failed only, Move to recycle bin, Upload a document, No documents yet, Loading); show only what the role may see | useDocuments.load |
| DocumentsPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useDocuments.submit | Check comfort rules, send once, disable the button until the answer, show the result | DocumentsService |

```mermaid
sequenceDiagram
  actor U as Tenant administrator
  participant P as DocumentsPage
  participant H as useDocuments
  participant A as DocumentsService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.2 US-DOC01-002 - Retention and Recycle Bin screen (Frontend)

Contracts: owns none; uses API-DOC-07, API-DOC-12, API-DOC-13. Screens: TADM-27.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/documents/components/RetentionAndRecycleBinPage/RetentionAndRecycleBinPage.tsx | `RetentionAndRecycleBinPage`: render(), handleRetentionPolicy(), handleDueToBeRemoved(), handleLegalHold(), handleRecycleBin(), handleAudit(), renderRefusal(), maskSecret(), showLockedState() | US-DOC01-002 | API-DOC-07, API-DOC-12, API-DOC-13 | ST-DOC01-002-FE-01 |
| frontend/src/features/documents/hooks/useRetentionAndRecycleBin.ts | `useRetentionAndRecycleBin`: load(), submit(), reset() | US-DOC01-002 | API-DOC-07, API-DOC-12, API-DOC-13 | ST-DOC01-002-FE-02 |
| frontend/src/features/documents/services/retentionandrecyclebin.service.ts | `RetentionAndRecycleBinService`: one method per contract used (getDocument, listDocumentVersions, getDocumentVersion) | US-DOC01-002 | API-DOC-07, API-DOC-12, API-DOC-13 | ST-DOC01-002-FE-03 |
| frontend/src/features/documents/schemas/retentionandrecyclebin.schema.ts | `RetentionAndRecycleBinSchema`: comfort checks of the fields (the server decides) | US-DOC01-002 | - | ST-DOC01-002-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| RetentionAndRecycleBinPage.render | Draw the states of the HF page (HF-TADM-27-retention-and-recycle-bin.html states: Policy, Due to be removed, Recycle bin, Shorten the period, Restore confirmation, Restore no longer possible); show only what the role may see | useRetentionAndRecycleBin.load |
| RetentionAndRecycleBinPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useRetentionAndRecycleBin.submit | Check comfort rules, send once, disable the button until the answer, show the result | RetentionAndRecycleBinService |

```mermaid
sequenceDiagram
  actor U as Tenant administrator
  participant P as RetentionAndRecycleBinPage
  participant H as useRetentionAndRecycleBin
  participant A as RetentionAndRecycleBinService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.3 US-DOC01-003 - Secure document storage: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/documents/src/services/secure-document-storage.rules.ts | `SecureDocumentStorageRules`: one method per requirement of the story (see the steps table) | US-DOC01-003 | - | ST-DOC01-003-BE-01 |
| backend/libs/documents/src/policies/secure-document-storage.policy.ts | `SecureDocumentStoragePolicy`: the decision of each rule, no I/O | US-DOC01-003 | - | ST-DOC01-003-BE-02 |
| {blue}ai/libs/storage/secure_document_storage_step.py{/blue} | {blue}`SecureDocumentStorageStep`: run() (works through platform_client; never touches the database){/blue} | US-DOC01-003 | - | ST-DOC01-003-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SecureDocumentStorageRules.checkFR017_1 | Apply requirement FR-017.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SecureDocumentStorageRules.checkFR017_2 | Apply requirement FR-017.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SecureDocumentStorageRules.checkFR017_3 | Apply requirement FR-017.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SecureDocumentStorageRules.checkFR017_4 | Apply requirement FR-017.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SecureDocumentStorageRules.checkFR017_5 | Apply requirement FR-017.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as SecureDocumentStorageRules
  participant P as SecureDocumentStoragePolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.4 US-DOC01-004 - Document metadata catalogue: server rules (Backend)

Contracts: owns API-DOC-06, API-DOC-07; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/document-metadata-catalogue.controller.ts | `DocumentMetadataCatalogueController`: listDocuments(), getDocument() | US-DOC01-004 | API-DOC-06, API-DOC-07 | ST-DOC01-004-BE-01 |
| backend/libs/documents/src/services/document-metadata-catalogue.service.ts | `DocumentMetadataCatalogueService`: listDocuments(), getDocument() | US-DOC01-004 | API-DOC-06, API-DOC-07 | ST-DOC01-004-BE-02 |
| backend/libs/documents/src/repositories/document-metadata-catalogue/contract.ts, database.ts, index.ts | `DocumentMetadataCatalogueRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-DOC01-004 | - | ST-DOC01-004-BE-03 |
| backend/apps/platform-api/src/dtos/documents/document-metadata-catalogue.dto.ts | `DocumentMetadataCatalogueDto`: one request and one response shape per contract | US-DOC01-004 | API-DOC-06, API-DOC-07 | ST-DOC01-004-BE-04 |
| {blue}ai/libs/storage/document_metadata_catalogue_step.py{/blue} | {blue}`DocumentMetadataCatalogueStep`: run() (works through platform_client; never touches the database){/blue} | US-DOC01-004 | - | ST-DOC01-004-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DocumentMetadataCatalogueService.listDocuments | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, DocumentMetadataCatalogueRepository.list |
| DocumentMetadataCatalogueService.getDocument | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, DocumentMetadataCatalogueRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as DocumentMetadataCatalogueController
  participant G as AccessGuard
  participant S as DocumentMetadataCatalogueService
  participant R as DocumentMetadataCatalogueRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/documents
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listDocuments
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.5 US-DOC01-005 - Version management: server rules (Backend)

Contracts: owns API-DOC-12, API-DOC-14, API-DOC-13; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/version-management.controller.ts | `VersionManagementController`: listDocumentVersions(), createDocumentVersion(), getDocumentVersion() | US-DOC01-005 | API-DOC-12, API-DOC-14, API-DOC-13 | ST-DOC01-005-BE-01 |
| backend/libs/documents/src/services/version-management.service.ts | `VersionManagementService`: listDocumentVersions(), createDocumentVersion(), getDocumentVersion() | US-DOC01-005 | API-DOC-12, API-DOC-14, API-DOC-13 | ST-DOC01-005-BE-02 |
| backend/libs/documents/src/repositories/version-management/contract.ts, database.ts, index.ts | `VersionManagementRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-DOC01-005 | - | ST-DOC01-005-BE-03 |
| backend/apps/platform-api/src/dtos/documents/version-management.dto.ts | `VersionManagementDto`: one request and one response shape per contract | US-DOC01-005 | API-DOC-12, API-DOC-14, API-DOC-13 | ST-DOC01-005-BE-04 |
| {blue}ai/libs/storage/version_management_step.py{/blue} | {blue}`VersionManagementStep`: run() (works through platform_client; never touches the database){/blue} | US-DOC01-005 | - | ST-DOC01-005-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| VersionManagementService.listDocumentVersions | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, VersionManagementRepository.list |
| VersionManagementService.createDocumentVersion | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, VersionManagementRepository.save, AuditWriter.write |
| VersionManagementService.getDocumentVersion | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, VersionManagementRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as VersionManagementController
  participant G as AccessGuard
  participant S as VersionManagementService
  participant R as VersionManagementRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/documents/{document_id}/versions
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listDocumentVersions
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.6 US-DOC01-006 - Version linkage for dependent data: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/documents/src/services/version-linkage-for-dependent-data.rules.ts | `VersionLinkageForDependentDataRules`: one method per requirement of the story (see the steps table) | US-DOC01-006 | - | ST-DOC01-006-BE-01 |
| backend/libs/documents/src/policies/version-linkage-for-dependent-data.policy.ts | `VersionLinkageForDependentDataPolicy`: the decision of each rule, no I/O | US-DOC01-006 | - | ST-DOC01-006-BE-02 |
| {blue}ai/libs/storage/version_linkage_for_dependent_data_step.py{/blue} | {blue}`VersionLinkageForDependentDataStep`: run() (works through platform_client; never touches the database){/blue} | US-DOC01-006 | - | ST-DOC01-006-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| VersionLinkageForDependentDataRules.checkFR020_1 | Apply requirement FR-020.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| VersionLinkageForDependentDataRules.checkFR020_2 | Apply requirement FR-020.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| VersionLinkageForDependentDataRules.checkFR020_3 | Apply requirement FR-020.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| VersionLinkageForDependentDataRules.checkFR020_4 | Apply requirement FR-020.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as VersionLinkageForDependentDataRules
  participant P as VersionLinkageForDependentDataPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.7 US-DOC01-007 - Document lifecycle states: server rules (Backend)

Contracts: owns API-DOC-09; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/document-lifecycle-states.controller.ts | `DocumentLifecycleStatesController`: deleteDocument() | US-DOC01-007 | API-DOC-09 | ST-DOC01-007-BE-01 |
| backend/libs/documents/src/services/document-lifecycle-states.service.ts | `DocumentLifecycleStatesService`: deleteDocument() | US-DOC01-007 | API-DOC-09 | ST-DOC01-007-BE-02 |
| backend/libs/documents/src/repositories/document-lifecycle-states/contract.ts, database.ts, index.ts | `DocumentLifecycleStatesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-DOC01-007 | - | ST-DOC01-007-BE-03 |
| backend/apps/platform-api/src/dtos/documents/document-lifecycle-states.dto.ts | `DocumentLifecycleStatesDto`: one request and one response shape per contract | US-DOC01-007 | API-DOC-09 | ST-DOC01-007-BE-04 |
| {blue}ai/libs/storage/document_lifecycle_states_step.py{/blue} | {blue}`DocumentLifecycleStatesStep`: run() (works through platform_client; never touches the database){/blue} | US-DOC01-007 | - | ST-DOC01-007-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DocumentLifecycleStatesService.deleteDocument | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, DocumentLifecycleStatesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as DocumentLifecycleStatesController
  participant G as AccessGuard
  participant S as DocumentLifecycleStatesService
  participant R as DocumentLifecycleStatesRepository
  participant A as AuditWriter
  C->>K: DELETE /api/v1/documents/{document_id}
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: deleteDocument
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.8 US-DOC01-008 - Retention & legal hold: server rules (Backend)

Contracts: owns API-DOC-15, API-DOC-16; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/retention-legal-hold.controller.ts | `RetentionLegalHoldController`: setLegalHold(), releaseLegalHold() | US-DOC01-008 | API-DOC-15, API-DOC-16 | ST-DOC01-008-BE-01 |
| backend/libs/documents/src/services/retention-legal-hold.service.ts | `RetentionLegalHoldService`: setLegalHold(), releaseLegalHold() | US-DOC01-008 | API-DOC-15, API-DOC-16 | ST-DOC01-008-BE-02 |
| backend/libs/documents/src/repositories/retention-legal-hold/contract.ts, database.ts, index.ts | `RetentionLegalHoldRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-DOC01-008 | - | ST-DOC01-008-BE-03 |
| backend/apps/platform-api/src/dtos/documents/retention-legal-hold.dto.ts | `RetentionLegalHoldDto`: one request and one response shape per contract | US-DOC01-008 | API-DOC-15, API-DOC-16 | ST-DOC01-008-BE-04 |
| {blue}ai/libs/storage/retention_legal_hold_step.py{/blue} | {blue}`RetentionLegalHoldStep`: run() (works through platform_client; never touches the database){/blue} | US-DOC01-008 | - | ST-DOC01-008-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| RetentionLegalHoldService.setLegalHold | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, RetentionLegalHoldRepository.save, AuditWriter.write |
| RetentionLegalHoldService.releaseLegalHold | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, RetentionLegalHoldRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as RetentionLegalHoldController
  participant G as AccessGuard
  participant S as RetentionLegalHoldService
  participant R as RetentionLegalHoldRepository
  participant A as AuditWriter
  C->>K: PUT /api/v1/documents/{document_id}/legal-hold
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: setLegalHold
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.9 US-DOC01-009 - Soft delete & restore: server rules (Backend)

Contracts: owns API-DOC-10; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/soft-delete-restore.controller.ts | `SoftDeleteRestoreController`: restoreDocument() | US-DOC01-009 | API-DOC-10 | ST-DOC01-009-BE-01 |
| backend/libs/documents/src/services/soft-delete-restore.service.ts | `SoftDeleteRestoreService`: restoreDocument() | US-DOC01-009 | API-DOC-10 | ST-DOC01-009-BE-02 |
| backend/libs/documents/src/repositories/soft-delete-restore/contract.ts, database.ts, index.ts | `SoftDeleteRestoreRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-DOC01-009 | - | ST-DOC01-009-BE-03 |
| backend/apps/platform-api/src/dtos/documents/soft-delete-restore.dto.ts | `SoftDeleteRestoreDto`: one request and one response shape per contract | US-DOC01-009 | API-DOC-10 | ST-DOC01-009-BE-04 |
| {blue}ai/libs/storage/soft_delete_restore_step.py{/blue} | {blue}`SoftDeleteRestoreStep`: run() (works through platform_client; never touches the database){/blue} | US-DOC01-009 | - | ST-DOC01-009-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SoftDeleteRestoreService.restoreDocument | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, SoftDeleteRestoreRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as SoftDeleteRestoreController
  participant G as AccessGuard
  participant S as SoftDeleteRestoreService
  participant R as SoftDeleteRestoreRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/restore
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: restoreDocument
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.10 US-DOC01-010 - Pluggable storage backends: server rules (Backend)

Contracts: owns API-ENG-04, API-ENG-05, API-ENG-06; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/documents/pluggable-storage-backends.controller.ts | `PluggableStorageBackendsController`: listStorageBackends(), updateStorageBackend(), testStorageBackend() | US-DOC01-010 | API-ENG-04, API-ENG-05, API-ENG-06 | ST-DOC01-010-BE-01 |
| backend/libs/documents/src/services/pluggable-storage-backends.service.ts | `PluggableStorageBackendsService`: listStorageBackends(), updateStorageBackend(), testStorageBackend() | US-DOC01-010 | API-ENG-04, API-ENG-05, API-ENG-06 | ST-DOC01-010-BE-02 |
| backend/libs/documents/src/repositories/pluggable-storage-backends/contract.ts, database.ts, index.ts | `PluggableStorageBackendsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-DOC01-010 | - | ST-DOC01-010-BE-03 |
| backend/apps/platform-api/src/dtos/documents/pluggable-storage-backends.dto.ts | `PluggableStorageBackendsDto`: one request and one response shape per contract | US-DOC01-010 | API-ENG-04, API-ENG-05, API-ENG-06 | ST-DOC01-010-BE-04 |
| {blue}ai/libs/storage/pluggable_storage_backends_step.py{/blue} | {blue}`PluggableStorageBackendsStep`: run() (works through platform_client; never touches the database){/blue} | US-DOC01-010 | - | ST-DOC01-010-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PluggableStorageBackendsService.listStorageBackends | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, PluggableStorageBackendsRepository.list |
| PluggableStorageBackendsService.updateStorageBackend | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PluggableStorageBackendsRepository.save, AuditWriter.write |
| PluggableStorageBackendsService.testStorageBackend | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PluggableStorageBackendsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as PluggableStorageBackendsController
  participant G as AccessGuard
  participant S as PluggableStorageBackendsService
  participant R as PluggableStorageBackendsRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/engines/storage
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listStorageBackends
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.11 US-DOC01-011 - Check access, input limits and audit of document repository, versions, retention and recycle bin end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/doc/test_security.py | `DocumentsSecurityPack`: runs the security cases against every operation of the epic | US-DOC01-011 | all of the epic | ST-DOC01-011-IN-01 |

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
| API-DOC-06 | listDocuments | GET /api/v1/documents | US-DOC01-004 | US-DOC01-001 |
| API-DOC-07 | getDocument | GET /api/v1/documents/{document_id} | US-DOC01-004 | US-DOC01-001, US-DOC01-002 |
| API-DOC-09 | deleteDocument | DELETE /api/v1/documents/{document_id} | US-DOC01-007 | US-DOC01-001 |
| API-DOC-15 | setLegalHold | PUT /api/v1/documents/{document_id}/legal-hold | US-DOC01-008 | consuming applications and SDK |
| API-DOC-16 | releaseLegalHold | DELETE /api/v1/documents/{document_id}/legal-hold | US-DOC01-008 | consuming applications and SDK |
| API-DOC-10 | restoreDocument | POST /api/v1/documents/{document_id}/restore | US-DOC01-009 | US-DOC01-001 |
| API-DOC-12 | listDocumentVersions | GET /api/v1/documents/{document_id}/versions | US-DOC01-005 | US-DOC01-002 |
| API-DOC-14 | createDocumentVersion | POST /api/v1/documents/{document_id}/versions | US-DOC01-005 | consuming applications and SDK |
| API-DOC-13 | getDocumentVersion | GET /api/v1/documents/{document_id}/versions/{version_id} | US-DOC01-005 | US-DOC01-002 |
| API-ENG-04 | listStorageBackends | GET /api/v1/engines/storage | US-DOC01-010 | consuming applications and SDK |
| API-ENG-05 | updateStorageBackend | PATCH /api/v1/engines/storage/{backend_id} | US-DOC01-010 | consuming applications and SDK |
| API-ENG-06 | testStorageBackend | POST /api/v1/engines/storage/{backend_id}/test | US-DOC01-010 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-DOC01-004 · API-DOC-06, API-DOC-07 | AccessGuard.canActivate | ST-DOC01-004-BE-01 | AC-SEC-DOC-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same o... | US-DOC01-009 · API-DOC-10 | AccessGuard.canActivate | ST-DOC01-009-BE-01 | AC-SEC-TADM-24-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-DOC01-009 · API-DOC-10 | TenantScopeFilter.apply | ST-DOC01-009-BE-01 | AC-SEC-TADM-24-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same o... | US-DOC01-008 · API-DOC-15, API-DOC-16 | AccessGuard.canActivate | ST-DOC01-008-BE-01 | AC-SEC-TADM-27-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-DOC01-008 · API-DOC-15, API-DOC-16 | TenantScopeFilter.apply | ST-DOC01-008-BE-01 | AC-SEC-TADM-27-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-DOC01-004 · API-DOC-06, API-DOC-07 | RequestValidator.validate | ST-DOC01-004-BE-02 | AC-SEC-DOC-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-DOC01-009 · API-DOC-10 | RequestValidator.validate | ST-DOC01-009-BE-02 | AC-SEC-TADM-24-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-DOC01-008 · API-DOC-15, API-DOC-16 | RequestValidator.validate | ST-DOC01-008-BE-02 | AC-SEC-TADM-27-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-DOC01-004 · API-DOC-06, API-DOC-07 | RateLimiter.check | ST-DOC01-004-BE-02 | AC-SEC-DOC-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-DOC01-008 · API-DOC-15, API-DOC-16 | IdempotencyInterceptor.intercept | ST-DOC01-008-BE-02 | AC-SEC-TADM-27-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-DOC01-009 · API-DOC-10 | FileInspector.inspect | ST-DOC01-009-BE-02 | AC-SEC-TADM-24-04 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-DOC01-004 · API-DOC-06, API-DOC-07 | AuditWriter.write | ST-DOC01-004-BE-02 | AC-SEC-DOC-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-DOC01-008 · API-DOC-15, API-DOC-16 | AuditWriter.write | ST-DOC01-008-BE-02 | AC-SEC-TADM-27-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, per-tenant key wrapping | Built before this epic in the build order | Baseline merged in sprint 1 |
| Ingestion and validation | INTERNAL-CONFIRMED | EPIC-ING-01, EPIC-VAL-01 (batch 2) | createDocument (API-DOC-01) | Fake or in-memory stand-in behind the same interface | Batch 2 epics written |
| Object storage | EXTERNAL-CONFIRMED | - | S3-compatible storage behind libs/storage | Real service or the test-data scripts | Storage chosen in the deployment epic |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-CMP-01 | Documents (stored files and versions) (INTERNAL-CONFIRMED) | Document and version references |
| EPIC-EXT-01 | Documents (stored files and versions) (INTERNAL-CONFIRMED) | Document and version references |
| EPIC-FBK-01 | Documents (INTERNAL-CONFIRMED) | Document and version references |
| EPIC-GEN-01 | Documents (stored files and versions) (INTERNAL-CONFIRMED) | Document and version references |
| EPIC-INS-01 | Documents (stored files and versions) (INTERNAL-CONFIRMED) | Document and version references |
| EPIC-OPS-01 | Documents (stored files and versions) (INTERNAL-CONFIRMED) | Document and version references |
| EPIC-PUB-01 | Documents (stored files and versions) (INTERNAL-CONFIRMED) | Document and version references |
| EPIC-RCH-01 | Documents (stored files and versions) (INTERNAL-CONFIRMED) | Document and version references |
| EPIC-RDX-01 | Documents (stored files and versions) (INTERNAL-CONFIRMED) | Document and version references |
| EPIC-REV-01 | Documents (stored files and versions) (INTERNAL-CONFIRMED) | Document and version references |
| EPIC-SRC-01 | Documents (stored files and versions) (INTERNAL-CONFIRMED) | Document and version references |
| EPIC-STR-01 | Documents (stored files and versions) (INTERNAL-CONFIRMED) | Document and version references |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-DOC01-003 - Secure document storage: platform rules | Platform rules, no route of its own |
| 2 | US-DOC01-004 - Document metadata catalogue: server rules | Owns the contracts the screens use |
| 3 | US-DOC01-005 - Version management: server rules | Owns the contracts the screens use |
| 4 | US-DOC01-006 - Version linkage for dependent data: platform rules | Platform rules, no route of its own |
| 5 | US-DOC01-007 - Document lifecycle states: server rules | Owns the contracts the screens use |
| 6 | US-DOC01-008 - Retention & legal hold: server rules | Owns the contracts the screens use |
| 7 | US-DOC01-009 - Soft delete & restore: server rules | Owns the contracts the screens use |
| 8 | US-DOC01-010 - Pluggable storage backends: server rules | Owns the contracts the screens use |
| 9 | US-DOC01-001 - Documents screen | Uses the contracts built before |
| 10 | US-DOC01-002 - Retention and Recycle Bin screen | Uses the contracts built before |
| 11 | US-DOC01-011 - Check access, input limits and audit of document repository, versions, retention and recycle bin end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 45 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 31 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 14 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 19 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 33 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 31 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W4, W5 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| TADM-24 Filters | Which details must the list show and search by? (CQ-21) | Customer (KCHSL) |
| TADM-24 | The details the list shows are not agreed. | Product owner and KCHSL |
| TADM-24 | Not drawn: Opening a document | Product owner |
| TADM-27 Retention policy | What retention and restore periods apply? (CQ-24) | Customer (KCHSL) |
| TADM-27 | The periods are not agreed. | Product owner and KCHSL |
| TADM-27 | Not drawn: Permanent removal from the bin | Product owner |
| W4 | Assumed - confirm: carrying feedback over to a new version is a separate action chosen by a person. | Customer (KCHSL) |
| W5 | Assumed - confirm: the length of the recycle period and retention periods are set per tenant. | Customer (KCHSL) |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 13.1 Release R41, Sprint S79; 14 Dec 2026

Story US-DOC01-003 added the lock, the tenant keys and the secure storage decorator.

| Where | Added or decided | Why |
|---|---|---|
| storage/document-encryption | AES-256-GCM lock tied to the tenant | AC-DOC-02, AC-DOC-03 |
| storage/tenant-keys | One key per tenant; port for a customer-held key | AC-DOC-03, AC-DOC-04 |
| EncryptedDocumentStorage | Locked write, tenant-checked read, audit of write, read and removal | AC-DOC-01, AC-DOC-05 |
| Not built here | Customer-held keys, object storage, read route | Later |

### 13.2 Release R41, Sprint S80; 14 Dec 2026

Story US-DOC01-004 added the catalogue rules, a keyset store, a service and two routes.

| Where | Added or decided | Why |
|---|---|---|
| catalogue-rules | Sorts, cursor tied to the sort, query and path checks | AC-DOC-07, AC-DOC-10 |
| repositories/document-catalogue | Pages of the documents of one tenant, filters and search | AC-DOC-06, AC-DOC-07, AC-DOC-09 |
| DocumentCatalogueService | List and get one with history; refusals recorded | AC-DOC-08, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04 |
| Not built here | Per-document rights, date filters | Later |

### 13.3 Release R41, Sprint S81; 14 Dec 2026

Story US-DOC01-005 added the version table, the version rules and store, the checks of a new file, a service and three routes.

| Where | Added or decided | Why |
|---|---|---|
| version-rules | Identifier, number and page checks; cursor | AC-DOC-12, AC-DOC-13 |
| repositories/version-management | Versions of one document, first version read from the document row, new version written with the document change | AC-DOC-11, AC-DOC-12, AC-DOC-14 |
| version-checks | The upload checks for a new file; a failing file adds nothing | AC-DOC-14, AC-SEC-DOC-03 |
| VersionManagementService | List, get, add; refusals recorded; same key gives the same result | AC-DOC-11, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04 |
| Not built here | Linking results to versions; download of a file | US-DOC01-006 and later |

### 13.4 Release R42, Sprint S82; 14 Dec 2026

Story US-DOC01-006 added a policy and a rules class for version linkage.

| Where | Added or decided | Why |
|---|---|---|
| policies/version-linkage | Version choice, kept-with-version, carry-over decision | AC-DOC-15, AC-DOC-16, AC-DOC-17, AC-DOC-18 |
| VersionLinkageForDependentDataRules | Four rules over the version store; refusals recorded | AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04 |
| Not built here | The dependent data and the carry-over action | Later modules |

### 13.5 Release R42, Sprint S83; 14 Dec 2026

Story US-DOC01-007 added the lifecycle policy, store, service and the delete route.

| Where | Added or decided | Why |
|---|---|---|
| policies/document-lifecycle-states | Six states, default moves and roles, clear refusal reasons | AC-DOC-19, AC-DOC-20, AC-DOC-21 |
| DocumentLifecycleStatesRepository | Move and record in one transaction; Deleted hides the document | AC-DOC-22, AC-DOC-23 |
| DocumentLifecycleStatesService | Delete (API-DOC-09), move, history; refusals audited | AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04 |

### 13.6 Release R42, Sprint S84; 14 Dec 2026

Story US-DOC01-008 added the retention policy, the retention store, the service and the two legal-hold routes.

| Where | Added or decided | Why |
|---|---|---|
| policies/retention-legal-hold | Purge day, look-ahead cutoff, hold roles, rules | AC-DOC-24 |
| RetentionLegalHoldRepository | Hold, release, due list, purge only while no hold stands | AC-DOC-24 |
| RetentionLegalHoldService | API-DOC-15, API-DOC-16, due list, purge run; every hold, release and purge audited | AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04 |

### 13.7 Release R43, Sprint S85; 14 Dec 2026

Story US-DOC01-009 added the recycle-bin policy, store, service and the restore route.

| Where | Added or decided | Why |
|---|---|---|
| policies/soft-delete-restore | Restore deadline and window test, clean-up cutoff, state after restore | AC-DOC-25 |
| SoftDeleteRestoreRepository | Bin list, find with earlier state, restore with record, expired documents (never on hold) | AC-DOC-26, AC-DOC-27 |
| SoftDeleteRestoreService | API-DOC-10, bin view, clean-up run; restore and removal audited | AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04 |

### 13.8 Release R43, Sprint S86; 14 Dec 2026

Story US-DOC01-010 added the storage-backend rules, store, service, routes and the start-up check.

| Where | Added or decided | Why |
|---|---|---|
| storage-backend-rules | Five kinds, settings per kind, change checks, cursor | AC-DOC-28, AC-DOC-30 |
| PluggableStorageBackendsRepository | Backends table, one in use, tests recorded | AC-DOC-29 |
| PluggableStorageBackendsService | API-ENG-04, 05, 06; sealed secret; start-up check; audited | AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04 |

### 13.9 Release R43, Sprint S87; 14 Dec 2026

Story US-DOC01-011 added no new code files; it added the security pack and changed the audit detail of delete, restore and legal hold.

| Where | Added or decided | Why |
|---|---|---|
| Security pack | Every operation of the epic by caller type and hostile input | AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04 |
