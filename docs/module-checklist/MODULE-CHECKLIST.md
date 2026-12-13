# Module checklist

**Updated 11 Dec 2026 (S27).** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. The master list of modules, the hand-overs between them and the regression releases. A module is complete only when the modules it hands work to or takes work from are built and the hand-overs are tested. Read by `trigger_check.py`. The earlier version with the pipeline columns is in `archive/`.

The order of the modules was confirmed by the product owner on 11 Dec 2026: platform foundation, then the identity, tenant and administration consoles and the APIs, then document processing, then the review, publish and notification modules, then operations (the agreed order is interfaces and administration first, the SDK next, client screens last). Sprint and release numbers are given at sprint planning, not here.

## 1. Modules

| Code | Module | Epic | State | Built | Completion tested | Complete | Open re-tests | Open S1/S2 | UX (screens, states; passing) | Order | Stories | Sub-tasks | Tests |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PLT | Platform epic: no FRD module of its own; serves every module | EPIC-PLT-00-security-baseline | Mapped | - | - | - | 27 | 0 | no screen | 1 | Draft v0.1 (6 stories) | Draft v0.1 (13 cards) | Cases proposed (76), none automated |
| TEN | M020 Multi-Tenancy & Tenant Management | EPIC-TEN-01-tenant-management | Mapped | - | - | - | 6 | 0 | 3, 23; 0 passing (not built) | 2 | Draft v0.1 (11 stories) | Draft v0.1 (39 cards) | Cases proposed (228), none automated |
| IDN | M021 Identity, Access & Security | EPIC-IDN-01-identity-access-and-security | Mapped | - | - | - | 5 | 0 | 6, 47; 0 passing (not built) | 3 | Draft v0.1 (15 stories) | Draft v0.1 (53 cards) | Cases proposed (291), none automated |
| AIG | M022 AI Model Gateway & Prompt Management | EPIC-AIG-01-ai-gateway-and-prompts | Mapped | - | - | - | 6 | 0 | 3, 19; 0 passing (not built) | 4 | Draft v0.1 (13 stories) | Draft v0.1 (52 cards) | Cases proposed (241), none automated |
| PIP | M018 Workflow & Pipeline Orchestration | EPIC-PIP-01-pipelines-and-jobs | Mapped | - | - | - | 10 | 0 | 4, 29; 0 passing (not built) | 5 | Draft v0.1 (13 stories) | Draft v0.1 (55 cards) | Cases proposed (268), none automated |
| ADM | M023 Administration Console | EPIC-ADM-01-administration-consoles | Mapped | - | - | - | 6 | 0 | 4, 23; 0 passing (not built) | 6 | Draft v0.1 (10 stories) | Draft v0.1 (29 cards) | Cases proposed (158), none automated |
| USG | M024 Usage Metering, Quotas & Billing | EPIC-USG-01-usage-quotas-and-billing | Mapped | - | - | - | 5 | 0 | 3, 23; 0 passing (not built) | 7 | Draft v0.1 (9 stories) | Draft v0.1 (33 cards) | Cases proposed (173), none automated |
| AUD | M025 Audit, Observability & Analytics | EPIC-AUD-01-audit-and-analytics | Mapped | - | - | - | 2 | 0 | 3, 16; 0 passing (not built) | 8 | Draft v0.1 (9 stories) | Draft v0.1 (31 cards) | Cases proposed (143), none automated |
| DEV | M019 SDKs, APIs & Developer Experience | EPIC-DEV-01-developer-experience | Mapped | - | - | - | 2 | 0 | 2, 7; 0 passing (not built) | 9 | Draft v0.1 (12 stories) | Draft v0.1 (35 cards) | Cases proposed (213), none automated |
| ING | M001 Document Ingestion & Intake | EPIC-ING-01-document-ingestion-and-intake | Mapped | - | - | - | 4 | 0 | no screen | 10 | Draft v0.1 (10 stories) | Draft v0.1 (42 cards) | Cases proposed (192), none automated |
| VAL | M002 Validation, Preflight & Security Scanning | EPIC-VAL-01-validation-and-security-scanning | Mapped | - | - | - | 5 | 0 | no screen | 11 | Draft v0.1 (8 stories) | Draft v0.1 (22 cards) | Cases proposed (115), none automated |
| OPS | M004 PDF Core Operations (Manipulation Toolkit) | EPIC-OPS-01-pdf-core-operations | Mapped | - | - | - | 3 | 0 | no screen | 12 | Draft v0.1 (10 stories) | Draft v0.1 (44 cards) | Cases proposed (182), none automated |
| DOC | M003 Document Repository, Versioning & Lifecycle | EPIC-DOC-01-documents-versions-and-retention | Mapped | - | - | - | 15 | 0 | 2, 31; 0 passing (not built) | 13 | Draft v0.1 (11 stories) | Draft v0.1 (45 cards) | Cases proposed (208), none automated |
| EXT | M005 Content & Layout Extraction (Native PDFs) | EPIC-EXT-01-content-and-layout-extraction | Mapped | - | - | - | 7 | 0 | no screen | 14 | Draft v0.1 (10 stories) | Draft v0.1 (32 cards) | Cases proposed (153), none automated |
| OCR | M006 OCR & Scanned Document Processing | EPIC-OCR-01-ocr-and-engines | Mapped | - | - | - | 4 | 0 | 1, 3; 0 passing (not built) | 15 | Draft v0.1 (10 stories) | Draft v0.1 (33 cards) | Cases proposed (155), none automated |
| STR | M008 AI Document Structuring | EPIC-STR-01-ai-document-structuring | Mapped | - | - | - | 7 | 0 | no screen | 16 | Draft v0.1 (12 stories) | Draft v0.1 (38 cards) | Cases proposed (191), none automated |
| RCH | M007 Tables, Images, Forms & Rich Element Extraction | EPIC-RCH-01-tables-images-and-forms | Mapped | - | - | - | 4 | 0 | no screen | 17 | Draft v0.1 (8 stories) | Draft v0.1 (28 cards) | Cases proposed (130), none automated |
| INS | M009 AI Document Understanding & Insights | EPIC-INS-01-ai-understanding-and-insights | Mapped | - | - | - | 4 | 0 | no screen | 18 | Draft v0.1 (11 stories) | Draft v0.1 (37 cards) | Cases proposed (180), none automated |
| SRC | M010 Semantic Search & Knowledge Base | EPIC-SRC-01-semantic-search-and-knowledge-base | Mapped | - | - | - | 4 | 0 | no screen | 19 | Draft v0.1 (7 stories) | Draft v0.1 (25 cards) | Cases proposed (125), none automated |
| CMP | M011 Document Comparison & Change Detection | EPIC-CMP-01-document-comparison | Mapped | - | - | - | 3 | 0 | no screen | 20 | Draft v0.1 (6 stories) | Draft v0.1 (18 cards) | Cases proposed (89), none automated |
| REV | M012 Human-in-the-Loop Review & Editing | EPIC-REV-01-review-and-editing | Mapped | - | - | - | 4 | 0 | no screen | 21 | Draft v0.1 (9 stories) | Draft v0.1 (31 cards) | Cases proposed (174), none automated |
| PUB | M013 Publishing & Document Viewer | EPIC-PUB-01-publishing-and-viewer | Mapped | - | - | - | 3 | 0 | no screen | 22 | Draft v0.1 (9 stories) | Draft v0.1 (23 cards) | Cases proposed (149), none automated |
| GEN | M016 Generation, Conversion & Export | EPIC-GEN-01-generation-conversion-and-export | Mapped | - | - | - | 3 | 0 | no screen | 23 | Draft v0.1 (6 stories) | Draft v0.1 (22 cards) | Cases proposed (100), none automated |
| RDX | M017 Redaction, Signatures & Compliance | EPIC-RDX-01-redaction-signatures-and-compliance | Mapped | - | - | - | 4 | 0 | no screen | 24 | Draft v0.1 (7 stories) | Draft v0.1 (25 cards) | Cases proposed (119), none automated |
| FBK | M014 Annotation, Feedback & Collaboration | EPIC-FBK-01-feedback-and-collaboration | Mapped | - | - | - | 3 | 0 | 1, 7; 0 passing (not built) | 25 | Draft v0.1 (13 stories) | Draft v0.1 (39 cards) | Cases proposed (234), none automated |
| NOT | M015 Notifications & Events | EPIC-NOT-01-notifications-and-webhooks | Mapped | - | - | - | 2 | 0 | 1, 9; 0 passing (not built) | 26 | Draft v0.1 (9 stories) | Draft v0.1 (34 cards) | Cases proposed (164), none automated |
| OPX | M026 Deployment, Scalability & Operations | EPIC-OPX-01-deployment-scalability-and-operations | Mapped | - | - | - | 2 | 0 | no screen | 27 | Draft v0.1 (8 stories) | Draft v0.1 (17 cards) | Cases proposed (117), none automated |

