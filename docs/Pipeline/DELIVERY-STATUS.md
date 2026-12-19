# Delivery status - PDF Intelligence Platform

Made 19 Dec 2026. Generated from the stories files and the release notes by `scripts/delivery_status.py`; refreshed at every sprint close.

Written for: the product owner, to follow what is built and what is left.

## 1. Totals

| Item | Count |
|---|---|
| Modules | 27 (complete 2) |
| User stories in the plan | 263 |
| User stories built | 79 |
| User stories pending | 184 |
| Releases cut so far | 37 (R1 to R37) |
| Sprints built so far | 71 (S01 to S72) |
| Stories per release so far | 2.1 |
| Releases still to come (estimate) | about 87 at the same pace |

The estimate is stories pending divided by the pace so far. It is a guide, not a plan: security packs and client screens (built last) change the pace. Two sprints make a release.

## 2. Modules (build order)

| Order | Module | Stories | Built | Pending | Done | Releases used | Next story |
|---|---|---|---|---|---|---|---|
| 1 | PLT | 6 | 6 | 0 | 100% (Complete) | R1 to R1 | - |
| 2 | TEN | 11 | 8 | 3 | 72% (In progress) | R2 to R6 | US-TEN01-001 Tenants screen (screens last) |
| 3 | IDN | 15 | 9 | 6 | 60% (In progress) | R7 to R11 | US-IDN01-001 LGN-01 screen (screens last) |
| 4 | AIG | 13 | 10 | 3 | 76% (In progress) | R12 to R16 | US-AIG01-001 AI Providers and Routing screen (screens last) |
| 5 | PIP | 13 | 9 | 4 | 69% (In progress) | R17 to R21 | US-PIP01-001 Pipelines and Profiles screen (screens last) |
| 6 | ADM | 10 | 1 | 9 | 10% (In progress) | R21 to R21 | US-ADM01-005 Platform administration: platform rules |
| 7 | USG | 10 | 7 | 3 | 70% (In progress) | R22 to R26 | US-USG01-001 Plans and Quotas screen (screens last) |
| 8 | AUD | 9 | 3 | 6 | 33% (In progress) | R25 to R26 | US-AUD01-006 Quality analytics: server rules |
| 9 | DEV | 12 | 5 | 7 | 41% (In progress) | R27 to R28 | US-DEV01-003 Language SDKs: platform rules |
| 10 | ING | 10 | 9 | 1 | 90% (In progress) | R29 to R32 | US-ING01-005 Connector-based ingestion: platform rules |
| 11 | VAL | 8 | 8 | 0 | 100% (Complete) | R32 to R35 | - |
| 12 | OPS | 10 | 4 | 6 | 40% (In progress) | R36 to R37 | US-OPS01-005 Password protection & permissions: server rules |
| 13 | DOC | 11 | 0 | 11 | 0% (Not started) | - | US-DOC01-003 Secure document storage: platform rules |
| 14 | EXT | 10 | 0 | 10 | 0% (Not started) | - | US-EXT01-001 Text extraction: server rules |
| 15 | OCR | 10 | 0 | 10 | 0% (Not started) | - | US-OCR01-002 OCR for scanned pages: server rules |
| 16 | STR | 12 | 0 | 12 | 0% (Not started) | - | US-STR01-001 Heading & hierarchy detection: platform rules |
| 17 | RCH | 8 | 0 | 8 | 0% (Not started) | - | US-RCH01-001 Table detection & extraction: server rules |
| 18 | INS | 11 | 0 | 11 | 0% (Not started) | - | US-INS01-001 Document classification: server rules |
| 19 | SRC | 7 | 0 | 7 | 0% (Not started) | - | US-SRC01-001 Full-text search: server rules |
| 20 | CMP | 6 | 0 | 6 | 0% (Not started) | - | US-CMP01-001 Version-to-version text diff: server rules |
| 21 | REV | 9 | 0 | 9 | 0% (Not started) | - | US-REV01-001 Hierarchical structure editor: server rules |
| 22 | PUB | 9 | 0 | 9 | 0% (Not started) | - | US-PUB01-001 Publish / unpublish: server rules |
| 23 | GEN | 6 | 0 | 6 | 0% (Not started) | - | US-GEN01-001 Export structured output: server rules |
| 24 | RDX | 7 | 0 | 7 | 0% (Not started) | - | US-RDX01-001 PII / sensitive data detection: server rules |
| 25 | FBK | 13 | 0 | 13 | 0% (Not started) | - | US-FBK01-002 Anchored feedback: server rules |
| 26 | NOT | 9 | 0 | 9 | 0% (Not started) | - | US-NOT01-002 Event catalogue: server rules |
| 27 | OPX | 8 | 0 | 8 | 0% (Not started) | - | US-OPX01-001 Cloud deployment: server rules |

