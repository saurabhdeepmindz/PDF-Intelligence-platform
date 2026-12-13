# modules

One folder per module code (for example `SEC`, `LGN`): epics, stories, lld, subtasks, testcases, rtm, coverage, ux, test-results-index and MODULE-HOME.md.


## Epics (S16)

| Module code | Epic | Module | Releases |
|---|---|---|---|
| ADM | [EPIC-ADM-01-administration-consoles](ADM/epics/EPIC-ADM-01-administration-consoles/EPIC-ADM-01-administration-consoles-v0.1.html) | M023 Administration Console | R1: 3, R2: 2 (5 features, 20 requirements) |
| AIG | [EPIC-AIG-01-ai-gateway-and-prompts](AIG/epics/EPIC-AIG-01-ai-gateway-and-prompts/EPIC-AIG-01-ai-gateway-and-prompts-v0.1.html) | M022 AI Model Gateway & Prompt Management | R1: 4, R2: 5 (9 features, 37 requirements) |
| AUD | [EPIC-AUD-01-audit-and-analytics](AUD/epics/EPIC-AUD-01-audit-and-analytics/EPIC-AUD-01-audit-and-analytics-v0.1.html) | M025 Audit, Observability & Analytics | R1: 1, R2: 4 (5 features, 21 requirements) |
| CMP | [EPIC-CMP-01-document-comparison](CMP/epics/EPIC-CMP-01-document-comparison/EPIC-CMP-01-document-comparison-v0.1.html) | M011 Document Comparison & Change Detection | R2: 2, R3+: 3 (5 features, 21 requirements) |
| DEV | [EPIC-DEV-01-developer-experience](DEV/epics/EPIC-DEV-01-developer-experience/EPIC-DEV-01-developer-experience-v0.1.html) | M019 SDKs, APIs & Developer Experience | R1: 6, R2: 2, R3+: 1 (9 features, 42 requirements) |
| DOC | [EPIC-DOC-01-documents-versions-and-retention](DOC/epics/EPIC-DOC-01-documents-versions-and-retention/EPIC-DOC-01-documents-versions-and-retention-v0.1.html) | M003 Document Repository, Versioning & Lifecycle | R1: 6, R2: 2 (8 features, 36 requirements) |
| EXT | [EPIC-EXT-01-content-and-layout-extraction](EXT/epics/EPIC-EXT-01-content-and-layout-extraction/EPIC-EXT-01-content-and-layout-extraction-v0.1.html) | M005 Content & Layout Extraction (Native PDFs) | R1: 6, R2: 2, R3+: 1 (9 features, 37 requirements) |
| FBK | [EPIC-FBK-01-feedback-and-collaboration](FBK/epics/EPIC-FBK-01-feedback-and-collaboration/EPIC-FBK-01-feedback-and-collaboration-v0.1.html) | M014 Annotation, Feedback & Collaboration | R1: 7, R2: 2, R3+: 2 (11 features, 48 requirements) |
| GEN | [EPIC-GEN-01-generation-conversion-and-export](GEN/epics/EPIC-GEN-01-generation-conversion-and-export/EPIC-GEN-01-generation-conversion-and-export-v0.1.html) | M016 Generation, Conversion & Export | R1: 1, R2: 3, R3+: 1 (5 features, 22 requirements) |
| IDN | [EPIC-IDN-01-identity-access-and-security](IDN/epics/EPIC-IDN-01-identity-access-and-security/EPIC-IDN-01-identity-access-and-security-v0.1.html) | M021 Identity, Access & Security | R1: 6, R2: 2 (8 features, 34 requirements) |
| ING | [EPIC-ING-01-document-ingestion-and-intake](ING/epics/EPIC-ING-01-document-ingestion-and-intake/EPIC-ING-01-document-ingestion-and-intake-v0.1.html) | M001 Document Ingestion & Intake | R1: 4, R2: 4, R3+: 1 (9 features, 42 requirements) |
| INS | [EPIC-INS-01-ai-understanding-and-insights](INS/epics/EPIC-INS-01-ai-understanding-and-insights/EPIC-INS-01-ai-understanding-and-insights-v0.1.html) | M009 AI Document Understanding & Insights | R2: 7, R3+: 3 (10 features, 44 requirements) |
| NOT | [EPIC-NOT-01-notifications-and-webhooks](NOT/epics/EPIC-NOT-01-notifications-and-webhooks/EPIC-NOT-01-notifications-and-webhooks-v0.1.html) | M015 Notifications & Events | R1: 3, R2: 3, R3+: 1 (7 features, 31 requirements) |
| OCR | [EPIC-OCR-01-ocr-and-engines](OCR/epics/EPIC-OCR-01-ocr-and-engines/EPIC-OCR-01-ocr-and-engines-v0.1.html) | M006 OCR & Scanned Document Processing | R1: 4, R2: 3, R3+: 1 (8 features, 37 requirements) |
| OPS | [EPIC-OPS-01-pdf-core-operations](OPS/epics/EPIC-OPS-01-pdf-core-operations/EPIC-OPS-01-pdf-core-operations-v0.1.html) | M004 PDF Core Operations (Manipulation Toolkit) | R1: 1, R2: 7, R3+: 1 (9 features, 36 requirements) |
| OPX | [EPIC-OPX-01-deployment-scalability-and-operations](OPX/epics/EPIC-OPX-01-deployment-scalability-and-operations/EPIC-OPX-01-deployment-scalability-and-operations-v0.1.html) | M026 Deployment, Scalability & Operations | R1: 3, R2: 3, R3+: 1 (7 features, 28 requirements) |
| PIP | [EPIC-PIP-01-pipelines-and-jobs](PIP/epics/EPIC-PIP-01-pipelines-and-jobs/EPIC-PIP-01-pipelines-and-jobs-v0.1.html) | M018 Workflow & Pipeline Orchestration | R1: 4, R2: 3, R3+: 1 (8 features, 36 requirements) |
| PLT | [EPIC-PLT-00-security-baseline](PLT/epics/EPIC-PLT-00-security-baseline/EPIC-PLT-00-security-baseline-v0.1.html) | Platform epic: no FRD module of its own; serves every module | 66 controls in the baseline; 62 apply, 4 not applicable |
| PUB | [EPIC-PUB-01-publishing-and-viewer](PUB/epics/EPIC-PUB-01-publishing-and-viewer/EPIC-PUB-01-publishing-and-viewer-v0.1.html) | M013 Publishing & Document Viewer | R1: 4, R2: 3, R3+: 1 (8 features, 35 requirements) |
| RCH | [EPIC-RCH-01-tables-images-and-forms](RCH/epics/EPIC-RCH-01-tables-images-and-forms/EPIC-RCH-01-tables-images-and-forms-v0.1.html) | M007 Tables, Images, Forms & Rich Element Extraction | R2: 5, R3+: 2 (7 features, 30 requirements) |
| RDX | [EPIC-RDX-01-redaction-signatures-and-compliance](RDX/epics/EPIC-RDX-01-redaction-signatures-and-compliance/EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.html) | M017 Redaction, Signatures & Compliance | R2: 4, R3+: 2 (6 features, 28 requirements) |
| REV | [EPIC-REV-01-review-and-editing](REV/epics/EPIC-REV-01-review-and-editing/EPIC-REV-01-review-and-editing-v0.1.html) | M012 Human-in-the-Loop Review & Editing | R1: 6, R2: 2 (8 features, 38 requirements) |
| SRC | [EPIC-SRC-01-semantic-search-and-knowledge-base](SRC/epics/EPIC-SRC-01-semantic-search-and-knowledge-base/EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.html) | M010 Semantic Search & Knowledge Base | R2: 5, R3+: 1 (6 features, 28 requirements) |
| STR | [EPIC-STR-01-ai-document-structuring](STR/epics/EPIC-STR-01-ai-document-structuring/EPIC-STR-01-ai-document-structuring-v0.1.html) | M008 AI Document Structuring | R1: 9, R2: 1, R3+: 1 (11 features, 49 requirements) |
| TEN | [EPIC-TEN-01-tenant-management](TEN/epics/EPIC-TEN-01-tenant-management/EPIC-TEN-01-tenant-management-v0.1.html) | M020 Multi-Tenancy & Tenant Management | R1: 3, R2: 4 (7 features, 28 requirements) |
| USG | [EPIC-USG-01-usage-quotas-and-billing](USG/epics/EPIC-USG-01-usage-quotas-and-billing/EPIC-USG-01-usage-quotas-and-billing-v0.1.html) | M024 Usage Metering, Quotas & Billing | R1: 1, R2: 4 (5 features, 20 requirements) |
| VAL | [EPIC-VAL-01-validation-and-security-scanning](VAL/epics/EPIC-VAL-01-validation-and-security-scanning/EPIC-VAL-01-validation-and-security-scanning-v0.1.html) | M002 Validation, Preflight & Security Scanning | R1: 5, R2: 1, R3+: 1 (7 features, 30 requirements) |

Also see [EPICS-INDEX.html](EPICS-INDEX.html).

## User stories (S17)

See [STORIES-INDEX.html](STORIES-INDEX.html). One folder `<CODE>/stories/<epic-folder>/` per epic with stories.json, the HTML page and the pictures.

## Epic LLDs (S18)

See [lld-index.html](lld-index.html). One folder `<CODE>/lld/<EPIC>/` per epic (Markdown and HTML; `pseudo-code/` comes in Pass 2).

## Sub-tasks (S19)

See [subtasks-index.html](subtasks-index.html). One document per story in `<CODE>/subtasks/<EPIC>/`.

## Test cases (S20)

See [testcases-index.html](testcases-index.html). One document and one trace CSV per epic in `<CODE>/testcases/<EPIC>/`.