State is Mapped for all 27: the epics are written and approved as drafts, nothing is built. Order is the suggested build order. "Open re-tests" counts the dependency rows the module takes part in.

## 2. Dependencies

One row per pair of modules with a hand-over (from the integration matrix, S25). Needs is the module that depends on Gives. Status is waiting until both are built. Hand-overs named in the epics as external (object storage, mail and similar) are not module pairs and are not listed here.

| ID | Needs | Gives | Hand-overs | IT journeys | Standby sprint | Status | Epic status of the hand-over |
|---|---|---|---|---|---|---|---|
| DEP-01 | PLT | IDN | Customer sign-in service: OIDC or SAML adapter (CQ-01 open) | IT-PLT-IDN (TC-IT-PLT-IDN-001) | STANDBY-DEP-01-PLT-IDN.md | waiting | INTERNAL-CONFIRMED |
| DEP-02 | TEN | PLT | Security Baseline epic: Guards, tenant filter, audit writer | security cases of TEN (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-02-TEN-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-03 | TEN | USG | Plans and quotas (plan chosen at creation): listPlans (API-USG-01) | IT-TEN-USG (TC-IT-TEN-USG-001) | STANDBY-DEP-03-TEN-USG.md | waiting | INTERNAL-CONFIRMED |
| DEP-04 | TEN | IDN | Customer sign-in service (first administrator invited by e-mail): Identity adapter; CQ-01 open | IT-TEN-IDN (TC-IT-TEN-IDN-001; chain IBW1) | STANDBY-DEP-04-TEN-IDN.md | waiting | INTERNAL-CONFIRMED |
| DEP-05 | IDN | PLT | Security Baseline epic: Auth module, access guard, security library | security cases of IDN (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-05-IDN-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-06 | IDN | TEN | Tenant management: getCurrentTenant (API-TEN-09) | IT-IDN-TEN (TC-IT-IDN-TEN-001; chain IBW1) | STANDBY-DEP-06-IDN-TEN.md | waiting | INTERNAL-CONFIRMED |
| DEP-07 | AIG | PLT | Security Baseline epic: AI guard, outside-call client | security cases of AIG (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-07-AIG-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-08 | AIG | USG | Usage metering (AI cost per tenant): Usage record per AI call | IT-AIG-USG (TC-IT-AIG-USG-001) | STANDBY-DEP-08-AIG-USG.md | waiting | INTERNAL-CONFIRMED |
| DEP-09 | PIP | PLT | Security Baseline epic: Guards, audit writer | security cases of PIP (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-09-PIP-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-10 | PIP | ING | Processing modules (steps a pipeline runs): Step contract in the pipeline library | IT-PIP-ING (TC-IT-PIP-ING-001; chain IBW1) | STANDBY-DEP-10-PIP-ING.md | waiting | INTERNAL-CONFIRMED |
| DEP-11 | PIP | RDX | Processing modules (steps a pipeline runs): Step contract in the pipeline library | IT-PIP-RDX (TC-IT-PIP-RDX-001) | STANDBY-DEP-11-PIP-RDX.md | waiting | INTERNAL-CONFIRMED |
| DEP-12 | ADM | PLT | Security Baseline epic: Guards, security headers | security cases of ADM (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-12-ADM-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-13 | ADM | TEN | Tenant management: getCurrentTenant, updateCurrentTenant | IT-ADM-TEN (TC-IT-ADM-TEN-001) | STANDBY-DEP-13-ADM-TEN.md | waiting | INTERNAL-CONFIRMED |
| DEP-14 | ADM | PIP | Jobs, usage and audit figures on the dashboards: Summary reads | IT-ADM-PIP (TC-IT-ADM-PIP-001) | STANDBY-DEP-14-ADM-PIP.md | waiting | INTERNAL-TBD-Future |
| DEP-15 | ADM | USG | Jobs, usage and audit figures on the dashboards: Summary reads | IT-ADM-USG (TC-IT-ADM-USG-001; chain IBW5) | STANDBY-DEP-15-ADM-USG.md | waiting | INTERNAL-TBD-Future |
| DEP-16 | ADM | AUD | Jobs, usage and audit figures on the dashboards: Summary reads | IT-ADM-AUD (TC-IT-ADM-AUD-001; chain IBW5) | STANDBY-DEP-16-ADM-AUD.md | waiting | INTERNAL-TBD-Future |
| DEP-17 | USG | PLT | Security Baseline epic: Guards, rate limiter | security cases of USG (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-17-USG-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-18 | USG | TEN | Tenant management: Plan on the tenant | IT-USG-TEN (TC-IT-USG-TEN-001) | STANDBY-DEP-18-USG-TEN.md | waiting | INTERNAL-CONFIRMED |
| DEP-19 | AUD | PLT | Security Baseline epic: Audit writer (append-only, hash chain) | security cases of AUD (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-19-AUD-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-20 | DEV | PLT | Security Baseline epic: Guards, rate limiter | security cases of DEV (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-20-DEV-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-21 | DEV | IDN | Identity (application keys and OAuth clients): createApplicationKey (API-ACC-10) | IT-DEV-IDN (TC-IT-DEV-IDN-001) | STANDBY-DEP-21-DEV-IDN.md | waiting | INTERNAL-CONFIRMED |
| DEP-22 | ING | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of ING (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-22-ING-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-23 | ING | VAL | Validation and scanning: Check step before processing | IT-ING-VAL (TC-IT-ING-VAL-001; chain IBW1) | STANDBY-DEP-23-ING-VAL.md | waiting | INTERNAL-TBD-Future |
| DEP-24 | VAL | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of VAL (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-24-VAL-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-25 | VAL | PIP | Pipeline runner (runs this step): Step contract in the pipeline library | IT-VAL-PIP (TC-IT-VAL-PIP-001; chain IBW1) | STANDBY-DEP-25-VAL-PIP.md | waiting | INTERNAL-CONFIRMED |
| DEP-26 | OPS | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of OPS (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-26-OPS-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-27 | OPS | DOC | Documents (stored files and versions): Document and version references | IT-OPS-DOC (TC-IT-OPS-DOC-001) | STANDBY-DEP-27-OPS-DOC.md | waiting | INTERNAL-CONFIRMED |
| DEP-28 | OPS | PIP | Pipeline runner (runs this step): Step contract in the pipeline library | IT-OPS-PIP (TC-IT-OPS-PIP-001) | STANDBY-DEP-28-OPS-PIP.md | waiting | INTERNAL-CONFIRMED |
| DEP-29 | DOC | PLT | Security Baseline epic: Guards, tenant filter, per-tenant key wrapping | security cases of DOC (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-29-DOC-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-30 | DOC | ING | Ingestion and validation: createDocument (API-DOC-01) | IT-DOC-ING (TC-IT-DOC-ING-001) | STANDBY-DEP-30-DOC-ING.md | waiting | INTERNAL-CONFIRMED |
| DEP-31 | DOC | VAL | Ingestion and validation: createDocument (API-DOC-01) | IT-DOC-VAL (TC-IT-DOC-VAL-001) | STANDBY-DEP-31-DOC-VAL.md | waiting | INTERNAL-CONFIRMED |
| DEP-32 | EXT | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of EXT (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-32-EXT-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-33 | EXT | DOC | Documents (stored files and versions): Document and version references | IT-EXT-DOC (TC-IT-EXT-DOC-001) | STANDBY-DEP-33-EXT-DOC.md | waiting | INTERNAL-CONFIRMED |
| DEP-34 | EXT | PIP | Pipeline runner (runs this step): Step contract in the pipeline library | IT-EXT-PIP (TC-IT-EXT-PIP-001) | STANDBY-DEP-34-EXT-PIP.md | waiting | INTERNAL-CONFIRMED |
| DEP-35 | EXT | OCR | OCR and engines: Engine port for scanned pages | IT-EXT-OCR (TC-IT-EXT-OCR-001) | STANDBY-DEP-35-EXT-OCR.md | waiting | INTERNAL-CONFIRMED |
| DEP-36 | OCR | PLT | Security Baseline epic: Outside-call client, file validation | security cases of OCR (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-36-OCR-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-37 | OCR | VAL | Validation and extraction: Step contract in the pipeline library | IT-OCR-VAL (TC-IT-OCR-VAL-001) | STANDBY-DEP-37-OCR-VAL.md | waiting | INTERNAL-CONFIRMED |
| DEP-38 | OCR | EXT | Validation and extraction: Step contract in the pipeline library | IT-OCR-EXT (TC-IT-OCR-EXT-001) | STANDBY-DEP-38-OCR-EXT.md | waiting | INTERNAL-CONFIRMED |
| DEP-39 | STR | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of STR (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-39-STR-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-40 | STR | DOC | Documents (stored files and versions): Document and version references | IT-STR-DOC (TC-IT-STR-DOC-001; chain IBW4) | STANDBY-DEP-40-STR-DOC.md | waiting | INTERNAL-CONFIRMED |
| DEP-41 | STR | PIP | Pipeline runner (runs this step): Step contract in the pipeline library | IT-STR-PIP (TC-IT-STR-PIP-001; chain IBW1) | STANDBY-DEP-41-STR-PIP.md | waiting | INTERNAL-CONFIRMED |
| DEP-42 | STR | AIG | AI gateway (model calls and prompts): Model gateway port; prompt library | IT-STR-AIG (TC-IT-STR-AIG-001) | STANDBY-DEP-42-STR-AIG.md | waiting | INTERNAL-CONFIRMED |
| DEP-43 | STR | EXT | Content extraction: Layout signals | IT-STR-EXT (TC-IT-STR-EXT-001; chain IBW2) | STANDBY-DEP-43-STR-EXT.md | waiting | INTERNAL-CONFIRMED |
| DEP-44 | RCH | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of RCH (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-44-RCH-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-45 | RCH | DOC | Documents (stored files and versions): Document and version references | IT-RCH-DOC (TC-IT-RCH-DOC-001) | STANDBY-DEP-45-RCH-DOC.md | waiting | INTERNAL-CONFIRMED |
| DEP-46 | RCH | PIP | Pipeline runner (runs this step): Step contract in the pipeline library | IT-RCH-PIP (TC-IT-RCH-PIP-001) | STANDBY-DEP-46-RCH-PIP.md | waiting | INTERNAL-CONFIRMED |
| DEP-47 | RCH | EXT | Content extraction: Page and layout results | IT-RCH-EXT (TC-IT-RCH-EXT-001) | STANDBY-DEP-47-RCH-EXT.md | waiting | INTERNAL-CONFIRMED |
| DEP-48 | INS | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of INS (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-48-INS-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-49 | INS | DOC | Documents (stored files and versions): Document and version references | IT-INS-DOC (TC-IT-INS-DOC-001) | STANDBY-DEP-49-INS-DOC.md | waiting | INTERNAL-CONFIRMED |
| DEP-50 | INS | AIG | AI gateway (model calls and prompts): Model gateway port; prompt library | IT-INS-AIG (TC-IT-INS-AIG-001) | STANDBY-DEP-50-INS-AIG.md | waiting | INTERNAL-CONFIRMED |
| DEP-51 | INS | SRC | Search and retrieval: Retrieval port for grounding | IT-INS-SRC (TC-IT-INS-SRC-001) | STANDBY-DEP-51-INS-SRC.md | waiting | INTERNAL-TBD-Future |
| DEP-52 | SRC | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of SRC (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-52-SRC-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-53 | SRC | DOC | Documents (stored files and versions): Document and version references | IT-SRC-DOC (TC-IT-SRC-DOC-001) | STANDBY-DEP-53-SRC-DOC.md | waiting | INTERNAL-CONFIRMED |
| DEP-54 | SRC | AIG | AI gateway (model calls and prompts): Model gateway port; prompt library | IT-SRC-AIG (TC-IT-SRC-AIG-001) | STANDBY-DEP-54-SRC-AIG.md | waiting | INTERNAL-CONFIRMED |
| DEP-55 | CMP | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of CMP (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-55-CMP-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-56 | CMP | DOC | Documents (stored files and versions): Document and version references | IT-CMP-DOC (TC-IT-CMP-DOC-001; chain IBW4) | STANDBY-DEP-56-CMP-DOC.md | waiting | INTERNAL-CONFIRMED |
| DEP-57 | CMP | STR | Structuring (structure-aware matching): Structured result of each version | IT-CMP-STR (TC-IT-CMP-STR-001; chain IBW4) | STANDBY-DEP-57-CMP-STR.md | waiting | INTERNAL-TBD-Future |
| DEP-58 | REV | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of REV (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-58-REV-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-59 | REV | DOC | Documents (stored files and versions): Document and version references | IT-REV-DOC (TC-IT-REV-DOC-001) | STANDBY-DEP-59-REV-DOC.md | waiting | INTERNAL-CONFIRMED |
| DEP-60 | REV | STR | Structuring results to review: Structured result and confidence | IT-REV-STR (TC-IT-REV-STR-001; chain IBW2) | STANDBY-DEP-60-REV-STR.md | waiting | INTERNAL-TBD-Future |
| DEP-61 | PUB | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of PUB (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-61-PUB-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-62 | PUB | DOC | Documents (stored files and versions): Document and version references | IT-PUB-DOC (TC-IT-PUB-DOC-001) | STANDBY-DEP-62-PUB-DOC.md | waiting | INTERNAL-CONFIRMED |
| DEP-63 | PUB | REV | Review and approval: Approved state of a document | IT-PUB-REV (TC-IT-PUB-REV-001; chain IBW3) | STANDBY-DEP-63-PUB-REV.md | waiting | INTERNAL-TBD-Future |
| DEP-64 | GEN | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of GEN (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-64-GEN-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-65 | GEN | DOC | Documents (stored files and versions): Document and version references | IT-GEN-DOC (TC-IT-GEN-DOC-001) | STANDBY-DEP-65-GEN-DOC.md | waiting | INTERNAL-CONFIRMED |
| DEP-66 | GEN | PIP | Pipeline runner (runs this step): Step contract in the pipeline library | IT-GEN-PIP (TC-IT-GEN-PIP-001) | STANDBY-DEP-66-GEN-PIP.md | waiting | INTERNAL-CONFIRMED |
| DEP-67 | RDX | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of RDX (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-67-RDX-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-68 | RDX | DOC | Documents (stored files and versions): Document and version references | IT-RDX-DOC (TC-IT-RDX-DOC-001) | STANDBY-DEP-68-RDX-DOC.md | waiting | INTERNAL-CONFIRMED |
| DEP-69 | RDX | AIG | AI gateway (model calls and prompts): Model gateway port; prompt library | IT-RDX-AIG (TC-IT-RDX-AIG-001) | STANDBY-DEP-69-RDX-AIG.md | waiting | INTERNAL-CONFIRMED |
| DEP-70 | FBK | PLT | Security Baseline epic: Guards, input validation | security cases of FBK (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-70-FBK-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-71 | FBK | DOC | Documents: Document and version references | IT-FBK-DOC (TC-IT-FBK-DOC-001; chain IBW4) | STANDBY-DEP-71-FBK-DOC.md | waiting | INTERNAL-CONFIRMED |
| DEP-72 | FBK | NOT | Notifications: Event on new feedback | IT-FBK-NOT (TC-IT-FBK-NOT-001; chain IBW3) | STANDBY-DEP-72-FBK-NOT.md | waiting | INTERNAL-TBD-Future |
| DEP-73 | NOT | PLT | Security Baseline epic: Webhook signer, outside-call client | security cases of NOT (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-73-NOT-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-74 | OPX | PLT | Security Baseline epic: Guards, tenant filter, file validation, audit writer | security cases of OPX (S23); TC-IT-ALL-PLT-001 | STANDBY-DEP-74-OPX-PLT.md | waiting | INTERNAL-CONFIRMED |
| DEP-75 | OPX | ADM | Platform services that are installed: Health and status reads | IT-OPX-ADM (TC-IT-OPX-ADM-001) | STANDBY-DEP-75-OPX-ADM.md | waiting | INTERNAL-CONFIRMED |

## 3. Regression releases

One release after every module from the second. Each runs the whole suites of all earlier modules; no new feature. A failure blocks the client acceptance of the new module.

| ID | After module | Scope | Standby file | Status |
|---|---|---|---|---|
| REG-01 | TEN | All suites of the 1 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-01.md | standby |
| REG-02 | IDN | All suites of the 2 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-02.md | standby |
| REG-03 | AIG | All suites of the 3 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-03.md | standby |
| REG-04 | PIP | All suites of the 4 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-04.md | standby |
| REG-05 | ADM | All suites of the 5 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-05.md | standby |
| REG-06 | USG | All suites of the 6 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-06.md | standby |
| REG-07 | AUD | All suites of the 7 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-07.md | standby |
| REG-08 | DEV | All suites of the 8 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-08.md | standby |
| REG-09 | ING | All suites of the 9 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-09.md | standby |
| REG-10 | VAL | All suites of the 10 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-10.md | standby |
| REG-11 | OPS | All suites of the 11 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-11.md | standby |
| REG-12 | DOC | All suites of the 12 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-12.md | standby |
| REG-13 | EXT | All suites of the 13 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-13.md | standby |
| REG-14 | OCR | All suites of the 14 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-14.md | standby |
| REG-15 | STR | All suites of the 15 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-15.md | standby |
| REG-16 | RCH | All suites of the 16 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-16.md | standby |
| REG-17 | INS | All suites of the 17 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-17.md | standby |
| REG-18 | SRC | All suites of the 18 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-18.md | standby |
| REG-19 | CMP | All suites of the 19 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-19.md | standby |
| REG-20 | REV | All suites of the 20 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-20.md | standby |
| REG-21 | PUB | All suites of the 21 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-21.md | standby |
| REG-22 | GEN | All suites of the 22 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-22.md | standby |
| REG-23 | RDX | All suites of the 23 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-23.md | standby |
| REG-24 | FBK | All suites of the 24 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-24.md | standby |
| REG-25 | NOT | All suites of the 25 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-25.md | standby |
| REG-26 | OPX | All suites of the 26 earlier module(s) in the order list: unit, API, access, security (S), journeys, WF- and IT-, UX | STANDBY-REG-26.md | standby |

## 4. Module completion testing files

| Module | Standby file | Workflow journeys | Security cases (S) | Screens (UX suite) |
|---|---|---|---|---|
| PLT | STANDBY-MCT-PLT.md | 0 | 58 | 0 |
| TEN | STANDBY-MCT-TEN.md | 2 | 43 | 3 |
| IDN | STANDBY-MCT-IDN.md | 2 | 66 | 6 |
| AIG | STANDBY-MCT-AIG.md | 3 | 40 | 3 |
| PIP | STANDBY-MCT-PIP.md | 2 | 48 | 4 |
| ADM | STANDBY-MCT-ADM.md | 1 | 28 | 4 |
| USG | STANDBY-MCT-USG.md | 2 | 40 | 3 |
| AUD | STANDBY-MCT-AUD.md | 1 | 36 | 3 |
| DEV | STANDBY-MCT-DEV.md | 2 | 26 | 2 |
| ING | STANDBY-MCT-ING.md | 3 | 32 | 0 |
| VAL | STANDBY-MCT-VAL.md | 1 | 4 | 0 |
| OPS | STANDBY-MCT-OPS.md | 1 | 36 | 0 |
| DOC | STANDBY-MCT-DOC.md | 2 | 33 | 2 |
| EXT | STANDBY-MCT-EXT.md | 1 | 12 | 0 |
| OCR | STANDBY-MCT-OCR.md | 0 | 16 | 1 |
| STR | STANDBY-MCT-STR.md | 1 | 12 | 0 |
| RCH | STANDBY-MCT-RCH.md | 1 | 16 | 0 |
| INS | STANDBY-MCT-INS.md | 1 | 16 | 0 |
| SRC | STANDBY-MCT-SRC.md | 1 | 16 | 0 |
| CMP | STANDBY-MCT-CMP.md | 1 | 8 | 0 |
| REV | STANDBY-MCT-REV.md | 1 | 32 | 0 |
| PUB | STANDBY-MCT-PUB.md | 1 | 16 | 0 |
| GEN | STANDBY-MCT-GEN.md | 1 | 16 | 0 |
| RDX | STANDBY-MCT-RDX.md | 1 | 16 | 0 |
| FBK | STANDBY-MCT-FBK.md | 1 | 32 | 1 |
| NOT | STANDBY-MCT-NOT.md | 1 | 24 | 1 |
| OPX | STANDBY-MCT-OPX.md | 1 | 8 | 0 |

## 5. Final release

A last release `STANDBY-FINAL.md` holds every WF- and IT- journey of all modules, the whole security and OWASP web suites, the full performance run in staging and the go-live defect gate (0 open S1 and S2; every open S3 listed and accepted by the owner). The CR-baseline list of the RTM goes with the release notes.

## 6. Open points

1. The build order is confirmed (11 Dec 2026); sprint planning may still move a module for capacity.
2. The Coming soon register of each module has not been started; its open-line count will be added when the first module is built.
3. The UX suite needs the fidelity inventory (check-hf-fidelity), which has not been run.
4. Standby files use relative sizes only; no dates and no release numbers.

## 7. Version history

| Version | Date | Change |
|---|---|---|
| 0.2 | 11 Dec 2026 | Rebuilt as the three tables of the plan-module-completion skill; standby files written. |
| 0.1 | 11 Dec 2026 | Pipeline status columns per module (archived). |