## 3. Releases

| Release | Sprints | User stories built |
|---|---|---|
| R1 | S01, S02 | US-PLT00-001; US-PLT00-003; US-PLT00-004; US-PLT00-002; US-PLT00-005; US-PLT00-006 |
| R2 | S03 | US-TEN01-004 |
| R3 | S05, S06 | US-TEN01-005; US-TEN01-006 |
| R4 | S07, S08 | US-TEN01-007; US-TEN01-008 |
| R5 | S09, S10 | US-TEN01-009; US-TEN01-010 |
| R6 | S11 | US-TEN01-011 |
| R7 | S12, S13 | US-IDN01-007; US-IDN01-009 |
| R8 | S14, S15 | US-IDN01-010; US-IDN01-011 |
| R9 | S16, S17 | US-IDN01-008; US-IDN01-012 |
| R10 | S18, S19 | US-IDN01-014; US-IDN01-013 |
| R11 | S20 | US-IDN01-015 |
| R12 | S21, S22 | US-AIG01-004; US-AIG01-005 |
| R13 | S23, S24 | US-AIG01-006; US-AIG01-007 |
| R14 | S25, S26 | US-AIG01-008; US-AIG01-009 |
| R15 | S27, S28 | US-AIG01-010; US-AIG01-011 |
| R16 | S29, S30 | US-AIG01-012; US-AIG01-013 |
| R17 | S31, S32 | US-PIP01-005; US-PIP01-006 |
| R18 | S33, S34 | US-PIP01-007; US-PIP01-008 |
| R19 | S35, S36 | US-PIP01-009; US-PIP01-010 |
| R20 | S37, S38 | US-PIP01-011; US-PIP01-012 |
| R21 | S39, S40 | US-PIP01-013; US-ADM01-009 |
| R22 | S41, S42 | US-USG01-006; US-USG01-005 |
| R23 | S43, S44 | US-USG01-004; US-USG01-008 |
| R24 | S45, S46 | US-USG01-007; US-USG01-009 |
| R25 | S47, S48 | US-AUD01-004; US-AUD01-005 |
| R26 | S49, S50 | US-AUD01-009; US-USG01-010 |
| R27 | S51, S52 | US-DEV01-007; US-DEV01-009; US-DEV01-011 |
| R28 | S53, S54 | US-DEV01-008; US-DEV01-012 |
| R29 | S55, S56 | US-ING01-001; US-ING01-006; US-ING01-009 |
| R30 | S57, S58 | US-ING01-003; US-ING01-007 |
| R31 | S59, S60 | US-ING01-004; US-ING01-008; US-ING01-002 |
| R32 | S61, S62 | US-ING01-010; US-VAL01-001; US-VAL01-002 |
| R33 | S63, S64 | US-VAL01-003; US-VAL01-004 |
| R34 | S65, S66 | US-VAL01-005; US-VAL01-006 |
| R35 | S67, S68 | US-VAL01-007; US-VAL01-008 |
| R36 | S69, S70 | US-OPS01-001; US-OPS01-002 |
| R37 | S71, S72 | US-OPS01-003; US-OPS01-004 |

