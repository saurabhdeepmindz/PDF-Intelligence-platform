# LLD - EPIC-RDX-01 Redaction, signatures and compliance

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-RDX-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-RDX-01 Redaction, signatures and compliance |
| Module | M017 Redaction, Signatures & Compliance |
| Stories | 7 (0 Frontend, 6 Backend, 1 Integration) |
| Contracts owned | 3 |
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
| Front-end feature `frontend/src/features/documents` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| Python library `ai/libs/redaction` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/redaction` | Domain | Exists from the scaffold: extend | works through platform_client only |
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
| US-RDX01-001 | The structure (text blocks) of the document; the tables `redactions`, `redaction_items` and `redaction_types` | `redactions` and `redaction_items` (a proposal and its finds: place, confidence, hidden preview; never the data found), `redaction_types` (the data types of a tenant) | Every row carries the tenant identifier; a proposal and its items are written in one transaction |
| US-RDX01-002 | The proposal and its finds (`redactions`, `redaction_items`); the structure of the document | The decisions and the finds added by a person; the status and the new version number of the proposal; a new version of the document (through the version service) | Every row carries the tenant identifier; a proposal is claimed, then applied once |
| US-RDX01-003 | The stored file of the document; the table `trusted_authorities` | `trusted_authorities` (the public certificate of each authority a tenant trusts, its fingerprint and end date; never a private key); nothing about the signatures checked is kept | Every row carries the tenant identifier; a name and a certificate are kept once per tenant |
| US-RDX01-004 | The stored file of the document; the table `signing_identities` | `signing_identities` (the certificate in the open and the private key sealed with the platform key, its fingerprint and end date); a new version of the document (through the version service) | Every row carries the tenant identifier; a name and a certificate are kept once per tenant; the key is never returned or logged |
| US-RDX01-005 | The data types of the tenant (`redaction_types`) | Nothing of its own; the map of values is kept in memory for one request only and is never written | The record in the audit trail has numbers only (how many values, by type), never a value |
| US-RDX01-006 | The documents of the tenant (catalogue and text); the table `subject_requests` | `subject_requests` (kind, status, dates, counts, where the data was found, the length of the value; never the value); new versions of the documents concerned | Every row carries the tenant identifier; the value looked for is held in memory while the request runs and is never kept or logged |
| US-RDX01-007 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-RDX01-001 - PII / sensitive data detection: server rules (Backend)

Contracts: owns API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43; uses none. Screens: none. Built at S175: the detection is done by patterns and checks (Aadhaar with its check digit, PAN, phone, e-mail, bank account after a word naming an account, IFSC) and by masks of the tenant, in the request; no pattern language of the tenant is run, so no pattern can run for long; the data found is never kept.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/redaction/pii-sensitive-data-detection.controller.ts | `PiiSensitiveDataDetectionController`: createRedaction(), getRedaction(), createRedactionType(), listRedactionTypes() | US-RDX01-001 | API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43 | ST-RDX01-001-BE-01 |
| backend/libs/documents/src/services/pii-sensitive-data-detection.service.ts | `PiiSensitiveDataDetectionService`: create() (role, document of the tenant, request, text of the structure, finds, one transaction, audit), read() | US-RDX01-001 | API-DOC-29, API-DOC-41 | ST-RDX01-001-BE-02 |
| backend/libs/documents/src/services/redaction-types.service.ts | `RedactionTypesService`: create(), list() | US-RDX01-001 | API-DOC-42, API-DOC-43 | ST-RDX01-001-BE-02 |
| backend/libs/documents/src/redaction/detectors.ts, redaction-model.ts | `detect()`, `verhoeff()`, `levelOf()`, `previewOf()`, `detectRequest()`, `customTypeRequest()`: the types, the checks, the confidence, the masks of a tenant | US-RDX01-001 | API-DOC-29, API-DOC-42 | ST-RDX01-001-BE-02 |
| backend/libs/documents/src/repositories/redactions/contract.ts, database.ts, index.ts | `RedactionsRepository`: save() (a proposal and its items in one transaction), find() (the tables `redactions` and `redaction_items`, rule B5) | US-RDX01-001 | - | ST-RDX01-001-BE-03 |
| backend/libs/documents/src/repositories/redaction-types/contract.ts, database.ts, index.ts | `RedactionTypesRepository`: save(), list() (the table `redaction_types`, rule B5) | US-RDX01-001 | - | ST-RDX01-001-BE-03 |
| backend/apps/platform-api/src/dtos/redaction/pii-sensitive-data-detection.dto.ts | `PiiSensitiveDataDetectionDto`: toRedaction(), toType() | US-RDX01-001 | API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43 | ST-RDX01-001-BE-04 |
| {blue}ai/libs/redaction/pii_sensitive_data_detection_step.py{/blue} | {blue}`PIISensitiveDataDetectionStep`: run() (not built: the finds are made in the request){/blue} | US-RDX01-001 | - | ST-RDX01-001-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PiiSensitiveDataDetectionService.create | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PIISensitiveDataDetectionRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as PIISensitiveDataDetectionController
  participant G as AccessGuard
  participant S as PIISensitiveDataDetectionService
  participant R as PIISensitiveDataDetectionRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/redactions
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: createRedaction
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.2 US-RDX01-002 - Redaction: platform rules (Backend)

Contracts: owns API-DOC-44, API-DOC-45, API-DOC-46; uses API-DOC-29 and API-DOC-14. Screens: none. Built at S176: a person approves or rejects each find or adds one, and applying the proposal makes a new version of the document written again from its text with the taken-out parts replaced by a mark; the earlier versions stay. A new setting of the tenant, require_redaction_review (on by default), says whether undecided finds are taken out without approval.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/redaction/redaction.controller.ts | `RedactionController`: addRedactionItems(), decideRedaction(), applyRedaction() | US-RDX01-002 | API-DOC-44, API-DOC-45, API-DOC-46 | ST-RDX01-002-BE-01 |
| backend/libs/documents/src/services/redaction.service.ts | `RedactionService`: addItems(), decide(), apply() (role, own proposal, text of the same version, claim, new version, audit) | US-RDX01-002 | API-DOC-44, API-DOC-45, API-DOC-46 | ST-RDX01-002-BE-01 |
| backend/libs/documents/src/redaction/redaction-apply.ts, redaction-requests.ts | `chosen()`, `misfits()`, `redactText()`, `redactedPdf()`, `textBlocks()`, `addItemsRequest()`, `decisionsRequest()`: the decision of each rule, no I/O | US-RDX01-002 | API-DOC-44, API-DOC-45, API-DOC-46 | ST-RDX01-002-BE-02 |
| backend/libs/documents/src/repositories/redactions/contract.ts, database.ts | `RedactionsRepository`: addItems(), decide(), claim(), release(), finish() (a proposal is applied once) | US-RDX01-002 | - | ST-RDX01-002-BE-01 |
| backend/libs/tenancy/src/tenant-settings-rules.ts | the tenant setting `require_redaction_review` (on by default) | US-RDX01-002 | - | ST-RDX01-002-BE-01 |
| {blue}ai/libs/redaction/redaction_step.py{/blue} | {blue}`RedactionStep`: run() (not built: the new version is made in the request){/blue} | US-RDX01-002 | - | ST-RDX01-002-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| RedactionRules.checkFR130_1 | Apply requirement FR-130.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| RedactionRules.checkFR130_2 | Apply requirement FR-130.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| RedactionRules.checkFR130_3 | Apply requirement FR-130.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| RedactionRules.checkFR130_4 | Apply requirement FR-130.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| RedactionRules.checkFR130_5 | Apply requirement FR-130.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as RedactionRules
  participant P as RedactionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.3 US-RDX01-003 - Digital signature verification: server rules (Backend)

Contracts: owns API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49; uses none. Screens: none. Built at S177: every signature of a stored PDF is checked (the digest of the signed parts, the signature of the signer's key, the certificate dates at the time of signing, the chain to an authority the tenant trusts) and answered with its own status and reasons; the tenant keeps its list of trusted authorities (only public certificates). Revocation of certificates is not checked.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/redaction/digital-signature-verification.controller.ts | `DigitalSignatureVerificationController`: verifySignatures(), createTrustedAuthority(), listTrustedAuthorities(), deleteTrustedAuthority() | US-RDX01-003 | API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49 | ST-RDX01-003-BE-01 |
| backend/libs/documents/src/services/digital-signature-verification.service.ts | `DigitalSignatureVerificationService`: verify() (role, own document, stored file, trusted list, audit of numbers) | US-RDX01-003 | API-DOC-30 | ST-RDX01-003-BE-01 |
| backend/libs/documents/src/signatures/der.ts, pdf-signatures.ts, cms-check.ts, trust.ts, verify-signatures.ts | `read()`, `findSignatures()`, `checkSignature()`, `trustOf()`, `whoIs()`, `verifySignatures()`: the rules of each check, own code on the standard library, no I/O | US-RDX01-003 | API-DOC-30 | ST-RDX01-003-BE-02 |
| backend/libs/documents/src/services/trusted-authorities.service.ts | `TrustedAuthoritiesService`: create(), list(), remove() (one real authority certificate, at most 50 per tenant) | US-RDX01-003 | API-DOC-47, API-DOC-48, API-DOC-49 | ST-RDX01-003-BE-03 |
| backend/libs/documents/src/repositories/trusted-authorities/contract.ts, database.ts, index.ts | `TrustedAuthoritiesRepository`: save(), list(), remove() (the only code that touches PostgreSQL, rule B5) | US-RDX01-003 | - | ST-RDX01-003-BE-03 |
| backend/apps/platform-api/src/dtos/redaction/digital-signature-verification.dto.ts | `DigitalSignatureVerificationDto`: toVerification(), toAuthority() | US-RDX01-003 | API-DOC-30, API-DOC-47, API-DOC-48 | ST-RDX01-003-BE-04 |
| {blue}ai/libs/model_gateway/digital_signature_verification_step.py{/blue} | {blue}`DigitalSignatureVerificationStep`: run() (not built: the check is made in the request){/blue} | US-RDX01-003 | - | ST-RDX01-003-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DigitalSignatureVerificationService.verify | Guard checks role and tenant; find the document of the tenant; read the stored file; read the trusted authorities of the tenant; check each signature; write the audit entry (numbers only) | AccessGuard.canActivate, DocumentsRepository.find, DocumentStorage.read, TrustedAuthoritiesRepository.list, AuditWriter.write |
| TrustedAuthoritiesService.create | Guard checks role and tenant; validate name and one authority certificate; refuse a repeat or the 51st; save; write the audit entry (fingerprint) | AccessGuard.canActivate, TrustedAuthoritiesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as DigitalSignatureVerificationController
  participant G as AccessGuard
  participant S as DigitalSignatureVerificationService
  participant R as DigitalSignatureVerificationRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/signatures/verify
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: verifySignatures
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.4 US-RDX01-004 - Digital / e-signing: server rules (Backend)

Contracts: owns API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52; uses API-DOC-14 (new version) and API-DOC-30 (to check the result). Screens: none. Built at S178: the tenant gives the certificate and the private key of a signer once (the key is kept sealed, never shown again); a document is then signed with that identity by a signing provider chosen for the identity, and the signed file becomes the new version, the first stays. The provider is a separate, replaceable piece; the one built signs on the platform; a provider that sends the file to an outside service is not built. The signature is not drawn on a page.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/redaction/digital-e-signing.controller.ts | `DigitalESigningController`: signDocument(), createSigningIdentity(), listSigningIdentities(), deleteSigningIdentity() | US-RDX01-004 | API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52 | ST-RDX01-004-BE-01 |
| backend/libs/documents/src/services/document-signing.service.ts | `DocumentSigningService`: sign() (role, own document, own identity, key opened for the moment, provider, check of the result, new version, audit) | US-RDX01-004 | API-DOC-31 | ST-RDX01-004-BE-01 |
| backend/libs/documents/src/signatures/der-build.ts, cms-sign.ts, pdf-sign.ts, signing-provider.ts | `tlv()`, `buildSignature()`, `addSignature()`, `SigningProvider`, `BuiltInSigningProvider`, `providerList()`: the rules of the signature, own code on the standard library, no I/O | US-RDX01-004 | API-DOC-31 | ST-RDX01-004-BE-02 |
| backend/libs/documents/src/services/signing-identities.service.ts | `SigningIdentitiesService`: create(), list(), remove() (key belongs to the certificate, sealed, at most 50 per tenant) | US-RDX01-004 | API-DOC-50, API-DOC-51, API-DOC-52 | ST-RDX01-004-BE-03 |
| backend/libs/documents/src/repositories/signing-identities/contract.ts, database.ts, index.ts | `SigningIdentitiesRepository`: save(), list(), find(), remove() (the only code that touches PostgreSQL, rule B5) | US-RDX01-004 | - | ST-RDX01-004-BE-03 |
| backend/apps/platform-api/src/dtos/redaction/digital-e-signing.dto.ts | `DigitalESigningDto`: toSigned(), toIdentity() | US-RDX01-004 | API-DOC-31, API-DOC-50, API-DOC-51 | ST-RDX01-004-BE-04 |
| {blue}ai/libs/redaction/digital_e_signing_step.py{/blue} | {blue}`DigitalESigningStep`: run() (not built: the signature is made in the request){/blue} | US-RDX01-004 | - | ST-RDX01-004-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DocumentSigningService.sign | Guard checks role and tenant; find the document and the identity of the tenant; validate the body; open the sealed key; sign by the provider; check the result reads back; store the new version; write the audit entry (identity and versions, never the key) | AccessGuard.canActivate, DocumentsRepository.find, SigningIdentitiesRepository.find, SecretSealer.open, DocumentStorage.read, VersionManagementService.createDocumentVersion, AuditWriter.write |
| SigningIdentitiesService.create | Guard checks role and tenant; validate the fields; check that the key belongs to the certificate and is a kind that can sign; seal the key; save; write the audit entry (fingerprint) | AccessGuard.canActivate, SecretSealer.seal, SigningIdentitiesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as DigitalESigningController
  participant G as AccessGuard
  participant S as DigitalESigningService
  participant R as DigitalESigningRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/signatures
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: signDocument
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.5 US-RDX01-005 - Data masking for AI: platform rules (Backend)

Contracts: owns none; uses API-DOC-42 (the data types a tenant adds). Screens: none. Built at S179: a rule inside the operations that send text to an AI model (asking a document, asking a collection). When the model runs outside the platform (it says so with `external`), every personal or sensitive value that detection knows, and every type the tenant added, is replaced by a placeholder such as [AADHAAR_1] before the model sees the question and the passages; the answer gets the values back, and the sources still tie to the original text. Each request is recorded with numbers only. A model that runs inside the platform is not masked. No model outside the platform is connected yet; the rule is in place for the day one is.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/documents/src/services/ai-masking.service.ts | `AiMaskingService`: guard() (wraps a question model: masks the input, restores the answer, translates the sources, writes the record) | US-RDX01-005 | - | ST-RDX01-005-BE-01 |
| backend/libs/documents/src/redaction/masking.ts | `MaskSession`: mask(), restore(), stats(); `toOriginal()`: the decision of each rule, no I/O | US-RDX01-005 | - | ST-RDX01-005-BE-02 |
| backend/libs/documents/src/services/question-answering.service.ts, collection-chat.service.ts | the operations that call the model take the guard (one optional constructor argument) | US-RDX01-005 | - | ST-RDX01-005-BE-01 |
| {blue}ai/libs/redaction/data_masking_for_ai_step.py{/blue} | {blue}`DataMaskingForAIStep`: run() (not built: the rule runs inside the request){/blue} | US-RDX01-005 | - | ST-RDX01-005-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AiMaskingService.guard | Same model when it is not external; else read the data types of the tenant; mask the question and the passages with one map; write the record (numbers only); call the model; restore the answer; translate the sources back to the original text | RedactionTypesRepository.list, AuditWriter.write, detection (US-RDX01-001) |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as DataMaskingForAIRules
  participant P as DataMaskingForAIPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-RDX01-006 - Consent & data-protection controls: platform rules (Backend)

Contracts: owns API-DOC-53, API-DOC-54, API-DOC-55; uses API-DOC-14 (new version). Screens: none. Built at S180: a caller makes a data-subject request (access, correction or erasure) with the value to look for; the platform looks for it in the text of the documents of the tenant, records the request with its status and dates (received, due after 30 days, completed), and for a correction or an erasure writes each document concerned again as a new version. The value is never kept. Purpose limitation: a request can be limited to the documents whose metadata purpose is a given value, so the purpose a document was collected for (kept as client metadata) decides what a request reaches. Residency: the region of a tenant is the existing tenant setting; a request does not move data. Earlier versions and results made from them are not removed (open point).

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/redaction/consent-data-protection-controls.controller.ts | `ConsentDataProtectionControlsController`: createDataSubjectRequest(), listDataSubjectRequests(), getDataSubjectRequest() | US-RDX01-006 | API-DOC-53, API-DOC-54, API-DOC-55 | ST-RDX01-006-BE-01 |
| backend/libs/documents/src/services/data-subject-requests.service.ts | `DataSubjectRequestsService`: create(), list(), read() (role, documents of the tenant, purpose, new versions, record, audit of numbers) | US-RDX01-006 | API-DOC-53, API-DOC-54, API-DOC-55 | ST-RDX01-006-BE-01 |
| backend/libs/documents/src/redaction/subject-request-model.ts | `subjectRequest()`, `placesOf()`: the decision of each rule, no I/O | US-RDX01-006 | API-DOC-53 | ST-RDX01-006-BE-02 |
| backend/libs/documents/src/repositories/data-subject-requests/contract.ts, database.ts, index.ts | `SubjectRequestsRepository`: save(), find(), list() (the only code that touches PostgreSQL, rule B5) | US-RDX01-006 | - | ST-RDX01-006-BE-03 |
| backend/apps/platform-api/src/dtos/redaction/consent-data-protection-controls.dto.ts | `ConsentDataProtectionControlsDto`: toRequest() | US-RDX01-006 | API-DOC-53, API-DOC-54, API-DOC-55 | ST-RDX01-006-BE-04 |
| {blue}ai/libs/model_gateway/consent_data_protection_controls_step.py{/blue} | {blue}`ConsentDataProtectionControlsStep`: run() (not built: the request is carried out in the call){/blue} | US-RDX01-006 | - | ST-RDX01-006-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DataSubjectRequestsService.create | Guard checks role and tenant; validate the request; read the documents of the tenant (newest 200, purpose when given); find the value in each; for a correction or erasure write a new version; record the request (never the value); write the audit entry (numbers) | AccessGuard.canActivate, DocumentCatalogue.list, StructuredOutputService.getContentStructure, VersionManagementService.createDocumentVersion, SubjectRequestsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as ConsentDataProtectionControlsRules
  participant P as ConsentDataProtectionControlsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.7 US-RDX01-007 - Check access, input limits and audit of redaction, signatures and compliance end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/rdx/test_security.py | `RDXSecurityPack`: runs the security cases against every operation of the epic | US-RDX01-007 | all of the epic | ST-RDX01-007-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| RDXSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-DOC-29 | createRedaction | POST /api/v1/documents/{document_id}/redactions | US-RDX01-001 | consuming applications and SDK |
| API-DOC-41 | getRedaction | GET /api/v1/documents/{document_id}/redactions/{redaction_id} | US-RDX01-001 | consuming applications and SDK |
| API-DOC-42 | createRedactionType | POST /api/v1/redaction-types | US-RDX01-001 | consuming applications and SDK |
| API-DOC-43 | listRedactionTypes | GET /api/v1/redaction-types | US-RDX01-001 | consuming applications and SDK |
| API-DOC-44 | addRedactionItems | POST /api/v1/documents/{document_id}/redactions/{redaction_id}/items | US-RDX01-002 | consuming applications and SDK |
| API-DOC-45 | decideRedaction | PUT /api/v1/documents/{document_id}/redactions/{redaction_id}/decisions | US-RDX01-002 | consuming applications and SDK |
| API-DOC-46 | applyRedaction | POST /api/v1/documents/{document_id}/redactions/{redaction_id}/apply | US-RDX01-002 | consuming applications and SDK |
| API-DOC-31 | signDocument | POST /api/v1/documents/{document_id}/signatures | US-RDX01-004 | consuming applications and SDK |
| API-DOC-30 | verifySignatures | POST /api/v1/documents/{document_id}/signatures/verify | US-RDX01-003 | consuming applications and SDK |
| API-DOC-47 | createTrustedAuthority | POST /api/v1/trusted-authorities | US-RDX01-003 | consuming applications and SDK |
| API-DOC-48 | listTrustedAuthorities | GET /api/v1/trusted-authorities | US-RDX01-003 | consuming applications and SDK |
| API-DOC-49 | deleteTrustedAuthority | DELETE /api/v1/trusted-authorities/{authority_id} | US-RDX01-003 | consuming applications and SDK |
| API-DOC-50 | createSigningIdentity | POST /api/v1/signing-identities | US-RDX01-004 | consuming applications and SDK |
| API-DOC-51 | listSigningIdentities | GET /api/v1/signing-identities | US-RDX01-004 | consuming applications and SDK |
| API-DOC-52 | deleteSigningIdentity | DELETE /api/v1/signing-identities/{identity_id} | US-RDX01-004 | consuming applications and SDK |
| API-DOC-53 | createDataSubjectRequest | POST /api/v1/data-subject-requests | US-RDX01-006 | consuming applications and SDK |
| API-DOC-54 | listDataSubjectRequests | GET /api/v1/data-subject-requests | US-RDX01-006 | consuming applications and SDK |
| API-DOC-55 | getDataSubjectRequest | GET /api/v1/data-subject-requests/{request_id} | US-RDX01-006 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-RDX01-001 · API-DOC-29 | AccessGuard.canActivate | ST-RDX01-001-BE-01 | AC-SEC-RDX-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-RDX01-001 · API-DOC-29 | RequestValidator.validate | ST-RDX01-001-BE-02 | AC-SEC-RDX-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-RDX01-001 · API-DOC-29 | RateLimiter.check | ST-RDX01-001-BE-02 | AC-SEC-RDX-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-RDX01-001 · API-DOC-29 | AuditWriter.write | ST-RDX01-001-BE-02 | AC-SEC-RDX-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Documents (stored files and versions) | INTERNAL-CONFIRMED | EPIC-DOC-01 | Document and version references | Built before this epic in the build order | Documents epic merged |
| AI gateway (model calls and prompts) | INTERNAL-CONFIRMED | EPIC-AIG-01 | Model gateway port; prompt library | Built before this epic in the build order | AI gateway epic merged |
| E-signature provider (INT-11) | EXTERNAL-CONFIRMED | - | Provider port; provider open | Real service or the test-data scripts | Customer names the provider |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-PIP-01 | Processing modules (steps a pipeline runs) (INTERNAL-TBD-Future) | Step contract in the pipeline library |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-RDX01-001 - PII / sensitive data detection: server rules | Owns the contracts the screens use |
| 2 | US-RDX01-002 - Redaction: platform rules | Platform rules, no route of its own |
| 3 | US-RDX01-003 - Digital signature verification: server rules | Owns the contracts the screens use |
| 4 | US-RDX01-004 - Digital / e-signing: server rules | Owns the contracts the screens use |
| 5 | US-RDX01-005 - Data masking for AI: platform rules | Platform rules, no route of its own |
| 6 | US-RDX01-006 - Consent & data-protection controls: platform rules | Platform rules, no route of its own |
| 7 | US-RDX01-007 - Check access, input limits and audit of redaction, signatures and compliance end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 28 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 28 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 3 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 16 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W18 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W18 | Assumed - confirm: whether review is always required before removal. | Customer (KCHSL) |
| W18 | The reviewer screen belongs to the later client-side stream. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 6.1.1 Release R70, Sprint S175; 14 Dec 2026

Story US-RDX01-001 built the detection of sensitive data (three new contracts and one updated).

| Where | Added or decided | Why |
|---|---|---|
| redaction/detectors, redaction-model | The six types with checks and confidence, the masks of a tenant, the requests | AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04 |
| services/pii-sensitive-data-detection | Finds, keeps and reads a proposal; refuses documents that are not the caller's or cannot be used | AC-RDX-05, AC-SEC-RDX-01 |
| services/redaction-types | The data types of a tenant, at most 50 | AC-RDX-04 |
| repositories/redactions, redaction-types | Tables redactions, redaction_items and redaction_types | AC-RDX-02, AC-RDX-05 |

### 6.2.1 Release R70, Sprint S176; 14 Dec 2026

Story US-RDX01-002 built the redaction rules (three new contracts, one new tenant setting).

| Where | Added or decided | Why |
|---|---|---|
| redaction/redaction-apply, redaction-requests | Which finds are taken out, the new PDF with the mark, the requests | AC-RDX-06, AC-RDX-07, AC-RDX-08 |
| services/redaction | Adds, decides and applies; claims a proposal so it is applied once; new version through the version service | AC-RDX-09, AC-RDX-10, AC-SEC-RDX-01 |
| repositories/redactions | Decisions with who and when, finds of a person, claim and finish; columns applied_version, applied_by, applied_at, source, decided_by, decided_at | AC-RDX-10 |
| tenant setting require_redaction_review | On by default: only approved finds are taken out | AC-RDX-07, AC-RDX-08 |

### 6.3.1 Release R70, Sprint S177; 14 Dec 2026

Story US-RDX01-003 built the signature check and the trusted list of the tenant (three new contracts, one updated, one new table).

| Where | Added or decided | Why |
|---|---|---|
| signatures/der, pdf-signatures, cms-check, trust, verify-signatures | Reads the signatures of a PDF; checks digest, key, dates and chain; one status with reasons | AC-RDX-11, AC-RDX-12, AC-RDX-14 |
| services/digital-signature-verification | Reads the stored file of the own tenant, applies the trusted list, audit of numbers | AC-RDX-11, AC-SEC-RDX-01, AC-SEC-RDX-04 |
| services/trusted-authorities | One real authority certificate per entry, at most 50 per tenant | AC-RDX-13, AC-SEC-RDX-02 |
| repositories/trusted-authorities | Table trusted_authorities (name and fingerprint once per tenant) | AC-RDX-13 |

### 6.4.1 Release R70, Sprint S178; 14 Dec 2026

Story US-RDX01-004 built the signing of a document and the signing identities of the tenant (three new contracts, one updated, one new table).

| Where | Added or decided | Why |
|---|---|---|
| signatures/der-build, cms-sign, pdf-sign, signing-provider | Writes the signature, adds it to a PDF without touching earlier bytes, the replaceable provider | AC-RDX-15, AC-RDX-16, AC-RDX-17 |
| services/document-signing | Opens the key for the moment of signing, checks the result reads back, stores the new version, audit without the key | AC-RDX-18, AC-RDX-19, AC-SEC-RDX-04 |
| services/signing-identities | Certificate and key that belong together, key sealed, at most 50 per tenant | AC-RDX-19, AC-SEC-RDX-02 |
| repositories/signing-identities | Table signing_identities (name and fingerprint once per tenant) | AC-RDX-17 |

### 6.5.1 Release R70, Sprint S179; 14 Dec 2026

Story US-RDX01-005 built the masking rule for AI (no contract of its own).

| Where | Added or decided | Why |
|---|---|---|
| redaction/masking | Placeholders, restore, translation of positions back to the original text | AC-RDX-20, AC-RDX-21 |
| services/ai-masking | Wraps a question model that is external; reads the types of the tenant; the record of numbers | AC-RDX-22, AC-RDX-23, AC-SEC-RDX-04 |
| services/question-answering, collection-chat | Take the guard | AC-RDX-20 |

### 6.6.1 Release R70, Sprint S180; 14 Dec 2026

Story US-RDX01-006 built the data-subject requests (three new contracts, one new table).

| Where | Added or decided | Why |
|---|---|---|
| redaction/subject-request-model | The request (kind, value, corrected value, reference, purpose) and the places of a value in the text | AC-RDX-24, AC-RDX-28 |
| services/data-subject-requests | Looks in the documents of the tenant (purpose limits them), writes new versions, records the request, audit of numbers | AC-RDX-25, AC-RDX-27, AC-SEC-RDX-04 |
| repositories/data-subject-requests | Table subject_requests (status, dates, counts, places) | AC-RDX-27 |

### 6.7.1 Release R70, Sprint S181; 14 Dec 2026

Story US-RDX01-007 added the security pack of the epic.

| Where | Added or decided | Why |
|---|---|---|
| tests/security/rdx | Security pack of the 17 routes of the epic | AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-03, AC-SEC-RDX-04 |
| redaction/redaction-requests.ts (decisionsRequest) | A list of decisions that names the same find twice is refused | AC-SEC-RDX-02 |