## 4. User stories still to build

### TEN (3 pending)

| Story | Name | Kind |
|---|---|---|
| US-TEN01-001 | Tenants screen | FE |
| US-TEN01-002 | Tenant Configuration screen | FE |
| US-TEN01-003 | Isolation, Keys and Region screen | FE |

### IDN (6 pending)

| Story | Name | Kind |
|---|---|---|
| US-IDN01-001 | LGN-01 screen | FE |
| US-IDN01-002 | Users and Roles screen | FE |
| US-IDN01-003 | Sign-in and Application Keys screen | FE |
| US-IDN01-004 | Security Settings screen | FE |
| US-IDN01-005 | Users and Roles screen | FE |
| US-IDN01-006 | Sign-in and Application Keys screen | FE |

### AIG (3 pending)

| Story | Name | Kind |
|---|---|---|
| US-AIG01-001 | AI Providers and Routing screen | FE |
| US-AIG01-002 | Prompt Library screen | FE |
| US-AIG01-003 | AI Cost, Cache and Quality screen | FE |

### PIP (4 pending)

| Story | Name | Kind |
|---|---|---|
| US-PIP01-001 | Pipelines and Profiles screen | FE |
| US-PIP01-002 | Jobs and Logs screen | FE |
| US-PIP01-003 | Pipelines and Profiles screen | FE |
| US-PIP01-004 | Jobs and Logs screen | FE |

### ADM (9 pending)

| Story | Name | Kind |
|---|---|---|
| US-ADM01-001 | Platform Dashboard screen | FE |
| US-ADM01-002 | Health and Status screen | FE |
| US-ADM01-003 | Tenant Home screen | FE |
| US-ADM01-004 | Tenant Settings and Branding screen | FE |
| US-ADM01-005 | Platform administration: platform rules | BE |
| US-ADM01-006 | Tenant administration: platform rules | BE |
| US-ADM01-007 | Document operations dashboard: platform rules | BE |
| US-ADM01-008 | Configuration management: platform rules | BE |
| US-ADM01-010 | Check access, input limits and audit of administration consoles: dashboards, health and tenant settings end to end | INT |

### USG (3 pending)

| Story | Name | Kind |
|---|---|---|
| US-USG01-001 | Plans and Quotas screen | FE |
| US-USG01-002 | Usage and Billing Export screen | FE |
| US-USG01-003 | Usage and Billing Export screen | FE |

### AUD (6 pending)

| Story | Name | Kind |
|---|---|---|
| US-AUD01-001 | Audit Trail screen | FE |
| US-AUD01-002 | Analytics screen | FE |
| US-AUD01-003 | Audit Trail screen | FE |
| US-AUD01-006 | Quality analytics: server rules | BE |
| US-AUD01-007 | Engagement analytics: server rules | BE |
| US-AUD01-008 | Logs, metrics & tracing export: platform rules | BE |

### DEV (7 pending)

| Story | Name | Kind |
|---|---|---|
| US-DEV01-001 | Developer Portal screen | FE |
| US-DEV01-002 | API Versions and Limits screen | FE |
| US-DEV01-003 | Language SDKs: platform rules | BE |
| US-DEV01-004 | REST API: platform rules | BE |
| US-DEV01-005 | Embeddable UI components: platform rules | BE |
| US-DEV01-006 | Embedded / in-process mode: platform rules | BE |
| US-DEV01-010 | CLI tool: platform rules | BE |

### ING (1 pending)

| Story | Name | Kind |
|---|---|---|
| US-ING01-005 | Connector-based ingestion: platform rules | BE |

### OPS (6 pending)

| Story | Name | Kind |
|---|---|---|
| US-OPS01-005 | Password protection & permissions: server rules | BE |
| US-OPS01-006 | Bookmarks & outline: server rules | BE |
| US-OPS01-007 | Flatten & sanitise: server rules | BE |
| US-OPS01-008 | PDF/A conversion: platform rules | BE |
| US-OPS01-009 | Thumbnails & page rendering: server rules | BE |
| US-OPS01-010 | Check access, input limits and audit of pdf core operations: merge, split, rotate, stamp and more end to end | INT |

### DOC (11 pending)

| Story | Name | Kind |
|---|---|---|
| US-DOC01-001 | Documents screen | FE |
| US-DOC01-002 | Retention and Recycle Bin screen | FE |
| US-DOC01-003 | Secure document storage: platform rules | BE |
| US-DOC01-004 | Document metadata catalogue: server rules | BE |
| US-DOC01-005 | Version management: server rules | BE |
| US-DOC01-006 | Version linkage for dependent data: platform rules | BE |
| US-DOC01-007 | Document lifecycle states: server rules | BE |
| US-DOC01-008 | Retention & legal hold: server rules | BE |
| US-DOC01-009 | Soft delete & restore: server rules | BE |
| US-DOC01-010 | Pluggable storage backends: server rules | BE |
| US-DOC01-011 | Check access, input limits and audit of document repository, versions, retention and recycle bin end to end | INT |

### EXT (10 pending)

| Story | Name | Kind |
|---|---|---|
| US-EXT01-001 | Text extraction: server rules | BE |
| US-EXT01-002 | Layout analysis: server rules | BE |
| US-EXT01-003 | Font & style signals: platform rules | BE |
| US-EXT01-004 | Header/footer & noise removal: platform rules | BE |
| US-EXT01-005 | Native outline / bookmark extraction: platform rules | BE |
| US-EXT01-006 | Hyperlink & cross-reference extraction: platform rules | BE |
| US-EXT01-007 | Metadata extraction: platform rules | BE |
| US-EXT01-008 | Multi-language & right-to-left text: platform rules | BE |
| US-EXT01-009 | Mathematical & special content: platform rules | BE |
| US-EXT01-010 | Check access, input limits and audit of text and layout extraction from native pdfs end to end | INT |

### OCR (10 pending)

| Story | Name | Kind |
|---|---|---|
| US-OCR01-001 | Engines and Storage screen | FE |
| US-OCR01-002 | OCR for scanned pages: server rules | BE |
| US-OCR01-003 | Automatic OCR routing: platform rules | BE |
| US-OCR01-004 | Image pre-processing: platform rules | BE |
| US-OCR01-005 | Multi-language OCR: platform rules | BE |
| US-OCR01-006 | Searchable PDF output: platform rules | BE |
| US-OCR01-007 | Handwriting recognition: platform rules | BE |
| US-OCR01-008 | Pluggable OCR engines: server rules | BE |
| US-OCR01-009 | Low-confidence flagging: platform rules | BE |
| US-OCR01-010 | Check access, input limits and audit of ocr processing and the engines and storage settings end to end | INT |

### STR (12 pending)

| Story | Name | Kind |
|---|---|---|
| US-STR01-001 | Heading & hierarchy detection: platform rules | BE |
| US-STR01-002 | Content-to-section association: platform rules | BE |
| US-STR01-003 | Numbering & sequence preservation: platform rules | BE |
| US-STR01-004 | Hybrid rule + AI approach: platform rules | BE |
| US-STR01-005 | Large document handling: platform rules | BE |
| US-STR01-006 | Canonical structured output: server rules | BE |
| US-STR01-007 | Output validation: platform rules | BE |
| US-STR01-008 | Confidence & ambiguity flags: platform rules | BE |
| US-STR01-009 | Re-generation: server rules | BE |
| US-STR01-010 | Document templates / type profiles: platform rules | BE |
| US-STR01-011 | Learning from corrections: platform rules | BE |
| US-STR01-012 | Check access, input limits and audit of ai document structuring end to end | INT |

### RCH (8 pending)

| Story | Name | Kind |
|---|---|---|
| US-RCH01-001 | Table detection & extraction: server rules | BE |
| US-RCH01-002 | Image & figure extraction: server rules | BE |
| US-RCH01-003 | Form field extraction: server rules | BE |
| US-RCH01-004 | Key-value pair extraction: platform rules | BE |
| US-RCH01-005 | Charts & diagrams understanding: platform rules | BE |
| US-RCH01-006 | Barcode & QR code reading: platform rules | BE |
| US-RCH01-007 | Annotation & comment extraction: platform rules | BE |
| US-RCH01-008 | Check access, input limits and audit of tables, images, forms and rich element extraction end to end | INT |

### INS (11 pending)

| Story | Name | Kind |
|---|---|---|
| US-INS01-001 | Document classification: server rules | BE |
| US-INS01-002 | Summarisation: platform rules | BE |
| US-INS01-003 | Entity extraction: platform rules | BE |
| US-INS01-004 | Schema-driven data extraction: server rules | BE |
| US-INS01-005 | Question answering over a document: server rules | BE |
| US-INS01-006 | Translation: platform rules | BE |
| US-INS01-007 | Key points, obligations & risks: platform rules | BE |
| US-INS01-008 | Plain-language rewrite: platform rules | BE |
| US-INS01-009 | Feedback analytics: platform rules | BE |
| US-INS01-010 | Source citations & grounding: platform rules | BE |
| US-INS01-011 | Check access, input limits and audit of ai understanding, answers and insights end to end | INT |

### SRC (7 pending)

| Story | Name | Kind |
|---|---|---|
| US-SRC01-001 | Full-text search: server rules | BE |
| US-SRC01-002 | Semantic (vector) search: platform rules | BE |
| US-SRC01-003 | Hybrid ranking: platform rules | BE |
| US-SRC01-004 | Collections / knowledge spaces: server rules | BE |
| US-SRC01-005 | Chat with document collections: server rules | BE |
| US-SRC01-006 | Permission-aware results: platform rules | BE |
| US-SRC01-007 | Check access, input limits and audit of semantic search and knowledge base end to end | INT |

### CMP (6 pending)

| Story | Name | Kind |
|---|---|---|
| US-CMP01-001 | Version-to-version text diff: server rules | BE |
| US-CMP01-002 | Structure-aware comparison: platform rules | BE |
| US-CMP01-003 | AI change summary: platform rules | BE |
| US-CMP01-004 | Feedback carry-forward: platform rules | BE |
| US-CMP01-005 | Visual comparison: platform rules | BE |
| US-CMP01-006 | Check access, input limits and audit of document comparison and change detection end to end | INT |

### REV (9 pending)

| Story | Name | Kind |
|---|---|---|
| US-REV01-001 | Hierarchical structure editor: server rules | BE |
| US-REV01-002 | Edit headings & content: server rules | BE |
| US-REV01-003 | Add, remove, reorder, merge, split nodes: server rules | BE |
| US-REV01-004 | Review queue: server rules | BE |
| US-REV01-005 | Approval workflow: server rules | BE |
| US-REV01-006 | Change history: server rules | BE |
| US-REV01-007 | Side-by-side source verification: platform rules | BE |
| US-REV01-008 | Extraction correction (tables, fields): server rules | BE |
| US-REV01-009 | Check access, input limits and audit of human review and editing (apis) end to end | INT |

### PUB (9 pending)

| Story | Name | Kind |
|---|---|---|
| US-PUB01-001 | Publish / unpublish: server rules | BE |
| US-PUB01-002 | Audience & access rules: server rules | BE |
| US-PUB01-003 | Structured document viewer component: platform rules | BE |
| US-PUB01-004 | Original PDF viewer component: platform rules | BE |
| US-PUB01-005 | Theming & white-labelling: platform rules | BE |
| US-PUB01-006 | Download & export controls: platform rules | BE |
| US-PUB01-007 | Accessibility: platform rules | BE |
| US-PUB01-008 | Scheduled publishing & expiry: server rules | BE |
| US-PUB01-009 | Check access, input limits and audit of publishing and document viewer (apis) end to end | INT |

### GEN (6 pending)

| Story | Name | Kind |
|---|---|---|
| US-GEN01-001 | Export structured output: server rules | BE |
| US-GEN01-002 | PDF to Office formats: platform rules | BE |
| US-GEN01-003 | Office/HTML/images to PDF: server rules | BE |
| US-GEN01-004 | Template-based PDF generation: server rules | BE |
| US-GEN01-005 | Re-assemble edited document: platform rules | BE |
| US-GEN01-006 | Check access, input limits and audit of generation, conversion and export end to end | INT |

### RDX (7 pending)

| Story | Name | Kind |
|---|---|---|
| US-RDX01-001 | PII / sensitive data detection: server rules | BE |
| US-RDX01-002 | Redaction: platform rules | BE |
| US-RDX01-003 | Digital signature verification: server rules | BE |
| US-RDX01-004 | Digital / e-signing: server rules | BE |
| US-RDX01-005 | Data masking for AI: platform rules | BE |
| US-RDX01-006 | Consent & data-protection controls: platform rules | BE |
| US-RDX01-007 | Check access, input limits and audit of redaction, signatures and compliance end to end | INT |

### FBK (13 pending)

| Story | Name | Kind |
|---|---|---|
| US-FBK01-001 | Feedback Console screen | FE |
| US-FBK01-002 | Anchored feedback: server rules | BE |
| US-FBK01-003 | Feedback types: platform rules | BE |
| US-FBK01-004 | Context linkage: platform rules | BE |
| US-FBK01-005 | Threaded replies: server rules | BE |
| US-FBK01-006 | Status workflow: server rules | BE |
| US-FBK01-007 | Visibility rules: platform rules | BE |
| US-FBK01-008 | Admin feedback console: server rules | BE |
| US-FBK01-009 | Feedback windows: server rules | BE |
| US-FBK01-010 | Export & reports: server rules | BE |
| US-FBK01-011 | Assignments & SLAs: platform rules | BE |
| US-FBK01-012 | Highlights & private notes: platform rules | BE |
| US-FBK01-013 | Check access, input limits and audit of feedback, annotations and collaboration end to end | INT |

### NOT (9 pending)

| Story | Name | Kind |
|---|---|---|
| US-NOT01-001 | Notifications and Webhooks screen | FE |
| US-NOT01-002 | Event catalogue: server rules | BE |
| US-NOT01-003 | Webhooks: server rules | BE |
| US-NOT01-004 | Built-in channels: platform rules | BE |
| US-NOT01-005 | Host notification hand-off: platform rules | BE |
| US-NOT01-006 | User preferences: server rules | BE |
| US-NOT01-007 | Templates: server rules | BE |
| US-NOT01-008 | Digests: platform rules | BE |
| US-NOT01-009 | Check access, input limits and audit of notifications, events, e-mail and webhooks end to end | INT |

### OPX (8 pending)

| Story | Name | Kind |
|---|---|---|
| US-OPX01-001 | Cloud deployment: server rules | BE |
| US-OPX01-002 | On-premise deployment: platform rules | BE |
| US-OPX01-003 | Air-gapped mode: platform rules | BE |
| US-OPX01-004 | Horizontal scalability: platform rules | BE |
| US-OPX01-005 | High availability & disaster recovery: platform rules | BE |
| US-OPX01-006 | Zero-downtime upgrades: platform rules | BE |
| US-OPX01-007 | Configurable sizing profiles: platform rules | BE |
| US-OPX01-008 | Check access, input limits and audit of deployment, scalability and operations end to end | INT |

