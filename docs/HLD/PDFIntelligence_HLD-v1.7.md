---
product: PDF Intelligence Platform
document: High-Level Design (HLD)
document_short: HLD
subtitle: A reusable framework, SDK and hosted solution that turns any PDF into trusted, structured, searchable information
client: KCHSL (first tenant)
vendor: Deepmindz (solution provider)
system: PDF Intelligence
source: PDF Intelligence FRD v1.3 (26 modules, 197 features, workflows W1-W35 and IBW1-IBW6, wireframes WF-01 to WF-28, queries Q-001 to Q-079 and CQ-01 to CQ-25, open issues OI-001 to OI-007) and Product Features and Module Definition v0.1
version: 1.7 - Draft
status: For Review
date: 14 Dec 2026
author: Deepmindz presales
header_left: PDF Intelligence Platform - Platform and Tenant Consoles
header_right: High-Level Design (HLD)
footer_left: Confidential
colour_note: Text in black is stated in the requirement document or was decided with Deepmindz presales. || [S] Text in blue is suggested by the solution provider and needs confirmation before it becomes part of the estimate.
avoid_words: vendor, FaceDetectionPOC, IPL
engagement: discovery
---

# PDF Intelligence Platform - High-Level Design (HLD)

## 1. Document Control

| Field | Content |
|---|---|
| **Title** | PDF Intelligence Platform - High-Level Design (HLD) |
| **Version** | 1.7 |
| **Status** | Draft, for review |
| **Date** | 14 Dec 2026 |
| **Author** | Deepmindz presales (solution provider) |
| **Audience** | Product owner, engineering, QA, DevOps, security, and the stakeholders of the first tenant (KCHSL) |
| **Source requirement document** | PDF Intelligence FRD v1.3 (PDFIntelligence_FRD.master.json and PDFIntelligence_FRD-v1.3.html) |
| **Summary** | This HLD describes how the PDF Intelligence Platform, a Deepmindz product offered as a reusable framework, an SDK and a hosted (SaaS) solution, is built, hosted and operated. It covers all 26 modules and 197 features of the FRD, follows the delivery order APIs and administration consoles first, then the SDK, then the client-side screens, and, with the FRD, is the basis for the effort estimate. |

**Basis for the estimate** This HLD, together with the FRD, is the basis for the effort estimate and the fixed-bid commercials. No contract exists yet (discovery mode). Once the client signs it off it becomes the design baseline.

**Inputs used**

| Input | Version / count | How it is used |
|---|---|---|
| FRD master (JSON) | 26 modules, 197 features (FR-001 to FR-197), 7 actors | Module, feature and actor numbers are used unchanged |
| Workflows | 41 (W1-W32 per module, W33-W35 integration, IBW1-IBW6 end to end) | Request flows, §13 integration points, §18 engine |
| Information architecture | Platform administrator (A3) and tenant administrator (A4); A2, A5, A6, A7 not yet drawn (OI-001, OI-002) | Console structure, §20 dashboards |
| Wireframes | 28 (WF-01 to WF-28; WF-28 Document Details is a proposed screen) | Console screens in §5, §16, §20 |
| Customer queries | 79 answered (Q-001 to Q-079), 25 open (CQ-01 to CQ-25) | Decisions in §8 to §14; open ones in Gaps G.3 |
| Open issues | 7 (OI-001 to OI-007) | Gaps G.1 and G.3 |
| Source features document | Product Features and Module Definition v0.1 | Origin of the requirements; differences in Gaps G.4 |
| Existing team work | No HLD or code exists for this product. Other Deepmindz platforms are used only as a style reference for the layout of this document | Nothing is copied from them |

**Inputs & defaults applied**

| Slot | Value used | Source |
|---|---|---|
| Engagement | Discovery (no contract; the FRD and its material are the baseline) | User |
| Technology stack | React with Next.js for the web console, Node.js (NestJS) for the API layer, PostgreSQL for records; Python for AI and document processing; English only | User (Node.js, React, Python); PostgreSQL decided 11 Dec 2026 (MongoDB only if mandatory; it is not) |
| Cloud / hosting | Option A AWS (hosted solution, production); Option B on-premise; demonstration form on Railway, where all functionality is tested before production (13 Dec 2026) | User |
| Region | Decided by each tenant; Asia Pacific (Mumbai) is the first region offered | User, FRD (CQ-05 assumption) |
| CI/CD | Jenkins as the standard tool; GitHub Actions as the alternative | User |
| Project structure | Default monorepo structure adapted to this product | User |
| Architecture style | [S] Modular services: one Node.js modular core, Python workers, event-driven job overlay (see §8) | Default decision matrix, then `style=auto` |
| AI layer | Yes (FRD modules M008, M009, M010, M017, M022) | Auto-detected |
| Tenancy | Multi-tenant with three isolation tiers | Auto-detected, FRD (FR-152 to FR-158) |
| Workflow / process engine | Yes (pipelines, document life cycle, review and approval, feedback status) | Auto-detected |
| Data model appendix | Tables (tables with column lists, Appendix A) | User |
| Depth | Standard | User |
| Output | Markdown, Word, HTML site | User |
| Labels | Customer labels: [S] marks a suggestion | User |
| Delivery order | Stream 1 APIs and consoles (A3, A4); stream 2 SDK; stream 3 client-side screens | FRD (Q-011) |
| Compliance | DPDP Act and GDPR deferred unless they would change the architecture; data location decided by the tenant | FRD (Q-007) |

**Version history**

| Version | Date | Author | Change |
|---|---|---|---|
| 1.0 | 10 Dec 2026 | Deepmindz presales | First issue for review |
| 1.1 | 10 Dec 2026 | Deepmindz presales | Project structure aligned with the structure document v1 (PS-1 to PS-5): console on Next.js, folders `frontend/`, `backend/`, `ai/`; changes in §9, §17 and G.4 (DF-06). No change to scope, services or estimate drivers |
| 1.2 | 10 Dec 2026 | Deepmindz presales | Recommendations from the console wireframe reviews recorded as proposals, not decisions: open decisions G1-16 to G1-22 (G.1), values used C-26 to C-30 (G.5) and differences DF-07, DF-08 (G.4). No change to scope, services or estimate drivers until the team and the client answer |
| 1.3 | 10 Dec 2026 | Deepmindz presales | Console review decisions recorded (decision sheet approved by the product owner): G1-16 to G1-22 marked decided, C-26 to C-30 updated, DF-07 and DF-08 resolved. Tenant life cycle in §18.2 gains the Onboarding state and the suspended-tenant behaviour; tenant status values in the data dictionary updated. Customer-owned answers stay suggestions until KCHSL confirms them |
| 1.4 | 11 Dec 2026 | Deepmindz presales | Data store changed from MongoDB to PostgreSQL 17 (the "MERN" wording had implied MongoDB; the product owner chose PostgreSQL unless MongoDB is mandatory): stack in §2, §9, §17; hosting and backup in §7; data architecture in §19; data dictionary in Appendix A now lists tables, columns and PostgreSQL types; ODM replaced by Prisma; Node core named as NestJS (not Express). No change to scope, services or estimate drivers; estimate effect to be checked |
| 1.5 | 11 Dec 2026 | Deepmindz presales | Project Structure v1.1 carried: Python services are a separate checked tree and do not touch the database (records go through platform-api; diagram 5.1 and the §5.3 service table changed); new back-end library `mail`; §17.1, §17.2 and §17.4 updated. No change to scope, services or estimate drivers; the extra internal call is a design cost to check at the pipeline LLD |
| 1.6 | 13 Dec 2026 | Deepmindz presales | Decisions of 12 and 13 Dec 2026 carried: a demonstration form on Railway with all functionality tested there, production on AWS (§7.6.3, §7.7, §7.9, diagram B09); tool choices decided (RabbitMQ, OpenSearch, Jenkins, Amazon RDS, EKS) in §9 and G.1; platform-side second factor for platform administrators (§11); refresh-token records in the platform database with a new table `refresh_tokens` (§11, §19, Appendix A.M2); library licence review list prepared (§9.1). No change to scope, modules, estimate drivers or the wording shown to the first tenant for hosting. v1.5 in archive/v1.5 |
| 1.6 (log) | 14 Dec 2026 | Deepmindz presales | Section G.6 added: decision log of the build phase (decisions taken and opened on 14 Dec 2026; the register `ToDo/decisions.json` is the full list). Technology choice for this project unchanged: NestJS 10 with a thin Node http adapter (DEC-91); NestJS 12 or later is the default for future projects (DEC-92). No other change |
| 1.7 | 14 Dec 2026 | Deepmindz presales | Section G.6 decision log extended to the build of epics TEN-01 and IDN-01 (sprints S03 to S20, releases R2 to R11) and the owner answers of 14 Dec 2026: code pushed to GitHub, demonstration region Mumbai, incident plan owner for the demo, AI provider keys kept in .env, AIG started on stand-ins. No change to the architecture or the technology choice; v1.6 in archive/v1.6 |

**References**

| Document | Version | Where it is |
|---|---|---|
| PDF Intelligence FRD | v1 (master JSON and HTML) | docs/FRD |
| Wireframes WF-01 to WF-28 | as drawn | docs/FRD/wireframes |
| Queries for the customer | CQ-01 to CQ-25 and Q-001 to Q-079 | docs/FRD/PDFIntelligence_Queries_for_KCHSL.xlsx |
| Product Features and Module Definition | 0.1 (draft for discussion) | docs/PDF-Intelligence-features |

**How to read this document** Text in black is stated in the requirement document or was decided with Deepmindz presales. Text in blue, marked [S] in the Markdown master, is suggested by the solution provider and needs confirmation. A section or sub-section that carries no content is kept and starts with one of three labels, each with a reason: `Not applicable - ` (the thing does not exist in this product), `Deferred - ` (it belongs to a later phase or waits for a named decision) or `Not required - ` (it is outside the agreed scope of this stage). Diagrams are named Figure B01, H01 and so on. Requirement numbers (FR-nnn, W-n, WF-nn, CQ-nn, Q-nnn, OI-nnn) are those of the FRD.

Note: Everything this HLD assumed on the client's behalf and that the estimate depends on is listed in G.5. Values that only the client can supply are listed in G.3.

## 2. Executive Summary

**Overview** The PDF Intelligence Platform turns any PDF into trusted, structured, searchable and actionable information. It is a Deepmindz product that other applications use through an API, an SDK and ready-made components, offered as a reusable framework, an SDK and a hosted (SaaS) solution. Seven kinds of user take part: a consuming application (A1), a developer (A2), a platform administrator (A3), a tenant administrator (A4), a content reviewer or publisher (A5), an end user (A6) and an auditor (A7). KCHSL is the first tenant.

**Architecture recommendation** [S] A modular services architecture: one Node.js modular core (the API, tenancy, identity, repository, usage and audit) and a React administration console, together with Python services for document processing and AI, joined by a message broker so that every heavy step runs as a background job. The core stays one deployable unit because one team builds it and its modules share a transaction model. The Python workers, the AI gateway and the search service are separate units because they scale on different resources (CPU, memory, GPU) and need isolation for security. One Helm-packaged set of services runs on AWS for the hosted solution and on the customer's own servers, so every capability can also run on-premise and offline.

**Key decisions**
- [S] Style: modular core plus separately scaled Python workers, with an event-driven overlay for jobs, notices and audit (§8).
- Stack: React and Next.js for the web console, Node.js with NestJS for the API layer, PostgreSQL for records, Python 3.12 for AI and processing, English only in the first release (user decision, 11 Dec 2026).
- [S] Data: PostgreSQL 17 for records, settings and audit, OpenSearch for full-text and vector search, S3-compatible object storage for files, Redis for cache.
- [S] Compute: containers on Kubernetes (Amazon EKS for Option A, a customer cluster for Option B), packaged with Helm so the same release serves hosted, dedicated and on-premise tenants.
- Isolation: every record carries the tenant identifier; three tiers are supported: shared, dedicated database, fully dedicated deployment (FR-153, FR-156).
- Auth: application keys first (CQ-06), single sign-on for console users through the organisation's own service (CQ-01), six standard roles plus custom roles (FR-161).
- AI: one gateway between all features and all models; pluggable providers; local models for on-premise and air-gapped use (FR-167 to FR-169).
- Hosting: AWS as Option A and on-premise as Option B; region decided by the tenant.
- Delivery: APIs and the two administration consoles first, then the SDK, then client-side screens.

**Design basis at a glance** 26 modules in four groups · 197 features (87 for release R1, 85 for R2, 25 for R3 and later) · 7 kinds of user · 41 workflows · 28 wireframes (27 drawn, 1 proposed) · 14 integration points · 8 deployable services · 45 data tables · 25 open customer queries · 7 open issues.

**Architectural positions**
- API first: every capability is a versioned REST API; the console, the SDK and the client-side components are clients of the same API.
- The tenant is the unit of isolation: the tenant identifier is read from the caller's proof of identity and applied to every query, file path, search index and cache key.
- Heavy work is always a background job: the caller gets a job reference at once and follows the status or is told by a webhook.
- No feature talks to an AI model directly: all calls go through the AI gateway, which routes, caches, costs, filters and records them.
- Every outside dependency sits behind an adapter: storage, text recognition, malware scanning, AI provider, notification channel, identity service.
- The same components run hosted, dedicated, on-premise and air-gapped; nothing in the core needs a public cloud service.

## 3. 50,000-ft System View

[S] The system view shows the product as business readers see it: who reaches it, what the platform provides, which outside systems it uses and where AI sits. Module numbers (Mnnn) are those of the FRD.

<!-- diagram: B01 | 50,000-ft system view -->
```bands
title: PDF Intelligence Platform - system view
band: 1. Access layer | blue | cols=4 | note=stream 1 console and API, stream 2 SDK, stream 3 client screens
tile: Administration console | M023 · platform and tenant administrators · stream 1
tile: REST API and developer portal | M019 · versioned /api/v1 · stream 1
tile: SDKs | M019 · Python and JavaScript/TypeScript · stream 2 | badge=1
tile: Client-side screens | M012 M013 M014 · review, viewer, feedback · stream 3 | badge=3
chips: Actors: A1 Consuming application, A2 Developer, A3 Platform administrator, A4 Tenant administrator, A5 Reviewer / publisher, A6 End user, A7 Auditor
connector
band: 2. Core infrastructure | purple | cols=4
tile: Pipelines and jobs | M018 · background processing
tile: Notifications and events | M015 · webhooks · e-mail · in-app
tile: Tenancy and identity | M020 M021 · isolation · roles · keys
tile: Usage and quotas | M024 · metering · plans
tile: Audit and analytics | M025 · immutable trail · dashboards
tile: Deployment and operations | M026 · cloud · on-premise · air-gapped
tile: Role and permission model | RBAC · scopes · host role mapping | wide
connector
band: 3. Core functional modules - Group A, document processing | green | cols=4
tile: Ingestion and intake | M001 · upload · batch · status
tile: Validation and scanning | M002 · checks · malware · profile
tile: Repository and lifecycle | M003 · versions · retention
tile: PDF operations | M004 · merge · split · render
tile: Content extraction | M005 · text · layout · metadata
tile: OCR | M006 · scanned pages · confidence
tile: Tables, images, forms | M007 · tables · fields · codes
band: Group B, AI and intelligence | green | cols=4
tile: AI structuring | M008 · sections · numbering · schema
tile: Understanding and insights | M009 · classify · summarise · ask
tile: Search and knowledge base | M010 · keyword · meaning · chat
tile: Comparison | M011 · what changed
band: Group C, engagement and output | green | cols=4
tile: Review and editing | M012 · APIs in stream 1 · screens in stream 3
tile: Publishing and viewer | M013 · APIs in stream 1 · screens in stream 3
tile: Feedback and collaboration | M014 · APIs in stream 1 · screens in stream 3
tile: Generation and export | M016 · convert · template PDFs
tile: Redaction and compliance | M017 · detect · redact · sign
connector
band: 4. Integration layer | amber | cols=4
tile: Consuming-application API and webhooks | W33 · KCHSL portal
tile: Document source connectors | W35 · URL · bucket · folder · e-mail | badge=2
tile: Provider and engine adapters | W34 · AI · OCR · storage · scanner
tile: Identity, mail and monitoring adapters | single sign-on · SMTP · OTLP
connector
band: 5. External and third-party systems | red | cols=4 | dashed | note=reached over HTTPS through the edge and the adapters
tile: Consuming applications | KCHSL portal and later hosts
tile: AI providers and local models | one cloud provider and one private model | badge=2
tile: Storage and document sources | S3 · MinIO · NFS · SharePoint · SFTP
tile: Identity, mail, monitoring, billing | customer to name | badge=2
connector
band: 6. AI layer - gateway, RAG, multi-model | pink | cols=3
tile: AI model gateway | M022 · routing · fallback · cache · cost
tile: Prompt library and guardrails | versions · approval · filters
tile: Retrieval for answers | vector and keyword index · citations
legend: 1=suggested; 2=awaiting client input; 3=later stream (stream 3)
caption: The platform is multi-tenant; the tenant is chosen by the caller's proof of identity.
```

<!-- diagram: H01 | System view - arrows -->
```mermaid
flowchart TD
  subgraph ACC[Access]
    CON[Admin console]
    API[REST API]
    SDK[SDKs]
    CLI[Client screens]
  end
  subgraph CORE[Platform]
    PIPE[Pipelines and jobs]
    MOD[Functional modules]
    AIG[AI gateway]
    INFRA[Tenancy identity audit usage]
  end
  subgraph EXT[External systems]
    HOST[Consuming apps]
    LLM[AI providers]
    STO[Storage and sources]
    IDP[Identity mail monitoring]
  end
  CON --> API
  SDK --> API
  CLI --> API
  HOST --> API
  API --> INFRA
  API --> PIPE
  PIPE --> MOD
  MOD --> AIG
  AIG --> LLM
  MOD --> STO
  INFRA --> IDP
  class HOST,LLM,STO,IDP ext
```

The six layers, and where each is unpacked:

| Layer | What it represents | Where it gets unpacked in this HLD |
|---|---|---|
| Access layer | The ways a person or an application reaches the platform: the administration console for platform and tenant administrators, the REST API with its developer portal, the SDKs in Python and JavaScript or TypeScript, and the client-side screens and embeddable components that follow last. Seven kinds of user take part. | §4 Layered Technical View · §6 Architecture Style & Patterns View |
| Core infrastructure | Services that every module uses: background jobs and pipelines, notices and webhooks, tenant isolation and identity, usage and quotas, audit and analytics, and the deployment and operating model. | §9 Technology Stack · §13 Integration Architecture |
| Core functional modules | The 16 business modules in three groups: Group A reads documents (M001 to M007), Group B adds meaning (M008 to M011), Group C engages people and produces output (M012 to M014, M016, M017). | §5 Detailed Component View · §10 Design Patterns Catalogue |
| Integration layer | The adapters through which the platform talks to other systems: the API and webhooks for consuming applications, connectors for document sources, and adapters for AI providers, text-recognition engines, storage, scanners, identity, mail and monitoring. | §13 Integration Architecture |
| External / 3rd party systems | Systems the platform does not own: the consuming application (KCHSL portal first), AI providers and local models, storage and document sources, and the customer's identity, mail, monitoring and billing services. | §11 Auth & Security Design · §13 Integration Architecture |
| AI layer | One gateway between every feature and every model, with routing, fall-back, caching, cost tracking, a versioned prompt library, guardrails and retrieval for answers that cite their source. | §12 AI Layer Architecture |

**Phasing** [S] Stream 1 (APIs of all modules and the administration console) is built first; the SDK (stream 2) and the client-side screens and embeddable components (stream 3) follow. Within these streams each feature carries its FRD release: R1 Foundation (87 features), R2 Expansion (85) and R3 and later (25).


## 4. Layered Technical View

[S] Nine layers, top-down in the order of a request. Technology names are those of §9.

<!-- diagram: B02 | Layered technical view -->
```bands
title: Layered technical view
band: 1. Users and roles | blue | cols=4
tile: Platform administrator | A3 · console
tile: Tenant administrator | A4 · console
tile: Developer | A2 · portal · SDK · CLI
tile: Consuming application | A1 · API key
chips: Later streams: A5 Reviewer / publisher, A6 End user, A7 Auditor
band: 2. Presentation and client | blue | cols=4
tile: Administration console | React 19 · TypeScript · responsive
tile: Developer portal | React · guides · API reference
tile: SDKs and CLI | Python · JavaScript/TypeScript | badge=1
tile: Embeddable components | web components · stream 3 | badge=3
band: 3. Edge, API gateway, security | grey | cols=4
tile: Edge | TLS · CDN for console files · WAF
tile: API gateway | Kubernetes ingress · routing · rate limits
tile: Network controls | per-tenant IP allow-list
tile: Signed links | time-limited download and preview
band: 4. Authentication and authorisation | purple | cols=4
tile: Application authentication | access key first · client credential · signed request
tile: User sign-in | OIDC and SAML single sign-on · token pass-through
tile: RBAC engine | six standard roles · custom roles · scopes
tile: Host role mapping | host roles to platform roles
band: 5. Application services | green | cols=4
tile: platform-api | Node.js · modular core
tile: pipeline-orchestrator | Python · Celery · jobs and steps
tile: doc-worker | Python · extraction · OCR · PDF
tile: ai-worker | Python · structuring · insights
tile: search-service | Python · FastAPI · retrieval
tile: event-worker | Node.js · webhooks · mail · usage
band: 6. AI and ML layer | pink | cols=4
tile: ai-gateway | Python · FastAPI · routing · cache · cost
tile: Provider adapters | one cloud provider · local models | badge=2
tile: Text-recognition engines | offline engine default · cloud optional | badge=2
tile: Embeddings and guardrails | multilingual model · filters
band: 7. Event bus and async messaging | amber | cols=4
tile: Message broker | RabbitMQ · priority lanes
tile: Retry and dead-letter | growing waits · failed reason
tile: Scheduler | Celery beat · retention · scheduled publish
tile: Outbox | events sent after commit
band: 8. Data layer | blue | cols=4
tile: PostgreSQL 17 | records · settings · audit
tile: OpenSearch | full-text and vector index
tile: Object storage | S3 API · files and renditions
tile: Redis 7 | cache · rate limits · locks
band: 9. Platform, DevOps, observability | grey | cols=4
tile: Kubernetes and Helm | one release for all hosting forms
tile: Terraform and Docker | infrastructure and images
tile: Jenkins and GitHub Actions | pipeline and alternative
tile: OpenTelemetry | logs · metrics · traces
legend: 1=suggested; 2=awaiting client input; 3=later stream (stream 3)
```

<!-- diagram: H02 | Layered technical view - arrows -->
```mermaid
flowchart TD
  subgraph L1[Users and clients]
    U1[Admins and developers]
    U2[Consuming apps]
  end
  subgraph L2[Presentation]
    CON[Console]
    SDKS[SDKs and CLI]
  end
  subgraph L3[Edge and gateway]
    GWY[WAF and ingress]
  end
  subgraph L4[Authentication]
    AUTH[Auth and RBAC]
  end
  subgraph L5[Application services]
    API[platform-api]
    ORC[pipeline-orchestrator]
    DW[doc-worker]
    AW[ai-worker]
    SS[search-service]
    EW[event-worker]
  end
  subgraph L6[AI layer]
    AG[ai-gateway]
    MOD[Models and OCR engines]
  end
  subgraph L7[Async]
    MQ[Message broker]
  end
  subgraph L8[Data]
    DB[(PostgreSQL)]
    IDX[(OpenSearch)]
    OBJ[(Object storage)]
    RD[(Redis)]
  end
  U1 --> CON
  U2 --> SDKS
  CON --> GWY
  SDKS --> GWY
  GWY --> AUTH
  AUTH --> API
  API --> MQ
  MQ --> ORC
  ORC --> DW
  ORC --> AW
  AW --> AG
  SS --> AG
  AG --> MOD
  API --> DB
  API --> OBJ
  DW --> OBJ
  SS --> IDX
  API --> RD
  MQ --> EW
```

| Layer | What lives here | Key technology / pattern |
|---|---|---|
| 1 Users and roles | The seven kinds of user (A1 to A7). Stream 1 serves A1, A2, A3 and A4; A5, A6 and A7 use the same APIs through client-side screens in stream 3. | Role-based access control |
| 2 Presentation and client | The administration console (27 drawn screens in the wireframes), the developer portal, the SDKs and CLI, and the embeddable components of stream 3. All are clients of the one REST API. | React 19, TypeScript, Next.js (static files); generated API clients |
| 3 Edge, API gateway, security | TLS termination, static files of the console from a CDN, a web application firewall, routing to services, per-plan rate limits, per-tenant IP allow-lists and signed, time-limited links. | Ingress, API gateway pattern, WAF |
| 4 Authentication and authorisation | Proof of identity for applications (access key first) and for people (single sign-on or token pass-through); the rights check on every call; mapping of the host application's roles. | JWT, OIDC, SAML, RBAC |
| 5 Application services | Eight deployable units (§5.3): the modular core, the orchestrator, document and AI workers, the search service and the event worker. | Modular monolith core, workers, saga-style job steps |
| 6 AI and ML layer | The gateway to AI models, provider adapters, text-recognition engines, the embeddings model, prompt library, guardrails and evaluation sets. | Gateway, adapter, strategy |
| 7 Event bus and async messaging | Job queues with priority lanes, retries, dead-letter queues, scheduled jobs and events published after the database commit. | RabbitMQ, Celery, outbox |
| 8 Data layer | Records, settings and audit in PostgreSQL; search and vectors in OpenSearch; files and renditions in S3-compatible storage; cache and locks in Redis; keys in a key service. | Repository, tenant filter, envelope encryption |
| 9 Platform, DevOps, observability | Container platform, infrastructure as code, build and release pipelines, logs, metrics, traces and alerts. | Kubernetes, Helm, Terraform, OpenTelemetry |

## 5. Detailed Component View

[S] An engineering-grade view of the same nine layers. Use it for sprint scoping, integration design and security and scale review. Each component has a short sub-line naming its technology, pattern and integration semantics.

<!-- diagram: B03 | Detailed component view -->
```bands
title: Detailed component view
band: 1. Users and roles | blue | cols=4 | note=Role-based access control
tile: Platform administrator | A3 · all tenants
tile: Tenant administrator | A4 · own tenant
tile: Developer | A2 · keys · webhooks
tile: Consuming application | A1 · calls the API
band: 2. Presentation and client | blue | cols=4 | note=Single-page apps and generated clients
tile: console-web | React 19 · Next.js (static export) · role-aware menus
tile: Developer portal | static guides · API reference from OpenAPI
tile: sdk-python | generated + hand-written helpers | badge=1
tile: sdk-js | TypeScript · same contract | badge=1
tile: ui-components | web components · stream 3 | badge=3
band: 3. Edge, API gateway, security | grey | cols=4 | note=Network before application
tile: Ingress and WAF | TLS 1.2+ · OWASP rules
tile: Rate limiter | per plan · per key · headers
tile: IP allow-list | per tenant · refuses before auth
tile: Link signer | HMAC-signed · 15 min default
band: 4. Authentication and authorisation | purple | cols=4 | note=Token-based stateless · refresh rotation
tile: Key verifier | hashed keys · optional expiry
tile: OIDC and SAML broker | users created on first sign-in
tile: Permission service | action by resource by scope
tile: Role mapper | unmapped role gets minimum rights
band: 5. Application services | green | cols=4 | note=Modular core · job steps as sagas · outbox
tile: platform-api | NestJS modules · REST /api/v1
tile: pipeline-orchestrator | Celery chains · retry · timers
tile: doc-worker | stateless · scaled on CPU
tile: ai-worker | calls ai-gateway only
tile: search-service | hybrid ranking · permission filter
tile: event-worker | webhook signing · digests · metering
band: 6. AI and ML layer | pink | cols=4 | note=Gateway · adapter · strategy
tile: ai-gateway | route by task and tenant · fall-back
tile: Provider adapters | common interface · plug-in connectors | badge=2
tile: OCR adapters | offline default · optional cloud engine | badge=2
tile: Guardrails | tenant rules · prompt-injection filter
band: 7. Event bus and async messaging | amber | cols=4 | note=At-least-once delivery · idempotent consumers
tile: Job queues | priority lanes per plan
tile: Dead-letter queue | after final retry
tile: Beat scheduler | purge · publish · digests
tile: Outbox relay | publish after commit
band: 8. Data layer | blue | cols=4 | note=Tenant key on every record
tile: PostgreSQL tables | 45 · see Appendix A
tile: OpenSearch indices | per tenant alias · vectors
tile: Object store buckets | per tenant prefix and key
tile: Redis | cache · locks · counters
band: 9. Platform, DevOps, observability | grey | cols=4 | note=One release for every hosting form
tile: Helm charts | per service · per sizing profile
tile: Terraform modules | AWS · on-premise helpers
tile: Jenkins pipeline | build · scan · deploy
tile: OTel collector | to console and customer tools
legend: 1=suggested; 2=awaiting client input; 3=later stream (stream 3)
```

<!-- diagram: H03 | Components and services - arrows -->
```mermaid
flowchart LR
  subgraph CL[Clients]
    CON[console-web]
    SDK[SDKs]
    HOST[Consuming apps]
  end
  subgraph CORE[Application services]
    API[platform-api]
    ORC[pipeline-orchestrator]
    DW[doc-worker]
    AW[ai-worker]
    SS[search-service]
    EW[event-worker]
    AG[ai-gateway]
  end
  subgraph DATA[Data and bus]
    MQ[Broker]
    DB[(PostgreSQL)]
    IDX[(OpenSearch)]
    OBJ[(Object storage)]
    RD[(Redis)]
  end
  CON --> API
  SDK --> API
  HOST --> API
  API --> DB
  API --> OBJ
  API --> RD
  API --> MQ
  MQ --> ORC
  MQ --> EW
  ORC --> DW
  ORC --> AW
  DW --> OBJ
  AW --> AG
  SS --> AG
  SS --> IDX
  AW -->|records through the API| API
  DW -->|records through the API| API
  EW --> DB
```

### 5.1 Reading the detailed view

- Italic sub-lines name the technology and the pattern; the banner of each layer names the pattern the whole layer follows.
- Every service name in this view is the name used in §3, §6, §7 and §17, and in the service list in 5.3.
- Module numbers (M001 to M026) are those of the FRD; the matrix in 5.4 gives each module one owning service.
- Workflows (W1 to W35, IBW1 to IBW6) are the FRD's; 5.6 shows the four that shape the design.

### 5.2 How modules show up in this view

| Service | Dominant concern | Where it lives |
|---|---|---|
| platform-api | Tenant-scoped request handling: ingestion, repository, identity, tenancy, plans, usage, audit, publishing, feedback | §9 Technology Stack · §10 Design Patterns Catalogue · §14 Multi-Tenancy & Data Isolation |
| console-web | Role-aware screens for A3 and A4 over the same API | §4 Layered Technical View · §20 Dashboards and Analytics |
| pipeline-orchestrator | Reliable ordered steps, retry, time limits and restart without loss | §18 Workflow & Process Engine Design |
| doc-worker | CPU-heavy reading of PDFs: checks, scan, extraction, OCR, tables, conversion | §7 Deployment View · §15 Non-Functional Requirements |
| ai-worker | Document structuring, insights, comparison and sensitive-data detection through the gateway | §12 AI Layer Architecture |
| ai-gateway | One controlled path to models: routing, fall-back, cache, cost, guardrails | §12 AI Layer Architecture · §11 Auth & Security Design |
| search-service | Hybrid keyword and vector retrieval filtered by permission and tenant | §19 Data Architecture · §12 AI Layer Architecture |
| event-worker | Webhooks, e-mail, digests, usage counting and scheduled tasks | §13 Integration Architecture · §18 Workflow & Process Engine Design |

### 5.3 Services list

Application services (deployable units):

| # | Application service | What it does | Serves modules | Talks to | Runs as / scaling |
|---|---|---|---|---|---|
| 1 | console-web | The administration console for A3 and A4 and the developer portal | M023, M019 | platform-api | Static files from a CDN or web server; no scaling needed |
| 2 | platform-api | The modular core: REST API, tenancy, identity, repository, ingestion, plans and quotas, audit, publishing, feedback, review | M001, M003, M012 to M014, M019 to M021, M024, M025 | PostgreSQL, object storage, Redis, broker, OpenSearch (read) | Container; 2 or more replicas; scale on CPU and request rate |
| 3 | pipeline-orchestrator | Runs pipelines as ordered jobs and steps, applies retries, time limits and priority | M018 | broker, platform-api (status), workers | Container; scale on queue length |
| 4 | doc-worker | Validation, malware scan, PDF operations, extraction, OCR, tables, generation, redaction | M002, M004 to M007, M016, M017 | object storage, platform-api (records), ClamAV, OCR engines | Container; scale on queue depth; separate pool for OCR |
| 5 | ai-worker | Structuring, understanding, comparison, sensitive-data detection | M008, M009, M011 | ai-gateway, platform-api (records), search-service | Container; scale on queue depth |
| 6 | ai-gateway | Routes every AI call; cache, cost, prompts, guardrails | M022 | provider adapters, local models, Redis, platform-api (usage records) | Container; 2 or more replicas; local models on GPU nodes where used |
| 7 | search-service | Indexing, keyword and vector search, collections, chat retrieval | M010 | OpenSearch, ai-gateway (embeddings), platform-api (records) | Container; 2 or more replicas |
| 8 | event-worker | Webhook delivery, e-mail and in-app notices, digests, usage counting, scheduled jobs | M015, M024 | broker, PostgreSQL, mail relay | Container; scale on queue length |

Background jobs and schedulers:

| # | Background job | Trigger | What it does | Queue | On failure |
|---|---|---|---|---|---|
| 1 | Pipeline run | Upload or API call | Runs the steps of the chosen profile for a document | pipeline | 3 automatic retries with growing waits, then Failed with a reason (CQ-09) |
| 2 | Webhook delivery | Platform event | Sends a signed call to the registered address | events | 5 retries with growing waits (CQ-23), then shown as failed and can be re-sent |
| 3 | Usage counter | Each billable event | Writes a usage record once per job (no double count on re-run) | events | Retried; idempotent on job and step identifier |
| 4 | Retention purge | Daily schedule | Lists then purges documents past retention; skips legal holds | scheduled | Alert to the platform administrator; next run repeats |
| 5 | Scheduled publish and expiry | Date and time set by the user | Publishes or withdraws a version in the tenant's time zone | scheduled | Retried; recorded in audit |
| 6 | Digest | Daily or weekly schedule | Builds one summary notice per user | scheduled | Skipped when nothing to report; retried once |
| 7 | Feedback escalation | Due date passes | Tells the tenant administrator of an overdue item | scheduled | Retried |
| 8 | Index maintenance | Version published or deleted | Adds or removes a document's text and vectors in the index | pipeline | Retried; reconciliation job repairs gaps |
| 9 | Tenant removal | Delete after waiting period | Removes documents, outputs, indexes and logs of a tenant | scheduled | Alert; resumed next run |

Platform (hosting) services:

| # | Platform service | Used for | Environment(s) | Who pays / provides |
|---|---|---|---|---|
| 1 | Kubernetes cluster | Running all services | Dev, UAT, production | [S] Solution provider for the hosted solution; customer for on-premise |
| 2 | PostgreSQL 17 | Records, settings, audit | Dev, UAT, production | [S] Solution provider (hosted); customer (on-premise) |
| 3 | OpenSearch | Search and vectors | UAT, production | [S] Solution provider (hosted); customer (on-premise) |
| 4 | Object storage | Files and renditions | All | [S] Solution provider (hosted); customer (on-premise) |
| 5 | Message broker and Redis | Jobs, cache | All | [S] Solution provider (hosted); customer (on-premise) |
| 6 | Key and secret service | Tenant keys, secrets | All | [S] Solution provider (hosted); customer (on-premise) |
| 7 | Mail relay | E-mail notices | UAT, production | [S] Cost to the tenant for message channels (Q-055) |
| 8 | Build and release pipeline | Jenkins or GitHub Actions | Build | Solution provider |

External systems (see §13):

| # | External system | Owner | Used for | Interface |
|---|---|---|---|---|
| 1 | KCHSL portal and later host applications | Consuming organisation | Sends documents, receives results and notices (W33) | INT-01, INT-08 |
| 2 | Cloud AI provider (one first) | To be agreed (OI-007) | Text structuring and insights (W34) | INT-02 |
| 3 | Private or local models | Deployment owner | Same tasks without outside calls | INT-03 |
| 4 | Storage backends | Deployment owner | Files (W35) | INT-04 |
| 5 | Document sources | Consuming organisation | Pulled documents (R2) | INT-05 |
| 6 | Identity provider | Customer | Single sign-on | INT-06 |
| 7 | Mail relay | Customer or solution provider | E-mail notices | INT-07 |
| 8 | Monitoring tool | Customer | Logs, metrics, traces | INT-09 |
| 9 | Billing system | Customer | Monthly usage export | INT-10 |
| 10 | E-signing and certificate services | To be agreed (Q-060) | Signing (R3 and later) | INT-11 |
| 11 | Cloud text-recognition engine | Optional | Only where a tenant allows it | INT-12 |

### 5.4 Module-to-service matrix

P = primary owner, U = uses. Columns: CW console-web · API platform-api · ORC pipeline-orchestrator · DW doc-worker · AW ai-worker · AG ai-gateway · SS search-service · EW event-worker · SDK sdk-python and sdk-js · UIC ui-components · DEP deployment packages (Helm, Terraform).

| Module | CW | API | ORC | DW | AW | AG | SS | EW | SDK | UIC | DEP |
|---|---|---|---|---|---|---|---|---|---|---|---|
| M001 Document Ingestion & Intake | - | P | U | U | - | - | - | - | U | - | - |
| M002 Validation, Preflight & Security Scanning | - | U | U | P | - | - | - | - | - | - | - |
| M003 Document Repository, Versioning & Lifecycle | U | P | - | U | - | - | - | U | - | - | - |
| M004 PDF Core Operations (Manipulation Toolkit) | - | U | - | P | - | - | - | - | U | - | - |
| M005 Content & Layout Extraction (Native PDFs) | - | - | U | P | U | - | - | - | - | - | - |
| M006 OCR & Scanned Document Processing | U | - | U | P | - | - | - | - | - | - | - |
| M007 Tables, Images, Forms & Rich Element Extraction | - | - | U | P | - | - | - | - | - | - | - |
| M008 AI Document Structuring | - | U | U | - | P | U | - | - | - | - | - |
| M009 AI Document Understanding & Insights | - | U | - | - | P | U | U | - | - | - | - |
| M010 Semantic Search & Knowledge Base | - | U | - | - | - | U | P | - | U | - | - |
| M011 Document Comparison & Change Detection | - | - | - | U | P | U | - | - | - | - | - |
| M012 Human-in-the-Loop Review & Editing | - | P | - | - | U | - | - | - | - | U | - |
| M013 Publishing & Document Viewer | - | P | - | - | - | - | U | U | - | U | - |
| M014 Annotation, Feedback & Collaboration | U | P | - | - | - | - | - | U | - | U | - |
| M015 Notifications & Events | U | U | - | - | - | - | - | P | - | - | - |
| M016 Generation, Conversion & Export | - | U | - | P | - | - | - | - | U | - | - |
| M017 Redaction, Signatures & Compliance | - | U | - | P | U | U | - | - | - | - | - |
| M018 Workflow & Pipeline Orchestration | U | U | P | - | - | - | - | U | - | - | - |
| M019 SDKs, APIs & Developer Experience | U | P | - | - | - | - | - | - | U | U | - |
| M020 Multi-Tenancy & Tenant Management | U | P | - | - | - | - | - | U | - | - | - |
| M021 Identity, Access & Security | U | P | - | - | - | - | - | - | U | - | - |
| M022 AI Model Gateway & Prompt Management | U | - | - | - | U | P | U | - | - | - | - |
| M023 Administration Console | P | U | - | - | - | - | - | - | - | - | - |
| M024 Usage Metering, Quotas & Billing | U | P | - | - | - | - | - | U | - | - | - |
| M025 Audit, Observability & Analytics | U | P | - | - | - | - | - | U | - | - | - |
| M026 Deployment, Scalability & Operations | - | - | - | - | - | - | - | - | - | - | P |

### 5.5 API groups and conventions

- Style: REST over HTTPS, JSON bodies, described by OpenAPI 3.1; the SDKs and the API reference are generated from it.
- Versioning: `/api/v1`; an old version is supported for twelve months after its successor (CQ-18); breaking changes only in a new version.
- Envelope: `{ data, meta, error }`; errors carry a code, a plain-language message and a request identifier.
- Pagination: cursor-based with a limit; sorting and filtering by documented fields.
- Idempotency: write calls accept an `Idempotency-Key` header; a repeat returns the first result (FR-151).
- Rate limits: reported in response headers; limits come from the tenant's plan (FR-151, CQ-18).
- Auth: access key in a header (first method, CQ-06); bearer token for console users; the tenant is taken from the proof of identity, never from the URL.
- Asynchronous work: a write that starts processing returns `202` with a job reference.

| API group | Base path | Typical operations | Main consumers |
|---|---|---|---|
| Documents | /api/v1/documents | upload, list, get, versions, status, delete, restore | A1, WF-24, WF-27, WF-28 |
| Batches | /api/v1/batches | create, status per file | A1 |
| Pipelines and profiles | /api/v1/pipelines | list, copy, configure, run | WF-13, A1 |
| Jobs | /api/v1/jobs | list, get, re-run, logs | WF-14 |
| Content and results | /api/v1/documents/{id}/content | text, layout, tables, structure, insights | A1 |
| Search and collections | /api/v1/search | keyword, meaning, ask, collections | A1, stream 3 screens |
| Review and publishing | /api/v1/reviews | queue, edit, approve, publish | stream 3 screens |
| Feedback | /api/v1/feedback | create, reply, status, export | WF-25 |
| Events and webhooks | /api/v1/webhooks | register, test, deliveries, re-send | WF-26 |
| Tenants and settings | /api/v1/tenants | create, suspend, configure, keys, region | WF-04, WF-05, WF-06 |
| Identity and access | /api/v1/access | users, roles, application keys, host role map, security settings | WF-07, WF-08, WF-09 |
| AI gateway admin | /api/v1/ai | providers, routing, prompts, cost, golden sets | WF-10, WF-11, WF-12 |
| Plans and usage | /api/v1/usage | plans, quotas, usage, statements, licences | WF-15, WF-16 |
| Audit and analytics | /api/v1/audit | search, export, analytics, health | WF-17, WF-18, WF-19 |
| Developer | /api/v1/developer | keys, versions, limits, portal content | WF-20, WF-21 |
| Engines and storage | /api/v1/engines | engines, storage backends | WF-22 |

### 5.6 Main request flows

**Sign-in (console user)**
1. The user enters a work e-mail on the sign-in screen (WF-01); the platform finds the tenant and its sign-in service.
2. The browser is sent to the organisation's sign-in service; on return the platform checks the identity token.
3. platform-api creates the user on first sign-in with no rights, maps host roles to platform roles, and issues a short-lived session token with a rotating refresh token.
4. The sign-in is written to the audit record.

**Core write: upload a document (W1, W33)**
1. The caller sends the PDF with a title through an SDK or the API; the API gateway checks the IP allow-list, the key and the rate limit.
2. platform-api checks size, title, profile and quota, stores the file in the tenant's object-store prefix, writes the document record with status Uploaded and the file hash.
3. platform-api answers `202` with the document number and job reference; a duplicate (same hash, same tenant) is reported with the earlier number.
4. The outbox publishes a job message; pipeline-orchestrator sets the status to Queued, then Processing.
5. The caller reads the status or receives a webhook when the document is Completed, Needs Review or Failed.

**Background job: scan to structure (W7, W9)**
1. pipeline-orchestrator runs doc-worker steps: validate, scan, extract, OCR where needed, tables.
2. It runs ai-worker steps: structure, classify, summarise; each AI call goes through ai-gateway.
3. Results are written to PostgreSQL and object storage; search-service indexes the text and vectors.
4. A failed step is retried three times with growing waits; the job then ends as Failed with a plain reason and the tenant administrator is told (CQ-09).

**Integration call: send text to an AI provider (W34)**
1. ai-worker asks ai-gateway for a task with a prompt name, a document extract and a result schema.
2. ai-gateway checks the tenant's rules (local only, allowed providers), applies masking and guardrails, and looks for a cached answer for the same instruction, model and input.
3. On a miss it calls the chosen provider; on a timeout or error it switches to the backup model.
4. The answer is checked against the result schema; a wrong shape is sent back for repair; the call, tokens and cost are recorded.

<!-- diagram: H04 | Upload and processing flow -->
```mermaid
flowchart LR
  A[Caller] -->|1 upload| B[platform-api]
  B -->|2 store| C[(Object storage)]
  B -->|3 record| D[(PostgreSQL)]
  B -->|4 job| E[Broker]
  E -->|5 steps| F[pipeline-orchestrator]
  F -->|6 read| G[doc-worker]
  F -->|7 structure| H[ai-worker]
  H -->|8 call| I[ai-gateway]
  I -->|9 route| J[AI provider]
  F -->|10 status| D
  B -->|11 status| A
  class A,J ext
```


## 6. Architecture Style & Patterns View

[S] The system re-framed by architectural choice, for architecture and security review and to justify the technology choices.

**Actors:** A1 Consuming application · A2 Developer · A3 Platform administrator · A4 Tenant administrator · A5 Reviewer / publisher · A6 End user · A7 Auditor

<!-- diagram: B04 | Architecture style and patterns view -->
```bands
title: Architecture style and patterns view
band: Presentation tier | blue | cols=3 | note=Single-page apps · generated clients
tile: console-web | React 19 · Next.js · role-aware
tile: SDKs | Python · JavaScript/TypeScript | badge=1
tile: ui-components | stream 3 | badge=3
band: Edge · API gateway · security | grey | cols=3 | note=Gateway pattern · network before application
tile: Ingress and WAF | TLS · rules
tile: Rate limit and allow-list | per plan · per tenant
tile: Signed links | time-limited
band: Authentication and authorisation | purple | cols=3 | note=Token-based stateless · refresh rotation
tile: Application keys | hashed · optional expiry
tile: Single sign-on | OIDC · SAML
tile: RBAC and scopes | custom roles
band: Application services tier | green | cols=3 | note=Modular core · job steps as sagas · outbox
tile: platform-api | modular monolith core
tile: Workers | doc · ai · event
tile: pipeline-orchestrator | retry · timers
band: AI and ML polyglot tier | pink | cols=3 | note=Gateway · adapter · strategy
tile: ai-gateway | Python
tile: Model adapters | cloud · local | badge=2
tile: Search service | hybrid ranking
band: Event bus and async messaging | amber | cols=3 | note=Queue-based load levelling
tile: Broker | priority lanes
tile: Dead-letter | failed reason
tile: Scheduler | timers
band: Data tier | blue | cols=3 | note=Repository pattern · tenant filter
tile: PostgreSQL | records
tile: OpenSearch | text and vectors
tile: Object storage | files
band: Platform, DevOps, observability | grey | cols=3 | note=Immutable images · one release
tile: Kubernetes and Helm | all hosting forms
tile: Jenkins | GitHub Actions alternative
tile: OpenTelemetry | tenant export
legend: 1=suggested; 2=awaiting client input; 3=later stream (stream 3)
```

<!-- diagram: H05 | Architecture style - arrows -->
```mermaid
flowchart TD
  subgraph PRES[Presentation tier]
    CON[console-web]
    SDK[SDKs]
  end
  subgraph EDGE[Edge and security]
    GW[Ingress and WAF]
    AUTH[Auth and RBAC]
  end
  subgraph APP[Application services tier]
    API[platform-api]
    ORC[pipeline-orchestrator]
    WRK[doc-worker and ai-worker]
    EW[event-worker]
  end
  subgraph AIT[AI and ML tier]
    AG[ai-gateway]
    SS[search-service]
  end
  subgraph BUS[Async]
    MQ[Broker]
  end
  subgraph DT[Data tier]
    DB[(PostgreSQL)]
    IDX[(OpenSearch)]
    OBJ[(Object storage)]
  end
  CON --> GW
  SDK --> GW
  GW --> AUTH
  AUTH --> API
  API --> MQ
  MQ --> ORC
  ORC --> WRK
  WRK --> AG
  MQ --> EW
  API --> DB
  WRK --> OBJ
  SS --> IDX
```

### 6.1 What this view tells you that the others do not

| Architectural choice | What the diagram makes explicit |
|---|---|
| One API, many clients | The console, the SDKs, the CLI and the later components all use the same REST API; no client has a private path to data. |
| Modular core, separate workers | The Node.js core is one deployable unit; CPU-heavy and AI work runs in separate Python services that scale on their own and can fail without taking the API down. |
| Polyglot by purpose | Node.js and TypeScript for request handling and the console; Python for PDF, OCR and AI libraries. The two meet only at the broker and at the AI gateway's HTTP interface. |
| Event-driven overlay | Notices, webhooks, usage counting and audit fan-out are driven by events published after the database commit; the request path stays synchronous and short. |
| Cloud-agnostic by packaging | Every box is an open component with a managed equivalent on AWS; no service in the core needs a public cloud API, so on-premise and air-gapped installs run the same code. |
| Tenant key everywhere | The tenant appears at the edge, in the token, in every query, in every storage path and in every search index. |

### 6.2 Design patterns visible in this view

| Tier | Patterns applied |
|---|---|
| Presentation | Generated API client; feature-first folders |
| Edge, gateway, security | API Gateway; rate limiting; signed URL |
| Authentication | Token-based stateless sessions; RBAC; Policy object |
| Application services | Modular monolith; Repository; Saga (job steps); Outbox; Idempotency key |
| AI and ML | Adapter; Strategy (routing); Circuit Breaker; Facade (gateway) |
| Event bus | Queue-based load levelling; Dead-letter queue; Scheduler |
| Data | Repository; tenant filter; envelope encryption; soft delete |
| Platform | Infrastructure as code; immutable images |

### 6.3 The 3-Tier Module Pattern

[S] The platform is built as modules; each module has a request tier, an optional processing tier and an AI tier where the module needs one. A module that needs only the first tier (most of Group D) has no worker.

| Tier | Service archetype | Stack | Responsibility |
|---|---|---|---|
| M1 * | Domain service | Node.js 22 · NestJS · TypeScript · PostgreSQL (Prisma) | Accepts the request, checks rights and quota, stores the record and starts the job (module folder in platform-api) |
| M2 * | Policy engine | TypeScript module | Tenant rules: retention, limits, who may do what, lifecycle transitions |
| M3 | AI agent | Python 3.12 · FastAPI · ai-gateway | Prompts, schemas and checks for the AI steps of the module |
| O1 | Background worker | Python 3.12 · Celery · RabbitMQ | Extraction, OCR, conversion, indexing, webhook delivery |
| O2 | Analyzer / helper | Python libraries | Layout analysis, table detection, comparison, sensitive-data patterns |

`*` = must-have for every module. When to break the optional tiers out of M1:

| Service to extract | Forcing function |
|---|---|
| Background worker (O1) | Job volume starts to slow request latency, or a tenant needs a dedicated worker pool for isolation |
| AI agent (M3) | AI calls need their own scaling, GPU nodes or a different release cycle from the core |
| A core module as its own service | A second team owns it, or one tenant tier (dedicated deployment) needs only that module |

## 7. Deployment View

**AWS · Region: ap-south-1 (Mumbai), first region offered; the tenant decides the region · Account: Deepmindz hosted-solution account (placeholder)**

[S] The application is not bound to a cloud: every component below is an open component with a managed equivalent on AWS, and the same Helm release runs on the customer's servers (Option B, §7.6.2). This view is one instantiation: Option A, the hosted solution. AWS suits the hosted form because the managed services remove database, queue and search operations from a small operating team, and a region close to the first tenants keeps data in India.

Scope note: networking (VPC layout), autoscaling rules, multi-AZ detail, multi-region and disaster-recovery topology are summarised in 7.6 to 7.11 and are not drawn in this service catalogue.

<!-- diagram: B05 | Deployment view - AWS service catalogue -->
```bands
title: Deployment view - Option A, AWS hosted solution
band: 1. Users, edge, API | grey | cols=4
tile: Route 53 | DNS · per-tenant sub-domains
tile: CloudFront | console static files · S3 origin
tile: AWS WAF and Shield | OWASP rules · DDoS
tile: Application Load Balancer | TLS · routes to ingress
band: 2. Compute | green | cols=3 | note=Containers on Amazon EKS, no serverless for long-running services
tile: EKS node group general | platform-api · console · gateway · search
tile: EKS node group workers | doc-worker · ai-worker · orchestrator · event-worker
tile: EKS node group GPU | local models · OCR at scale | badge=2
band: 3. Async messaging, events, scheduling | amber | cols=3
tile: Amazon MQ for RabbitMQ | job and event queues
tile: Celery beat in EKS | schedules
tile: Amazon SES | e-mail notices
band: 4. Data layer | blue | cols=4 | note=Encryption at rest with AWS KMS
tile: Amazon RDS for PostgreSQL | Multi-AZ · private subnet
tile: Amazon OpenSearch Service | text and vector index
tile: Amazon S3 | files · versioning · SSE-KMS
tile: Amazon ElastiCache for Redis | cache · locks
band: 5. Observability, security, platform | grey | cols=4
tile: CloudWatch and OpenTelemetry | logs · metrics · traces
tile: Secrets Manager and KMS | secrets · tenant keys
tile: ECR and Terraform | images · infrastructure
tile: Jenkins in the build account | pipeline | badge=1
legend: 1=suggested; 2=awaiting client input
caption: Service names follow the AWS naming; only plain built-in icons are used in this picture.
```

<!-- diagram: H06 | Deployment view - arrows -->
```mermaid
flowchart TD
  subgraph EDGE[Edge]
    R53[Route 53]
    CF[CloudFront]
    WAF[WAF]
    ALB[Load balancer]
  end
  subgraph EKS[Amazon EKS]
    API[platform-api]
    WRK[Workers]
    AG[ai-gateway]
    SS[search-service]
  end
  subgraph DATA[Data and messaging]
    MQ[Amazon MQ]
    DB[(RDS PostgreSQL)]
    OS[(OpenSearch)]
    S3[(S3)]
    RD[(ElastiCache)]
  end
  R53 --> CF
  R53 --> WAF
  WAF --> ALB
  ALB --> API
  API --> MQ
  MQ --> WRK
  WRK --> AG
  API --> DB
  WRK --> S3
  SS --> OS
  API --> RD
```

### 7.1 Service mapping

| HLD layer | Component | Cloud service | Rationale and trade-offs |
|---|---|---|---|
| Edge | DNS | Route 53 | Per-tenant sub-domains when a tenant wants its own address later (CQ-20) |
| Edge | CDN | CloudFront with S3 origin | Serves the console files; the alternative is Nginx on the cluster, which adds load to the cluster |
| Edge | WAF and DDoS | AWS WAF · Shield | Managed OWASP rules; on-premise uses ModSecurity |
| Edge | Load balancer | Application Load Balancer | Terminates TLS 1.2+ and sends traffic to the ingress |
| Compute | Containers | Amazon EKS | One Helm release for hosted and on-premise (Option B); more to operate than ECS Fargate, accepted for portability and GPU nodes |
| Compute | Container images | Amazon ECR | Private images; scanned on push |
| Compute | GPU nodes | EKS GPU node group | Local models and large-scale OCR; only where a tenant needs local AI |
| Async | Message broker | Amazon MQ for RabbitMQ | Managed equivalent of self-hosted RabbitMQ; one broker type on both options |
| Async | Schedules | Celery beat on EKS | Same on both options; EventBridge is not used so that the code stays portable |
| Async | E-mail | Amazon SES | E-mail first (CQ-23); cost to the tenant (Q-055); on-premise uses the customer's SMTP relay |
| Data | Records | Amazon RDS for PostgreSQL (Multi-AZ) | Managed PostgreSQL in a private subnet; Aurora PostgreSQL costs more and is an option for heavy load; self-hosted PostgreSQL on EC2 costs less but needs a DBA |
| Data | Search | Amazon OpenSearch Service | Managed equivalent of self-hosted OpenSearch; full-text and vector in one engine |
| Data | Files | Amazon S3 | Per-tenant prefix, versioning, SSE-KMS; MinIO on-premise speaks the same API |
| Data | Cache | Amazon ElastiCache for Redis | Cache, locks, counters |
| Data | Keys | AWS KMS | Platform-held keys first (Q-021); customer keys later |
| Security | Secrets | AWS Secrets Manager | Database and provider secrets; HashiCorp Vault on-premise |
| Observability | Logs and metrics | CloudWatch with OpenTelemetry collector | Customers can receive their own data in open formats (Q-077) |
| AI | Cloud model runtime | Provider chosen with the customer (OI-007); Amazon Bedrock is one option | Kept behind the AI gateway so the choice can change |
| Platform | Infrastructure as code | Terraform | Same tool for both options |
| Platform | Build | Jenkins on EC2 or EKS agents | Standard tool; GitHub Actions is the alternative |

### 7.2 Serverless choices

[S] No serverless component is proposed. Long-running services (API, workers, gateway) stay on containers, and the on-premise and air-gapped forms have no serverless equivalent. Everything bursty or scheduled is a queue-backed worker or a scheduled job on the cluster.

### 7.3 Deliberately not in this view

- **Multi-region active-active** - not needed for the first tenant; a tenant gets a different region by being placed in that region's installation (FR-158).
- **Autoscaling rules** - set after performance testing (§15).
- **Security-group and firewall rules** - produced with the infrastructure code, not drawn here.
- **Cost model** - no prices in this HLD; Appendix B gives the sizing drivers.
- **AWS-managed AI services as a requirement** - the AI gateway keeps providers replaceable.

### 7.4 How this view evolves

| When | What is added to this view |
|---|---|
| Stream 1 (APIs and consoles) | Everything in the catalogue except the GPU node group; one production installation in Mumbai |
| Stream 2 (SDK) | Package registry for the SDKs; the developer portal on the CDN |
| Stream 3 (client-side screens) | Static hosting for the embeddable components; no new compute |
| R2 and later | Source connectors (pull from folders and e-mail), a second text-recognition engine, GPU nodes when a tenant needs local models |
| On request | A dedicated database or a fully dedicated deployment for a tenant; an additional region |

### 7.5 Flow diagrams

Not required - flow diagrams are produced at depth full; this document is written at depth standard. One consolidated end-to-end flow is given below, and the four main request flows are in 5.6.

<!-- diagram: F01 | End-to-end document flow -->
```tierflow
title: Document from upload to result
tiers: Client | Interface | Compute | Async and events | Data store
node: caller | Consuming application | tier=1 | row=2 | icon=gen:user
node: api | platform-api | tier=2 | row=2 | icon=gen:server
node: orc | pipeline-orchestrator | tier=3 | row=2 | icon=gen:pipe
node: dw | doc-worker | tier=3 | row=3 | icon=gen:gear
node: aw | ai-worker and ai-gateway | tier=3 | row=1 | icon=gen:gear
node: mq | Broker | tier=4 | row=2 | icon=gen:queue
node: ev | event-worker | tier=4 | row=3 | icon=gen:mail
node: db | PostgreSQL | tier=5 | row=1 | icon=gen:db
node: obj | Object storage | tier=5 | row=3 | icon=gen:store
edge: caller -> api | 1
edge: api -> db | 2
edge: api -> mq | 3
edge: mq -> orc | 4
edge: orc -> dw | 5
edge: dw -> obj | 6
edge: orc -> aw | 7
edge: mq -> ev | 8
edge: ev -> caller | 9
caption: 1 upload · 2 record and file · 3 job queued · 4 job taken · 5 check, scan, read · 6 files stored · 7 structure and insights · 8 event · 9 webhook or status read.
```

### 7.6 Hosting options

[S] The client has not decided where the platform will be hosted. AWS is Option A (the hosted solution run by Deepmindz) and on-premise is Option B (an installation on the customer's own servers, including an air-gapped form). The choice is a client query (G.3 and G.5). The two options use the same services; the table compares what changes. A third form, the demonstration on Railway (7.6.3), is Deepmindz's own test environment and is not offered as a hosting option.

#### 7.6.1 Option A - AWS hosted solution

<!-- diagram: B06 | Hosting option A - AWS -->
```bands
title: Option A - AWS, region ap-south-1
group: One VPC, three availability zones | note=private subnets for all services
band: Public subnets | grey | cols=3
tile: Application Load Balancer | TLS
tile: AWS WAF | rules
tile: NAT gateway | outbound to AI providers
band: Private subnets - compute | green | cols=3
tile: EKS nodes general | API · console · gateway
tile: EKS nodes workers | doc · ai · events
tile: EKS nodes GPU | optional | badge=2
band: Private subnets - data | blue | cols=4
tile: Amazon MQ | RabbitMQ
tile: ElastiCache | Redis
tile: OpenSearch | domain
tile: Amazon RDS for PostgreSQL | Multi-AZ
endgroup
band: Outside the VPC | amber | cols=3 | dashed
tile: Amazon S3 | gateway endpoint
tile: KMS and Secrets Manager | endpoints
tile: AI providers | HTTPS through NAT | badge=2
legend: 1=suggested; 2=awaiting client input
```

<!-- diagram: H07 | Option A network layout -->
```mermaid
flowchart TD
  NET[Internet] --> WAF[WAF and load balancer]
  subgraph VPC[VPC in ap-south-1]
    subgraph PUB[Public subnets]
      WAF
      NAT[NAT gateway]
    end
    subgraph PRIV[Private subnets]
      EKS[EKS nodes]
      MQ[Amazon MQ]
      OS[(OpenSearch)]
      RD[(ElastiCache)]
    end
  end
  WAF --> EKS
  EKS --> MQ
  EKS --> OS
  EKS --> RD
  EKS --> S3[(S3)]
  EKS --> ATL[(RDS PostgreSQL)]
  EKS --> NAT
  NAT --> LLM[AI providers]
  class NET,LLM ext
```

#### 7.6.2 Option B - On-premise

<!-- diagram: B07 | Hosting option B - on-premise -->
```bands
title: Option B - on-premise installation, optionally air-gapped
group: Customer data centre | note=VLANs by zone
band: DMZ | grey | cols=3
tile: Nginx or HAProxy | TLS · ingress
tile: ModSecurity | optional WAF
tile: SMTP relay | customer's
band: Application zone | green | cols=3
tile: Kubernetes cluster RKE2 | 3 or more nodes
tile: Worker nodes | doc · ai · events
tile: GPU nodes | local models | badge=2
band: Data zone | blue | cols=4
tile: PostgreSQL | primary and standby
tile: OpenSearch cluster | 3 nodes
tile: MinIO | S3 API
tile: RabbitMQ and Redis | clustered
band: Operations zone | purple | cols=4
tile: HashiCorp Vault | secrets · keys
tile: Prometheus Grafana Loki | monitoring
tile: Harbor registry | images · signed packages
tile: Jenkins | on-site or off-site build
endgroup
band: Outside the data centre | amber | cols=2 | dashed
tile: Signed update package | carried in on media when air-gapped
tile: Customer identity provider | OIDC or SAML | badge=2
legend: 1=suggested; 2=awaiting client input
```

<!-- diagram: H08 | Option B network layout -->
```mermaid
flowchart TD
  USR[Customer users] --> DMZ[Nginx and WAF]
  subgraph DC[Customer data centre]
    subgraph APPZ[Application zone]
      K8S[Kubernetes cluster]
      GPU[GPU nodes]
    end
    subgraph DATAZ[Data zone]
      MDB[(PostgreSQL)]
      OSX[(OpenSearch)]
      MIN[(MinIO)]
      MQX[RabbitMQ and Redis]
    end
    subgraph OPSZ[Operations zone]
      VLT[Vault]
      MON[Monitoring]
      REG[Harbor]
    end
  end
  DMZ --> K8S
  K8S --> GPU
  K8S --> MDB
  K8S --> OSX
  K8S --> MIN
  K8S --> MQX
  K8S --> VLT
  K8S --> MON
  REG --> K8S
  class USR ext
```

| Topic | Option A - AWS | Option B - on-premise | Contract status |
|---|---|---|---|
| Compute | Amazon EKS | Kubernetes (RKE2 or k3s) on customer VMs; customer patches the VMs | No contract; suggested |
| Database | Amazon RDS for PostgreSQL 17 (Multi-AZ) | PostgreSQL 17 primary with one streaming standby on customer VMs | No contract; suggested |
| Search | Amazon OpenSearch Service | OpenSearch cluster | No contract; suggested |
| Document storage | Amazon S3 | MinIO or any S3-compatible, NFS or local disk (FR-024) | No contract; suggested |
| Load balancer / WAF | ALB with AWS WAF | Nginx or HAProxy, ModSecurity if wanted; certificates by the customer | No contract; suggested |
| Queue and cache | Amazon MQ, ElastiCache | RabbitMQ and Redis on VMs | No contract; suggested |
| E-mail | Amazon SES | Customer SMTP relay | No contract; suggested |
| Monitoring | CloudWatch and OpenTelemetry | Prometheus, Grafana, Loki or the customer's tool | No contract; suggested |
| Backup | RDS automated backups with point-in-time restore, S3 versioning, snapshots; same region | Customer backup tool; restore tested before go-live | No contract; suggested |
| AI models | Cloud provider through the gateway; optional local models | Local models by default; cloud calls off by tenant setting (Q-005); no outside calls when air-gapped (FR-193) | No contract; suggested |
| Connectivity to client systems | Internet over HTTPS; VPN or private link on request | Customer network; no internet when air-gapped | No contract; suggested |
| Who provides and operates | Deepmindz | The customer, or Deepmindz under a support arrangement | To be agreed |
| Effect on NFR targets | Availability and recovery targets can be committed (§15) | Targets depend on the customer's hardware and operations | To be agreed |
| Effect on cost and plan | Monthly hosting cost carried by Deepmindz and charged through plans | Customer carries hardware and licences; licence file per installation (FR-185) | To be agreed |

#### 7.6.3 Demonstration on Railway

Decided by the product owner, 13 Dec 2026: the application is first deployed on Railway for demonstration, and **all functionality is tested there, not a subset**. Production later runs on AWS (Option A). A function is accepted only after it has run on Railway.

<!-- diagram: B09 | Demonstration on Railway -->
```bands
title: Demonstration on Railway, one project
band: Public | grey | cols=1
tile: console-web | the only public address · HTTPS at Railway's edge
band: Application services | green | cols=4 | note=private network, no public address
tile: platform-api | REST /api/v1
tile: event-worker | webhooks · mail · jobs
tile: ai-gateway | provider adapters
tile: ai services | ai-worker · doc-worker · pipeline-orchestrator · search-service
band: Data services | blue | cols=4
tile: postgres | PostgreSQL 16 with pgvector · volume
tile: redis | Railway template
tile: rabbitmq | image service
tile: opensearch | image service · memory to confirm | badge=2
band: Outside | amber | cols=2 | dashed
tile: AI providers | HTTPS
tile: Mail | HTTPS mail service key if SMTP ports are blocked | badge=2
legend: 1=suggested; 2=awaiting confirmation
```

| Item | Demonstration on Railway | Production on AWS (Option A) |
|---|---|---|
| Compute | One Railway service per container image, built from the repository by `deploy/railway/deploy.sh` | Amazon EKS with one Helm release |
| Database | Railway PostgreSQL with pgvector, with a volume | Amazon RDS for PostgreSQL (Multi-AZ) |
| Queue, cache, search | RabbitMQ, Redis and OpenSearch as Railway services | Amazon MQ, ElastiCache, OpenSearch Service |
| Secrets | Railway service variables, never in the repository | KMS and Secrets Manager |
| Profile | Development profile; the private network has no TLS; the public side is HTTPS | Production profile with TLS to every store |
| Who pays and operates | Deepmindz | Deepmindz |
| Open | Railway plan and size, mail through an HTTPS key (the Hobby plan blocks outgoing mail ports), image versions | Sizing in 7.11 |

[S] The demonstration holds synthetic and sample data only; production data is not copied to it (7.7). The runbook is `docs/runbook/DEPLOY-RAILWAY-DEMO-v0.1.md`.

### 7.7 Environments

| Environment | Purpose | Data | Integrations connected | Sizing | Access |
|---|---|---|---|---|---|
| Development | Build and developer test | Synthetic and sample documents | Stubs and a test AI provider | Minimum | Engineers |
| UAT | Acceptance by the client and QA | Sample documents supplied by the client; no production data | Test identity provider, test AI provider, test mail | Small profile | QA, client reviewers |
| Demonstration (Railway) | Full functional test of the whole product before production; demonstrations to the customer | Synthetic and sample documents | Stubs and a test AI provider | Per Railway plan (to confirm) | Engineers, product owner, invited reviewers |
| Production | Live tenants | Real tenant data | All live | Per sizing profile (7.11) | Operators only; tenants through the console and API |

[S] Training is not planned. The demonstration environment on Railway (7.6.3) serves demonstrations and the full functional test; a sandbox tenant in UAT serves acceptance. Production data is not copied to test environments (Q-ENV-02 assumed; G.5).

### 7.8 Connectivity to client and external systems

| From | To | Route | Protocol and port family | Who sets it up | Lead-time risk |
|---|---|---|---|---|---|
| Consuming application | Platform API | Internet (or VPN on request) | HTTPS 443 | Consuming organisation | Low |
| Platform | Webhook receivers | Internet | HTTPS 443 | Consuming organisation allows the platform's addresses | Medium |
| Platform | Cloud AI provider | Internet through NAT | HTTPS 443 | Solution provider; provider account by the tenant or Deepmindz | Medium, until the provider is agreed (OI-007) |
| Platform | Document sources | Internet or VPN | HTTPS, SFTP, IMAP | Consuming organisation grants access (OI-005) | Medium |
| Console users | Identity provider | Browser redirect | HTTPS 443 | Customer IT | Medium, until the service is named (CQ-01) |
| Platform | Mail relay | Internet or internal | SMTP submission, SES API | Solution provider or customer | Low |
| Platform | Monitoring tool | Internet or internal | OTLP, Prometheus scrape | Customer | Low |
| Platform | Billing system | File export | HTTPS download | Customer | Low |

### 7.9 CI/CD and release flow

- Standard tool: Jenkins, running declarative pipelines kept in the repository. Alternative: GitHub Actions, suggested when the code is hosted on GitHub and the team wants no build servers to operate; the stages below are the same.
- Branch model: trunk-based with short-lived `feat/` and `fix/` branches and pull requests; releases are tagged `v1.x.y`.
- Pipeline stages: 1 checkout and cache restore · 2 lint and type check · 3 unit tests (80% coverage gate) · 4 dependency and secret scan · 5 build images and push to the registry (ECR on AWS, Harbor on-premise) · 6 database migration dry run · 7 deploy to development with Helm · 8 API and end-to-end tests (Playwright for the console) · 9 deploy to UAT after approval · 10 deploy to production after approval · 11 smoke test.
- Database migrations run as a Helm pre-upgrade job using versioned migration scripts (Prisma Migrate); each is backward compatible for one release so that upgrades need no downtime (FR-196).
- Approval gates: UAT by the product owner; production by the product owner and the operations lead (release approver to be confirmed; G.3).
- Rollback: Helm rollback to the previous release; migrations are expand-then-contract so the previous release still runs.
- Demonstration deploy: services are deployed to Railway with `deploy/railway/deploy.sh <service> --go` (a dry run without `--go`); the pipeline builds images, and the deploy to Railway is a separate, manual step until the product owner asks for more.
- Code hosting: Deepmindz's Git repository; hand-over to a customer for an on-premise or source licence is by agreement (G.5).

### 7.10 Backup, restore and monitoring

| Item | Backup and restore | Retention | Restore test |
|---|---|---|---|
| PostgreSQL | Automated backups with point-in-time restore (RDS); base backup plus write-ahead log archive on-premise (pgBackRest or equivalent) | 35 days of point-in-time plus monthly snapshots | Quarterly |
| Object storage | Versioning and cross-AZ durability; on-premise MinIO replication | Versions kept per lifecycle rule (Q-023) | Quarterly |
| OpenSearch | Snapshots to object storage; an index can also be rebuilt from stored content | 14 daily snapshots | Half-yearly |
| Configuration | Helm values and Terraform state in the repository | With the repository | At each release |

- Backups stay in the same region as the tenant's data (CQ-05 assumption).
- Monitoring: structured logs, metrics and traces through OpenTelemetry; dashboards in the console (WF-17) and in Grafana for operators; alerts on service health, queue depth, failed jobs, error rate and certificate expiry.
- Alerts go to the platform administrator group by e-mail and an on-call channel; the tenant administrator is told of job failures (CQ-09). Support hours and the alert recipients on the customer's side are a client query (G.3).

### 7.11 Indicative sizing

[S] Sizing basis: a few thousand documents a month at the start, documents up to 1,000 pages (Q-004), a small number of console users per tenant, a handful of tenants in year one. These figures are assumptions (G.5). Final sizes come from performance testing on the client's sample documents.

| Service | Development | UAT | Production (small profile) |
|---|---|---|---|
| console-web | 1 replica | 1 replica | CDN |
| platform-api | 1 pod, 0.5 vCPU, 1 GB | 1 pod, 1 vCPU, 2 GB | 2 pods, 2 vCPU, 4 GB each |
| pipeline-orchestrator | 1 pod | 1 pod | 2 pods, 1 vCPU, 2 GB each |
| doc-worker | 1 pod, 2 vCPU, 4 GB | 1 pod, 2 vCPU, 4 GB | 2 to 4 pods, 4 vCPU, 8 GB each |
| ai-worker | 1 pod | 1 pod | 2 pods, 2 vCPU, 4 GB each |
| ai-gateway | 1 pod | 1 pod | 2 pods, 1 vCPU, 2 GB each |
| search-service | 1 pod | 1 pod | 2 pods, 1 vCPU, 2 GB each |
| event-worker | 1 pod | 1 pod | 2 pods, 0.5 vCPU, 1 GB each |
| PostgreSQL | single instance | Multi-AZ, small | Multi-AZ, 2 vCPU, 8 GB each, with one read replica when reports need it |
| OpenSearch | single node | single node | 3 data nodes, 2 vCPU, 8 GB each |
| Object storage | 100 GB | 500 GB | 2 TB, growing with volume |
| GPU node | none | none | none unless a tenant needs local models |

Medium and large profiles (FR-197) are defined from the volumes the customer agrees (Q-079).

## 8. Architecture Style Decision

| Option | Pros | Cons | Verdict |
|---|---|---|---|
| Monolith | Simple to build and run; one release | Heavy PDF and AI work would share memory and CPU with the API; one language for two very different library ecosystems; no independent scaling | Rejected |
| 3-Tier | Familiar; clear layers | Does not give separate scaling for workers and AI; no answer for jobs that run for minutes | Partial use - the shape inside each module |
| Microservices | Independent scaling and release; fits several teams | 26 modules as 26 services would be far more operations than one team can run; distributed transactions across tenancy, usage and audit | Rejected - only 8 units are split out |
| Serverless | No servers to run in the cloud | Not available on-premise or air-gapped; long jobs and large files; cold starts | Rejected - no use proposed (§7.2) |
| Event-Driven | Decouples jobs, notices, audit and metering; retry and replay | Harder to debug; needs idempotent consumers | Used for jobs, notices, usage and audit |
| Hybrid | Combines a modular core with separately scaled workers | Two languages and a broker to operate | Chosen |

**Chosen style** [S] Hybrid: a modular Node.js core, separately scaled Python workers and AI services, and an event-driven overlay for jobs, notices, usage and audit.

**Rationale**
- [S] Twenty-six modules and 197 features are built by one team over three streams; one modular core keeps the first stream deliverable (consoles and APIs) without the cost of 26 services.
- [S] Document and AI work is CPU, memory and GPU heavy, runs for seconds to minutes and uses Python libraries; separate workers scale and fail on their own (FR-137, FR-194).
- [S] The product must run hosted, dedicated, on-premise and air-gapped (FR-191 to FR-193); containers on Kubernetes packaged with Helm are the one form that fits all four.
- [S] Tenant isolation tiers (FR-156) include a fully dedicated deployment; a modular core with a small number of services is realistic to deploy per tenant.
- [S] Notifications, webhooks, audit and metering must not slow the request path (FR-118, FR-181, FR-186); events and queues carry them.

**Not chosen** [S] Full microservices (one per module) and serverless-first were rejected for the reasons above. Deliberately not split: the identity, tenancy, repository, usage and audit modules stay in the core because they share one data model and one transaction boundary; the console is one application, not one per role (role-aware menus instead).

## 9. Technology Stack

**Layer map**
- Presentation: React 19 · Next.js 15 (app router, built as static files) · TypeScript 5 · a component library chosen at build start · generated API clients (user: React)
- Edge: [S] CloudFront or Nginx · AWS WAF or ModSecurity · Kubernetes ingress
- Auth: [S] JWT access tokens (15 minutes) with rotating refresh tokens · OIDC and SAML single sign-on · access keys, client credentials and signed requests for applications · RBAC
- App services: Node.js 22 LTS · NestJS 11 · TypeScript · Prisma (decided 11 Dec 2026) · [S] Python 3.12 · FastAPI · Celery 5 for workers
- AI: [S] Python 3.12 · ai-gateway with provider adapters · self-hosted open-weight models served through a local inference server · multilingual embeddings model run inside the deployment (Q-044) · Tesseract as the offline text-recognition engine behind an adapter (CQ-19)
- Event / messaging: RabbitMQ (decided 13 Dec 2026, both options and the demonstration) · Celery beat · transactional outbox
- Data: PostgreSQL 17 (decided 11 Dec 2026; MongoDB only if mandatory, and nothing in the FRD says so) · OpenSearch 3 (decided 13 Dec 2026; pgvector only for small vector sets) · Redis 7 · S3-compatible object storage (S3 or MinIO)
- DevOps / platform: Docker · Kubernetes on Amazon EKS for production (decided 13 Dec 2026) with Helm · Terraform · Jenkins with GitHub Actions as alternative (decided 13 Dec 2026) · Railway for the demonstration · Harbor or Amazon ECR · OpenTelemetry · Prometheus and Grafana or CloudWatch
- Integrations: REST and webhooks · OIDC and SAML · SMTP and Amazon SES · S3 API · SFTP and IMAP clients for connectors (R2)
- Testing: [S] Jest and Supertest (Node.js) · pytest (Python) · Playwright (console end to end) · contract tests against the OpenAPI file · 80 percent unit-test coverage target

Note: Versions are the current long-term-support lines at the date of this document and are re-confirmed at the start of the build (G.2).

### 9.1 Supporting libraries

| Purpose | Library / tool | Used in | Notes |
|---|---|---|---|
| Validation | Zod (TypeScript), Pydantic (Python) | platform-api, workers | Schemas shared with the OpenAPI file |
| ORM and migrations | Prisma (Prisma Client and Prisma Migrate) | platform-api | Tenant filter applied by a base repository |
| PDF reading | pypdf and pdfplumber; a PDF library under a licence that allows commercial redistribution | doc-worker | [S] Licence check before choosing (G.2); review list for legal: `docs/foundation/LIBRARY-LICENCE-REVIEW-LIST-v0.1.md` (10 rows; Ghostscript is the main question) |
| PDF repair and write | pikepdf, qpdf | doc-worker | Repair, merge, split, protect |
| Rendering | pdf rendering library (PDFium binding) | doc-worker | Thumbnails and page images |
| OCR | Tesseract, OCRmyPDF | doc-worker | Searchable PDF output (FR-047); further engines as adapters |
| Tables | pdfplumber, Camelot | doc-worker | Tuned on KCHSL samples (Q-034) |
| Malware scan | ClamAV | doc-worker | Replaceable adapter (Q-020) |
| Queue | Celery, Kombu, amqplib | workers, platform-api | RabbitMQ transport |
| Job UI data | Flower or the platform's own job views | console | Console uses its own APIs |
| Identity | openid-client, passport, SAML library | platform-api | Federation |
| Hashing and crypto | argon2, node crypto, cryptography (Python) | platform-api, workers | Key hashing, HMAC signing, envelope encryption |
| Search client | OpenSearch clients for Node.js and Python | search-service | Hybrid ranking |
| Documents out | docx and spreadsheet writers, a headless office converter | doc-worker | PDF and Office conversion (FR-125, FR-126) |
| API docs | OpenAPI 3.1 and a generated reference | developer portal | SDK generation |
| Logging and tracing | OpenTelemetry SDKs, pino, structlog | all services | Tenant and request identifiers on every line |
| Testing | Jest, Supertest, pytest, Playwright | all | Test data is synthetic |

### 9.2 Differences from the contract stack

Not applicable - there is no contract stack; differences from the source features document are in Gaps & Assumptions G.4.

## 10. Design Patterns Catalogue

**Catalogue**
- API Gateway: ingress and rate limiting at the edge - one door, one place for limits and allow-lists.
- Gateway and Facade (AI): ai-gateway - features never call providers directly, so models can be switched and costed.
- Adapter: storage backends, text-recognition engines, malware scanners, AI providers, notification channels, identity services - every outside dependency is replaceable (FR-024, FR-049, FR-167).
- Repository with tenant filter: all data access in platform-api and the workers - the tenant key cannot be forgotten.
- Modular monolith: platform-api - module-per-capability inside one deployable unit.
- Saga: pipeline steps in pipeline-orchestrator - a job survives restart and continues from its last finished step (FR-137).
- Outbox: events written with the record and published after commit - no event lost, none sent for a failed write.
- Idempotency key: write calls and webhook deliveries - repeated calls and re-runs never double count or double create (FR-151, FR-181).
- Strategy: AI model routing and OCR routing - choose by task, tenant, cost tier or page type (FR-044, FR-169).
- Circuit Breaker and fall-back: ai-gateway and webhook delivery - fail fast and switch to a backup model (FR-169).
- Scheduler: Celery beat - purge, scheduled publish, digests, escalation.
- Queue-based load levelling with priority lanes: broker - protects the API from bursts and serves plans fairly (FR-139).
- Policy object: tenant rules for retention, limits and transitions - rules are configuration, not code (§18.9).
- Envelope encryption: per-tenant data keys wrapped by a key service - customer keys can be introduced later (FR-157).
- Soft delete with legal hold: documents - recycle bin, restore window, hold blocks purge (FR-022, FR-023).
- Signed URL: download and preview links - time-limited, one item only (FR-165).
- Token-based stateless sessions: console and API - short access tokens, rotating refresh tokens.
- Dead-letter queue: broker - a message that fails its last retry is kept for inspection and re-run.
- Infrastructure as code with immutable images: Terraform, Helm, Docker - environments are rebuilt, not patched.
- Generated API client: SDKs and console - built from the OpenAPI file so clients cannot drift.
- Event-carried audit: every action writes an immutable audit event (FR-186).


## 11. Auth & Security Design

**Identity sources**
- Applications (A1, A2): access keys first, with an optional expiry date set by the tenant (CQ-06); client credential exchange and signed requests are supported (FR-159).
- Console users (A3, A4): single sign-on with the organisation's own sign-in service through OIDC or SAML (FR-160); the console keeps no passwords of its own (WF-01). Which service the customer uses is open (CQ-01).
- End users (A5, A6, A7): arrive through the consuming application with its identity token passed through (FR-160); their screens follow in stream 3.
- A person signing in for the first time is created with no rights until a role is given (CQ-01 assumption). An unmapped host role gives only the minimum rights and is recorded (FR-163).

**Token spec**
- [S] Console session: JWT access token, 15 minutes; rotating refresh token, 8 hours of inactivity; refresh token reuse revokes the family.
- [S] A refresh token is checked and marked used in one atomic step, so two requests with the same token give one new session and one refusal. Every way a session ends (sign-out, time-out, reuse, lock, role removal, administrator action) goes through one shared function that revokes it, removes it from the user's active list and writes the audit entry (baseline SC-A07-09, -10).
- Refresh-token records are kept in the platform database (decided 13 Dec 2026), in the table `refresh_tokens` (Appendix A.M2); removing a role ends the user's open sessions at once through the shared session-end function.
- Application keys: shown once at creation, stored only as a salted hash, with an optional expiry date, revocable at any time (FR-147).
- Signed links for download and preview: default 15 minutes, longest 24 hours, both set per tenant (CQ-07); a link refers to one item only (FR-165).
- [S] Lock-out: five failed sign-ins in ten minutes lock the account for fifteen minutes; applies to service-held sessions only, since passwords are held by the customer's sign-in service.

**MFA** [S] Delegated to the customer's sign-in service; the console accepts the sign-in only when the identity token states a strong method for platform administrators. A platform setting makes this mandatory for A3. Decided by the product owner, 13 Dec 2026: the platform also enforces its own second factor (authenticator app) for platform administrators, in addition to the sign-in service.

**RBAC**
- Six standard roles: Platform Admin, Tenant Admin, Reviewer, Publisher, Viewer, Contributor; a tenant administrator can create custom roles from the available rights (FR-161). The exact rights of each role are an open query (CQ-03).
- Permissions are expressed as Action × Resource × Scope; scopes are tenant, workspace, collection, document, version and section (FR-162).
- Host application roles map to platform roles in the console (FR-163, WF-07).
- The platform administrator acts on all tenants; a tenant administrator only on their own; cross-tenant attempts are refused and recorded (FR-153).

**Sensitive data**
- Encryption in transit: TLS 1.2 or later on every connection, including between services inside the cluster where the tenant tier requires it (FR-164).
- Encryption at rest: all stored files, outputs and records, using per-tenant data keys wrapped by a key service; platform-held keys first, customer keys later (Q-021, FR-157).
- Secrets and tenant-supplied provider keys: kept in the secret service, shown masked, never written to logs (FR-157).
- Personal data: sensitive-data detection, masking before AI calls (policy per tenant) and redaction are provided by M017; consent and data-protection controls follow the tenant's settings (FR-129 to FR-134). Formal DPDP Act and GDPR conformance work is deferred (Q-007); the design keeps the hooks that the architecture needs: data location per tenant, per-tenant keys, erase and export, audit of every read and write.
- Audit: every upload, edit, approval, publish, feedback, download, sign-in, setting change and refused cross-tenant attempt is written as an immutable record (FR-186); read access to the trail is limited to A3, A4 (own tenant) and A7.
- Retention: documents and records per tenant policy; audit records seven years by assumption (CQ-15).

**Session and password policy** The platform holds no user passwords. Session timeout: [S] 30 minutes of inactivity for the console, 8 hours absolute. Application keys must be rotated at least yearly by tenant policy [S].

**Secure-coding controls**

| Risk area | Control built in | Where it lives in the code |
|---|---|---|
| Broken access control | Tenant filter in the base repository; permission check on every route; deny by default | platform-api `guard/`, `repository/` |
| Injection | Schema validation of every input; parameterised queries; no string-built filters; no raw SQL except reviewed, parameterised statements | `dto/`, repository layer |
| Cryptographic failures | TLS everywhere; envelope encryption; argon2 for key hashes; no custom crypto | `libs/security` |
| Insecure design | Threat model per module before build; abuse cases for upload and AI | design reviews |
| Security misconfiguration | Helm values validated at start; config typed and checked; no default credentials; every application and command-line tool checks its required settings at start and refuses to start without them; lock-out times, token lives and cookie flags come only from central configuration (baseline SC-A05-07) | `config/`, charts |
| Vulnerable components | Dependency scan and image scan in the pipeline; pinned versions | CI/CD |
| Authentication failures | Key hashing, expiry, rotation, lock-out, token reuse detection | platform-api auth module |
| Data integrity | Signed webhooks; file hash check; immutable audit; signed update packages | event-worker, audit module |
| Logging failures | Structured logs with tenant and request identifiers; no secrets or document text in logs | all services |
| Server-side request forgery | Allow-list for ingest-by-reference and webhook targets; private ranges refused | ingestion module, event-worker |
| Malicious files | Type and signature check, size and page limits, malware scan, quarantine; active content stripped on request | doc-worker validation steps |
| Prompt injection | Document text is passed as data, never as instructions; guardrails filter input and output (FR-175) | ai-gateway `guard/` |
| Cross-tenant cache or index leak | Tenant in every cache key and index alias; AI cache never crosses tenants (FR-173) | ai-gateway, search-service |

**Security items outside the scope**
- Not required - A formal security certification or audit of the platform is not part of this stage; a vulnerability assessment and penetration test before go-live is suggested and is a client query (G.5, Q-SEC-01).
- Deferred - DPDP Act and GDPR conformance work (Q-007) to a later stage, unless the design review finds a change that would alter the architecture.
- Deferred - Customer-held encryption keys (Q-021) until a tenant asks for them (R2 and later).

## 12. AI Layer Architecture

**Applicable** Yes - modules M008, M009, M010, M011, M017 and M022 use AI; M006 uses text-recognition models.

**Components**
- [S] ai-gateway (Python, FastAPI): the only path from any feature to any model; common interface, provider adapters, routing by task, tenant and cost tier, automatic fall-back to a backup model, timeouts (FR-167, FR-169).
- Providers: one cloud provider and one private (self-hosted) model first; the tenant chooses which one is used (CQ-10); the cloud provider is not yet named (OI-007). Self-hosted open-weight models run on GPU nodes and are registered like any other provider (FR-168).
- [S] Orchestration: pipeline steps in ai-worker call named tasks with a prompt, an extract and a result schema; no agent loop is needed in the first stream.
- RAG and search: search-service keeps text and vectors in OpenSearch with keyword, vector and hybrid ranking; answers are built from retrieved passages and carry citations to the page and section (FR-078, FR-080, FR-081, FR-083). Embeddings are computed inside the deployment unless the tenant agrees otherwise (Q-044).
- Prompt management: a library per task and document type; every change is a new version; the platform administrator approves a new version before it serves live documents (CQ-11); a tenant can override a platform prompt for its own use (FR-170).
- Structured output: every answer must follow a schema; a wrong shape is sent back for repair, up to a set number of attempts (FR-171).
- Human in the loop: results below the confidence bar go to a reviewer; until accuracy targets are agreed on KCHSL samples, every structured result is reviewed (Q-010). Reviewer screens are in stream 3; the APIs are in stream 1.
- Evaluation: golden sets of documents with correct answers are run against a prompt version or a model and report accuracy (FR-174).
- Cost and latency controls: tokens and cost recorded for every call and totalled by call, document, tenant and feature (FR-172); cache for repeated instruction, model and input (FR-173); a cost ceiling per document set per tenant and profile (Q-038).

**Safety controls**
- Sensitive-data masking before a request leaves the tenant's environment, by tenant policy (FR-133).
- Guardrails: tenant rules filter content sent to and returned from the model; instructions hidden in document text cannot change the model's behaviour (FR-175).
- Output validation against the result schema; answers that cannot be grounded say so instead of guessing (Q-043).
- Audit: provider, model, prompt version, tokens and cost recorded per call; no document text in logs.
- Fall-backs: backup model on failure or time-out; outside calls can be switched off per tenant, and are absent in air-gapped mode (FR-193).
- Tenant isolation: AI cache and retrieval never cross tenants; search and AI draw only on the requesting tenant's content (FR-153).

## 13. Integration Architecture

[S] Integrations are few and all pass through adapters, so the core never depends on a provider. The platform's own API is the main interface; the consuming application's portal team builds its own screens.

14 integration points · 3 inbound · 11 outbound · 8 awaiting client input

### 13.1 Integration principles

- Every outside system sits behind an adapter with its own configuration and tests; the core uses the adapter's interface only.
- Writes are idempotent: an idempotency key or a natural key makes a repeat harmless.
- Protect the other system: bounded retries with growing waits, limits per tenant, and a circuit breaker for providers.
- Fail visibly: a failed step shows a reason a person can understand; nothing is dropped silently.
- The platform is the source of truth for documents, results and audit; the consuming application is the source of truth for its own users and roles.
- No direct database links with any outside system.

### 13.2 Integration point catalogue

| ID | System | Direction | Purpose | Data | Trigger / frequency | Protocol | Requirement refs | Status / open query |
|---|---|---|---|---|---|---|---|---|
| INT-01 | KCHSL portal and later host applications | Inbound | Submit documents, read status and results | PDFs, metadata, results | On demand | REST, JSON, access key | W33, FR-001, FR-144 | Confirmed; first host KCHSL; others OI-006 |
| INT-02 | Cloud AI provider | Outbound | Structuring and insight tasks | Masked text extracts, schemas | Per AI step | HTTPS, JSON | W34, FR-167 | Awaiting client input (OI-007, CQ-10) |
| INT-03 | Private or local models | Outbound | Same tasks inside the deployment | Text extracts | Per AI step | HTTP in-cluster | FR-168 | Suggested |
| INT-04 | Storage backends | Outbound | Store files and renditions | Files | Per write and read | S3 API, NFS, local disk | W35, FR-024 | Suggested; storage per deployment (CQ-19) |
| INT-05 | Document sources and connectors | Inbound | Pull documents from a URL, bucket, folder, e-mail, SharePoint, Drive, SFTP | PDFs | Schedule or on demand | HTTPS, SFTP, IMAP, provider APIs | W35, FR-004, FR-005 | Awaiting client input (OI-005, Q-014); R2 |
| INT-06 | Identity provider | Inbound | Single sign-on for console users | Identity tokens, roles | At sign-in | OIDC, SAML | FR-160, WF-01 | Awaiting client input (CQ-01) |
| INT-07 | Mail relay | Outbound | E-mail notices and digests | Notice text, addresses | Per event | SMTP or Amazon SES | FR-119, FR-123 | Awaiting client input (CQ-23: e-mail first) |
| INT-08 | Webhook receivers | Outbound | Tell the host of events | Signed event bodies | Per event | HTTPS, JSON, HMAC signature | FR-118, WF-26 | Suggested; 5 retries (CQ-23) |
| INT-09 | Monitoring tools | Outbound | Logs, metrics, traces to the tenant's tool | Telemetry | Continuous | OTLP, Prometheus | FR-190, WF-19 | Awaiting client input (Q-077) |
| INT-10 | Billing system | Outbound | Monthly usage export | Spreadsheet file and data feed | Monthly | File download, HTTPS | FR-184, WF-16 | Awaiting client input (CQ-14) |
| INT-11 | E-signing and certificate services | Outbound | Sign and verify signatures | Documents, certificates | On demand | HTTPS | FR-131, FR-132 | Awaiting client input (Q-060); R3 and later |
| INT-12 | Cloud text-recognition engine | Outbound | OCR for tenants that allow it | Page images | Per scanned page | HTTPS | FR-049, CQ-19 | Awaiting client input (CQ-19) |
| INT-13 | Malware scanner | Outbound | Scan every file | Files | Per upload | ClamAV daemon in-cluster | FR-014 | Suggested; replaceable (Q-020) |
| INT-14 | SMS and chat channels | Outbound | Further notice channels | Notice text | Per event | Provider APIs | FR-119, Q-055 | Deferred - after e-mail and in-app; cost to the tenant |

### 13.3 Interface designs

#### INT-01 Consuming application (W33, IBW1)
- Purpose: let the KCHSL portal and any later host send documents and receive results.
- Flow: 1 the host holds an application key for its tenant · 2 it sends the PDF with a title and optional profile · 3 the platform answers with a document number · 4 the host reads the status or receives a signed webhook · 5 it reads the content, structure and insights through the API or an SDK.
- Data: documents and metadata in, status and results out.
- Limits of scope: the host builds its own screens in stream 1; ready-made components follow in stream 3 (Q-009).
- Client input needed: first host applications beyond KCHSL (OI-006).

#### INT-02 and INT-03 AI providers and local models (W34, IBW2)
- Purpose: send text to a model and get a structured answer, with fall-back.
- Flow: 1 ai-worker calls ai-gateway · 2 the gateway masks and filters, checks the cache · 3 it routes to the tenant's provider · 4 on error it switches to the backup · 5 the answer is checked against the schema · 6 cost is recorded.
- Limits of scope: the first provider is not yet named; the gateway is built so that the choice can change.
- Client input needed: provider and model, local-only rule (OI-007, CQ-10).

<!-- diagram: H09 | AI provider call with fall-back -->
```mermaid
flowchart LR
  A[ai-worker] -->|1 task| B[ai-gateway]
  B -->|2 mask and filter| B
  B -->|3 cache check| C[(Redis)]
  B -->|4 route| D[Cloud provider]
  B -.->|5 fall back| E[Local model]
  B -->|6 record cost| F[(PostgreSQL)]
  class D,E ext
```

#### INT-05 Document sources (W35, IBW1)
- Purpose: collect documents from places other than a direct upload.
- Flow: 1 a tenant registers a source and gives access · 2 a scheduled job lists new files · 3 each new file enters the same intake as an upload, with the source recorded · 4 duplicates are detected by file hash.
- Limits of scope: upload and web address first; one cloud storage type and e-mail next; each source is a separate adapter (Q-014).
- Client input needed: which sources first and how access is granted (OI-005).

#### INT-06 Identity provider
- Purpose: sign in console users without passwords of the platform's own.
- Flow: 1 the user enters a work e-mail · 2 the platform finds the tenant and its sign-in service · 3 the browser goes to that service · 4 the identity token comes back and is checked · 5 the user is created on first sign-in with no rights · 6 roles are mapped.
- Client input needed: the sign-in service and its standard (CQ-01).

#### INT-08 Webhooks (W16)
- Purpose: tell the host's systems when something happens.
- Flow: 1 the tenant administrator registers an address and a signing secret · 2 an event is published after commit · 3 event-worker signs and sends the call · 4 a non-accepted call is retried five times with growing waits · 5 every attempt is recorded and a failed delivery can be re-sent.

#### INT-10 Billing export (W30, IBW5)
- Purpose: give the customer's billing the month's usage.
- Flow: 1 month closes · 2 usage is totalled per tenant · 3 a statement is issued and never changes; corrections are separate adjustments · 4 the file or data feed is produced.
- Client input needed: format and fields (CQ-14).

### 13.4 Error handling and recovery

Governing rule: degrade the experience, never the record.

| Failure | What the system does | What the user sees | Recovery |
|---|---|---|---|
| AI provider fails or times out | Switches to the backup model; retries within limits | Normal result, or Needs Review if confidence is low | Gateway records the fall-back; platform administrator sees provider health |
| All AI models fail | Step retried 3 times, then job Failed | Failed with a plain reason | Re-run when providers recover (WF-14) |
| Webhook receiver rejects the call | 5 retries with growing waits | Delivery shown as failed in WF-26 | Re-send manually |
| Identity provider unavailable | No new sign-ins; existing sessions continue until expiry | Sign-in error with a support contact | Retry; fall-back sign-in only if the customer agrees |
| Storage backend unreachable | Upload refused with a clear error; running jobs retry | Upload error | Storage check at start-up reports the problem (FR-024) |
| Corrupt or unsafe file | Quarantined or repaired, original kept | Document status Failed or Needs Review with reason | A platform or tenant administrator releases a quarantined file (Q-020) |
| Quota hard limit reached | Refuses new work, finishes accepted work | Which limit and how to raise it | Plan change by the platform administrator (FR-182) |
| Mail relay down | Retries; in-app notice still shown | Notice delayed | Re-send when the relay returns |

### 13.5 Monitoring and reconciliation

- A sync status view per integration: last success, last failure, count in the last 24 hours (WF-17 and WF-26).
- Job logs per document with step, times, result and error (FR-142, WF-14).
- Reconciliation: a daily job compares documents marked Completed with their index entries and rebuilds any missing entry.
- Alert rules: provider failure rate, webhook failure rate, queue depth above a limit, failed jobs in an hour.
- Who is told: the platform administrator for platform alerts; the tenant administrator for job failures (CQ-09) and webhook failures.

### 13.6 Integration security and responsibilities

- Network before application: IP allow-lists, private links where the host asks for them, TLS on every call.
- Least privilege: one account per integration, with only the rights it needs; provider keys held per tenant in the secret service.
- Secrets: never in code, logs or screens; shown masked.

| Item | Client provides | Solution provider provides |
|---|---|---|
| Consuming application | Application key handling, its own screens, receiver address for webhooks | API, SDKs, signed webhooks, developer portal |
| Identity | Sign-in service, its metadata and test users | Federation, role mapping, audit of sign-ins |
| AI | Choice of provider and, where wanted, its own provider keys and models | Gateway, adapters, local-model option |
| Document sources | Access to the source, a test source | Connector and its scheduling |
| Mail and channels | Relay, sender address, template approval | Templates, delivery, retry |
| Monitoring and billing | Target tool, format | Export in open standard formats |
| Hosting (on-premise) | Servers, network, patching, backup tool | Packages, installation guide, signed updates |

## 14. Multi-Tenancy & Data Isolation

**Applicable** Yes - the platform is multi-tenant; KCHSL is the first tenant (FR-152 to FR-158).

**Model** Three isolation tiers chosen when the tenant is created (FR-156): shared (pooled), dedicated database (bridge) and fully dedicated deployment (silo). A tenant may sit below the tenant level in a hierarchy of organisation, department and project (workspaces, FR-155). Which customer needs which tier and at what price difference is an open query (Q-067). [S] KCHSL starts on the shared tier.

**Isolation layers**
- Identity: the tenant is read from the caller's proof of identity (application key or identity token); never from a URL parameter. Every request is tied to one tenant (FR-153).
- Application: a base repository adds the tenant key (and workspace scope) to every query; a call that tries to reach another tenant's record is refused and recorded.
- Database: shared tier - one tenant key on every document, with a compound index starting with it; dedicated tier - a separate database per tenant; dedicated deployment - own database cluster, own services.
- Object storage: one prefix per tenant and a per-tenant data key; the dedicated tiers use a separate bucket.
- Search: one index alias per tenant with a filter; the dedicated tiers use a separate index or cluster.
- Cache and queues: tenant in every cache key; the AI cache never crosses tenants (FR-173); a queue lane per plan and an optional worker pool per tenant.
- Keys and region: a data key per tenant, wrapped by the key service; a tenant's data and processing can be pinned to a region or to on-premise, and the platform refuses services outside it (FR-158). Region is decided by each tenant.
- Deletion: deleting a tenant removes its documents, outputs, indexes and logs after an agreed waiting period and is recorded (FR-152; period in Q-066).

## 15. Non-Functional Requirements

**Targets**
- Availability: [S] 99.9 percent per month for the hosted solution, excluding announced maintenance; on-premise targets depend on the customer's installation (FR-195).
- Performance: [S] API reads p95 under 300 ms and writes p95 under 800 ms, excluding the processing that happens in the background; the console loads in under 2.5 seconds on a normal connection; a job reference is returned within one second of an upload.
- Processing: [S] a typical native PDF of 50 pages is extracted within 2 minutes after it leaves the queue; a scanned page is read within 10 seconds on a standard worker; very large documents are split into parts and run in parallel (FR-062, FR-194).
- Scalability: [S] the first sizing profile serves a few thousand documents a month with documents of 1,000 pages or more (Q-004); capacity is added per workload without restart (FR-194); sized for ten times the launch load.
- Security: TLS 1.2 or later in transit; encryption at rest; OWASP Top 10 controls (§11); secrets in a secret service; MFA for platform administrators through the sign-in service.
- Privacy: data location per tenant; masking before AI calls by policy; DPDP Act and GDPR deferred (Q-007).
- Audit and retention: immutable audit; [S] seven years by assumption for audit records and documents (CQ-15, CQ-24), both set per tenant; restore window 30 days by assumption (CQ-24).
- RPO and RTO: [S] RPO of 1 hour and RTO of 4 hours for the hosted solution (Q-079 asks the customer to agree numbers).
- Accessibility: WCAG 2.1 AA as the target for the viewer and components (Q-050); [S] the same for the console.
- Observability: structured logs, metrics and traces with tenant and request identifiers; alerting on health, queues and failure rates (FR-190).
- Maintainability and tests: [S] 80 percent unit-test coverage, end-to-end tests for critical journeys, CI gate on lint, tests and dependency scan; zero-downtime upgrades through backward-compatible migrations (FR-196).
- Languages: English only in the first release (Q-006); text and messages are held in resource files so that further languages can be added.

### 15.1 Design approach per target

| Quality attribute | Target (source) | How the design meets it | How it is checked |
|---|---|---|---|
| Availability | 99.9 percent hosted (suggested) | At least 2 replicas of every request-path service, 3-node data clusters, health probes, rolling updates | Uptime monitor; chaos test of a pod loss |
| Performance | p95 300 and 800 ms (suggested) | Short synchronous path, heavy work in jobs, indexes starting with the tenant key, Redis cache | Load test on the API; trace review |
| Scalability | Few thousand documents a month, 1,000+ pages (Q-004) | Stateless services, queue-based workers, document split into parts | Load test with sample documents |
| Security | OWASP Top 10, TLS 1.2+ | Controls in §11, scans in the pipeline | Dependency and image scan; vulnerability test before go-live (suggested) |
| Isolation | FR-153 | Tenant filter, per-tenant keys, per-tenant indexes | Automated cross-tenant tests in every build |
| Recovery | RPO 1 h, RTO 4 h (suggested) | Continuous database backup, versioned storage, rebuildable index | Quarterly restore test |
| Auditability | FR-186 | Append-only audit table; no update or delete route | Tests that prove immutability |
| Portability | FR-191 to FR-193 | Helm release, open components, adapters, no public-cloud dependency in the core | Install test on a clean on-premise cluster and an air-gapped test |
| Accessibility | WCAG 2.1 AA (Q-050) | Accessible component library, keyboard and screen-reader checks | Automated accessibility checks and manual review |

### 15.2 Architectural risks

| # | Risk | Exposure | Mitigation | Owner |
|---|---|---|---|---|
| R1 | AI accuracy on KCHSL documents is below what reviewers will accept | High | Trial on sample documents; golden sets; every result reviewed until targets agreed (Q-010) | Deepmindz presales |
| R2 | Scanned documents of poor quality give low text-recognition accuracy | High | Image pre-processing; confidence flags; reviewer route (FR-045, FR-050) | Deepmindz |
| R3 | First AI provider and models not yet agreed | Medium | Gateway keeps providers replaceable; build against two adapters | Deepmindz and customer |
| R4 | Licences of PDF and OCR libraries restrict commercial or on-premise distribution | Medium | Licence review before libraries are chosen; adapters allow replacement | Deepmindz |
| R5 | Four hosting forms (hosted, dedicated, on-premise, air-gapped) multiply testing | Medium | One Helm release, install tests per form, sizing profiles | Deepmindz |
| R6 | Shared tier leaks data between tenants through a missed filter | High | Base repository, automated cross-tenant tests, per-tenant keys | Deepmindz |
| R7 | Cost of AI calls exceeds what plans recover | Medium | Cost tracking per call, ceilings per tenant and profile, cache (Q-038) | Deepmindz |
| R8 | Open customer queries (CQ-01 to CQ-25) change the console screens | Medium | Answers collected before the console build; screens drawn from answers | Deepmindz presales |
| R9 | Client-side screens (stream 3) change the API after the SDK is released | Medium | API versioning policy; contract tests; screens reviewed against the API early | Deepmindz |
| R10 | Local models need GPU hardware the customer does not have | Medium | Sizing profiles list hardware; CPU-only small model option for trials | Customer |

## 16. Requirements -> HLD Coverage Checklist

One row per module of the FRD; the feature range is the FRD's FR-nnn numbers. The same 26 modules, 197 features and 7 actors are covered.

| Ref | Requirement | Covered in HLD | Service(s) |
|---|---|---|---|
| M001 · FR-001 to FR-009 (9 features) | Document Ingestion & Intake - Single entry point through which any consuming application submits PDF (and later, other) documents to the platform, individually or in bulk, synchronously or asynchronously | §5.5, §5.6, §13 (INT-01, INT-05), §18 | platform-api, pipeline-orchestrator |
| M002 · FR-010 to FR-016 (7 features) | Validation, Preflight & Security Scanning - Checks every incoming document before processing so that invalid, unsafe or unsupported files are rejected or quarantined early with a clear reason | §5.3, §11, §18 | doc-worker |
| M003 · FR-017 to FR-024 (8 features) | Document Repository, Versioning & Lifecycle - Secure, tenant-isolated storage of original files, derived artefacts and their versions, with lifecycle rules for retention and deletion | §7.10, §14, §18, §19 | platform-api |
| M004 · FR-025 to FR-033 (9 features) | PDF Core Operations (Manipulation Toolkit) - General-purpose PDF manipulation features that any consuming product can call, independent of AI | §5.3, §9.1 | doc-worker |
| M005 · FR-034 to FR-042 (9 features) | Content & Layout Extraction (Native PDFs) - Extracts text and its layout from digitally created PDFs, preserving reading order, page references and visual cues needed by downstream AI | §5.6, §9.1 | doc-worker |
| M006 · FR-043 to FR-050 (8 features) | OCR & Scanned Document Processing - Makes scanned and image-based PDFs usable by converting page images to text with positions and confidence scores | §9, §12, §13 (INT-12) | doc-worker |
| M007 · FR-051 to FR-057 (7 features) | Tables, Images, Forms & Rich Element Extraction - Extracts structured elements beyond running text so that data inside PDFs can be reused | §5.3, §9.1 | doc-worker |
| M008 · FR-058 to FR-068 (11 features) | AI Document Structuring - Uses layout signals and AI to build a faithful hierarchy of the document (sections, subsections, nested levels) and attach content to each node, producing a standard structured output | §12, §18, §19 | ai-worker, ai-gateway |
| M009 · FR-069 to FR-078 (10 features) | AI Document Understanding & Insights - Higher-level AI capabilities that interpret document content and make it useful to business users | §12, §19 | ai-worker, ai-gateway, search-service |
| M010 · FR-079 to FR-084 (6 features) | Semantic Search & Knowledge Base - Makes the content of all processed documents searchable by keyword and by meaning, and serves as the retrieval layer for AI features | §12, §19 | search-service |
| M011 · FR-085 to FR-089 (5 features) | Document Comparison & Change Detection - Shows what changed between two documents or two versions of the same document | §12 | ai-worker |
| M012 · FR-090 to FR-097 (8 features) | Human-in-the-Loop Review & Editing - Lets authorised reviewers verify, correct and approve machine-generated output before it is published or consumed | §5.5, §18 | platform-api (client screens in stream 3) |
| M013 · FR-098 to FR-105 (8 features) | Publishing & Document Viewer - Controls who can see processed documents and provides embeddable viewing components that consuming applications can drop into their own UI | §5.5, §18, §11 | platform-api (client screens in stream 3) |
| M014 · FR-106 to FR-116 (11 features) | Annotation, Feedback & Collaboration - Generic engine for collecting comments, feedback and discussions anchored to a document, version, section, subsection or text selection | §5.5, §18, §20 | platform-api (client screens in stream 3) |
| M015 · FR-117 to FR-123 (7 features) | Notifications & Events - Tells people and systems when something happens on the platform, through the channels the consuming application chooses | §13 (INT-07, INT-08), §18 | event-worker |
| M016 · FR-124 to FR-128 (5 features) | Generation, Conversion & Export - Converts processed content into other formats and creates new PDFs from data and templates | §9.1, §5.3 | doc-worker |
| M017 · FR-129 to FR-134 (6 features) | Redaction, Signatures & Compliance - Protects sensitive information and supports legally valid, compliant handling of documents | §11, §12 | doc-worker, ai-worker |
| M018 · FR-135 to FR-142 (8 features) | Workflow & Pipeline Orchestration - Lets tenants assemble processing steps into reusable pipelines and runs them reliably as background jobs | §5.3, §18 | pipeline-orchestrator |
| M019 · FR-143 to FR-151 (9 features) | SDKs, APIs & Developer Experience - How other projects consume the platform. The SDK is the first product form; every capability is also exposed through stable APIs | §5.5, §9, §17 | platform-api, sdk-python, sdk-js |
| M020 · FR-152 to FR-158 (7 features) | Multi-Tenancy & Tenant Management - Allows many organisations or projects to share one platform installation with complete separation of data, configuration and usage | §14, §19 | platform-api |
| M021 · FR-159 to FR-166 (8 features) | Identity, Access & Security - Authenticates callers and users, enforces who can do what, and secures data throughout | §11 | platform-api |
| M022 · FR-167 to FR-175 (9 features) | AI Model Gateway & Prompt Management - One controlled layer between platform features and AI models, so models can be switched, governed and costed without changing features | §12, §13 (INT-02, INT-03) | ai-gateway |
| M023 · FR-176 to FR-180 (5 features) | Administration Console - Web console for platform operators and tenant administrators to manage the platform without code | §4, §17.3, §20 | console-web |
| M024 · FR-181 to FR-185 (5 features) | Usage Metering, Quotas & Billing - Measures consumption per tenant to enforce plans and support internal charge-back or commercial billing | §13 (INT-10), §19.7, §20 | platform-api, event-worker |
| M025 · FR-186 to FR-190 (5 features) | Audit, Observability & Analytics - Provides an auditable record of every action and visibility into how the platform and its documents are performing | §19.5, §20 | platform-api |
| M026 · FR-191 to FR-197 (7 features) | Deployment, Scalability & Operations - Feature-level expectations for how the platform must be deployable and operable. Detailed design is deferred to the solutioning stage | §7, §15 | Helm and Terraform packages |
| A1 to A7 | The seven kinds of user and their rights | §3, §4, §11 | platform-api, console-web |
| W1 to W35, IBW1 to IBW6 | 41 workflows: module, integration and end-to-end | §5.6, §13, §18 | pipeline-orchestrator, platform-api |
| WF-01 to WF-28 | 28 wireframes of the administration console (27 drawn, WF-28 proposed) | §5.5, §17.3, §20 | console-web |
| CQ-01 to CQ-25, Q-001 to Q-079 | Customer queries: 79 answered, 25 open | §8 to §15; open ones in G.3 | - |
| OI-001 to OI-007 | Open issues | G.1, G.3 | - |

No module of the FRD is left uncovered. Open items are in Gaps & Assumptions.


## 17. Project Structure

**monorepo root - pdf-intelligence**
- Console (`frontend/`): console-web, React on Next.js
- Node core (`backend/apps/`): platform-api · event-worker; libraries in `backend/libs/`: common · db · security · messaging · settings and one per module
- Python services (`ai/apps/`): pipeline-orchestrator · doc-worker · ai-worker · ai-gateway · search-service; shared code `ai/libs/py-common`
- Packages (`packages/`): sdk-python · sdk-js · ui-components · api-contract
- Database: migrations and seeds in `database/`
- Deployment: Helm charts and Terraform in `deploy/`
- Root files: `package.json` (workspaces) · `pyproject.toml` · `Jenkinsfile` · `.github/workflows/` (alternative) · `docker-compose.yml` (developer use) · `.env.example`
- AI agent: the Python AI services `ai-gateway` and `ai-worker` (17.4)
- Structure rules and the checker profile: the Project Structure document v1 (`docs/ProjectStructure`)

[S] The structure turns the architecture into prescriptive folder layouts so that every module looks the same. It is new: no repository exists yet.

<!-- diagram: B08 | Project structure -->
```bands
title: Monorepo pdf-intelligence
band: apps | green | cols=4 | note=eight deployable units
tile: platform-api | Node.js · modules per capability
tile: console-web | React · Next.js · feature-first
tile: event-worker | Node.js · webhooks · mail · usage
tile: pipeline-orchestrator | Python · Celery
tile: doc-worker | Python · PDF · OCR
tile: ai-worker | Python · AI steps
tile: ai-gateway | Python · FastAPI
tile: search-service | Python · FastAPI
band: packages | blue | cols=4 | note=what other projects consume
tile: sdk-python | stream 2 | badge=1
tile: sdk-js | stream 2 | badge=1
tile: ui-components | stream 3 | badge=3
tile: api-contract | OpenAPI 3.1 · source of the SDKs
band: libs and operations | grey | cols=4
tile: libs | common · db · security · messaging · py-common
tile: database | migrations · seeds
tile: deploy | Helm · Terraform
tile: scripts and docker | helpers · images
legend: 1=suggested; 3=later stream (stream 3)
```

| Principle | How it shows up in the structure |
|---|---|
| Consistency over cleverness | Every module in `platform-api` has the same folders; every Python service has the same folders |
| Convention over configuration | Names follow 17.5; files carry a role suffix such as `.service.ts` |
| Velocity now, scale later | One core app with modules; a module can be moved to its own app when a forcing function in 6.3 applies |
| `*` must-have marker | Marks the folders that exist in every module from the first commit |

### 17.1 Backend project structure (Node.js and Python)

[S] One monorepo. The console and the Node core are checked by the structure checker (profile `nextjs-nestjs`); the Python services sit in their own tree and are not covered by it (Project Structure document, section 7).

```text
pdf-intelligence/
├── frontend/                        # React console on Next.js (17.3)
├── backend/                         # Node.js core
│   ├── apps/
│   │   ├── platform-api/            # REST API, controllers by module
│   │   └── event-worker/            # webhooks, mail, digests, usage counting
│   └── libs/
│       ├── common/                  # errors, logging, pagination, response envelope
│       ├── db/                      # Prisma client, tenant-aware repository
│       ├── security/                # guards, crypto helpers, key hashing
│       ├── messaging/               # event publisher, outbox, consumers
│       ├── mail/                    # e-mail templates and sending (SMTP or Amazon SES behind one port)
│       ├── settings/                # typed settings
│       └── <module>/                # one library per module (17.2)
├── ai/                              # Python services; its own checked tree (17.4)
│   ├── apps/
│   │   ├── pipeline_orchestrator/   # Celery chains, retry, timers
│   │   ├── doc_worker/              # validate, scan, extract, OCR, convert
│   │   ├── ai_worker/               # structure, insights, compare
│   │   ├── ai_gateway/              # routing, cache, cost, guardrails
│   │   └── search_service/          # index, hybrid search
│   └── libs/                        # Python libraries in 4 layers; no database library
├── packages/
│   ├── api-contract/                # openapi.yaml and generated types
│   ├── sdk-python/
│   ├── sdk-js/
│   └── ui-components/
├── database/                        # Prisma migrations and seeds
├── deploy/
│   ├── helm/                        # one chart per service and a parent chart
│   └── terraform/                   # AWS modules for Option A
├── scripts/                         # developer and CI helper scripts
├── docker/                          # Dockerfiles, compose for developers
├── tests/                           # end-to-end and contract tests
├── Jenkinsfile
└── .github/workflows/               # GitHub Actions alternative
```

### 17.2 Per-module structure - backend libraries and platform-api

Each module is a library in `backend/libs/<module>/` (one library per module, placed in a layer: base `common`; technical `db`, `security`, `messaging`, `mail`, `settings`; domain: `documents` (M001, M003) · `tenancy` (M020) · `identity` (M021) · `plans-usage` (M024) · `audit-analytics` (M025) · `review` (M012) · `publishing` (M013) · `feedback` (M014) · `developer` (M019) · `admin-console-api` (M023 support) · `pipelines-api` (M018 definitions and job views)). A library imports only its own layer or a lower one, and only through another library's `index.ts`.

```text
backend/libs/documents/src/
├── index.ts         # public door: the only file other libraries and apps import
├── module.ts
├── services/        # use cases: upload, version, restore
├── repositories/    # one folder per entity: contract.ts, database.ts, index.ts
├── errors/          # one <reason>.exception.ts per file
└── (policies, events, workflow, mappers as the module needs them)

backend/apps/platform-api/src/
├── main.ts   module.ts
├── controllers/documents/    # thin: route, guard, DTO, one service call
├── dtos/<area>/   transformers/   guards/   interceptors/
└── config/                   # typed settings; no process.env elsewhere
```

| Place | Purpose |
|---|---|
| `libs/<module>/src/index.ts` | The only door other code may import |
| `libs/<module>/src/services/` | Use-case orchestration and business rules |
| `libs/<module>/src/repositories/<entity>/` | Data access behind a contract; adds the tenant key |
| `libs/<module>/src/errors/` | Typed domain errors |
| `apps/platform-api/src/controllers/<module>/` | Routes, validation, status codes; no business rules |
| `apps/platform-api/src/dtos/<area>/` | Validated request and response shapes |

Python services (`doc-worker`, `ai-worker`, `pipeline-orchestrator`, `search-service`) use the same idea with `api/`, `service/`, `tasks/`, `adapters/`, `schemas/`, `repository/`, `exceptions/` and `tests/`.

### 17.3 Frontend project structure (React console)

```text
frontend/
├── src/
│   ├── app/                         # routes only: thin page files (Next.js app router)
│   ├── features/
│   │   ├── tenants/                 # WF-04, WF-05, WF-06
│   │   ├── access/                  # WF-01, WF-07, WF-08, WF-09
│   │   ├── ai-models/               # WF-10, WF-11, WF-12
│   │   ├── pipelines/               # WF-13, WF-14
│   │   ├── usage/                   # WF-15, WF-16
│   │   ├── monitoring/              # WF-02, WF-03, WF-17, WF-19
│   │   ├── audit/                   # WF-18
│   │   ├── developer/               # WF-20, WF-21
│   │   ├── engines/                 # WF-22
│   │   ├── documents/               # WF-24, WF-27, WF-28
│   │   ├── feedback/                # WF-25
│   │   └── settings/                # WF-23, WF-26
│   ├── components/
│   │   ├── ui/                      # app-wide primitives
│   │   ├── shared/                  # used by two or more features
│   │   └── layout/
│   ├── lib/                         # generated API client, auth, utils
│   └── styles/
├── public/
└── tests/                           # unit and Playwright end to end
```

| Scope | Location | Rule |
|---|---|---|
| App-wide primitive | components/ui/ | no business logic |
| Cross-feature shared | components/shared/ | used by 2 or more features |
| Feature-specific | features/<module>/components/ | private to the feature |

**Promotion rule** A component starts inside its feature; when a second feature needs it, it moves to `components/shared/`; when it has no business logic it moves to `components/ui/`.

### 17.4 AI agent project structure

[S] The AI services are `ai_gateway` and `ai_worker`; there is no free-running agent. Python 3.12, FastAPI, Celery. `ai/` is its own checked tree (profile `nextjs-fastapi`, no front end); names are snake_case, and the apps and libraries are laid out as in Project Structure v1.1 (section 7). **Python code does not touch the database**: it reads and writes records through `platform_client`, which calls platform-api (decision of 11 Dec 2026).

```text
ai/
├── apps/                  # what runs: ai_gateway, doc_worker, ai_worker, pipeline_orchestrator, search_service
│   └── <app>/             # main.py, routers/ or tasks/, schemas/, dependencies/, config/
├── libs/                  # business knowledge shared by the apps, in layers, each with a public __init__.py
│   ├── common/            # layer 0: errors, logging, outside-call client
│   ├── platform_client/ queues/ cache/ storage/ search_index/ observability/   # layer 1: technical
│   ├── document_runtime/ llm_runtime/   # layer 1: the only places that import PDF/OCR tools and model clients, behind ports
│   ├── validation/ pdf_operations/ extraction/ ocr/ elements/ structuring/ insights/ search/ comparison/ generation/ redaction/ model_gateway/   # layer 2: one per module
│   └── pipeline/          # layer 3: runs a pipeline as steps with retry
├── models/                # local model files (not committed)
└── tests/                 # api, e2e, security, accuracy (golden sets)
```

| Part | Purpose |
|---|---|
| `apps/ai_gateway` | Entry points used by ai_worker and search_service: complete, embed, admin |
| `libs/model_gateway` | Routing (task, tenant, cost tier), versioned prompts, result schemas, guard (masking, injection defence, output validation), cache and cost; one file per provider adapter behind a port in `llm_runtime` |
| `libs/platform_client` | The only way to read or write records |
| `libs/storage` | Upload checks and streaming to object storage; the database holds a reference |

Runtime flow: `Pipeline step -> ai-worker -> ai-gateway -> provider adapter -> model`, with the result checked against the schema and written through `platform-api` data access.

### 17.5 Naming conventions across all stacks

| Concern | Convention | Examples |
|---|---|---|
| Folders (Node and front end) | kebab-case | `plans-usage`, `audit-analytics` |
| TypeScript files | kebab-case with role suffix | `document.service.ts`, `tenant.controller.ts` |
| Classes, components, types | PascalCase | `DocumentService`, `TenantHome` |
| Functions, variables | camelCase | `issueStatement` |
| Constants, environment variables | UPPER_SNAKE_CASE | `DATABASE_URL` |
| Tables and columns | snake_case, plural tables | `document_versions`, `created_at` |
| API routes | kebab-case, versioned, plural nouns | `/api/v1/documents` |
| Events | `<module>.<entity>.<past-tense-verb>` | `document.version.published` |
| Python | snake_case folders, files and functions; PascalCase classes | `doc_worker`, `structure_step.py` |
| Branches, commits | `type/short-name`, Conventional Commits | `feat/bulk-upload` |

No existing repository was supplied, so no separate list of folders to add is needed: the whole structure above is new.

## 18. Workflow & Process Engine Design

### 18.1 Engine overview

[S] The platform has three engines of different kinds, all inside the existing services: the pipeline engine (jobs and steps, owned by pipeline-orchestrator, M018), the document life-cycle and approval engine (owned by platform-api, M003, M012, M013) and small status workflows for feedback, prompts, tenants and webhook deliveries. A separate business-process product is not needed because no user-drawn processes are required (FR-136 lets a tenant assemble steps from a fixed list, not draw arbitrary flows).

The engine owns: pipeline definitions and versions, job and step instances, retries, time limits, priority lanes, life-cycle transitions and approval levels, and the timers that enforce them. It does not own: the content of the steps (workers), the AI calls (gateway) or notification delivery (event-worker).

<!-- diagram: H10 | Workflow engine parts -->
```mermaid
flowchart LR
  DEF[Pipeline definitions] --> INS[Job instances]
  INS --> STP[Steps]
  STP --> ACT[Actions and workers]
  ACT --> EVT[Events after commit]
  TMR[Timers and scheduler] --> INS
  EVT --> NOT[Notices and webhooks]
  LIF[Document life cycle] --> APP[Approval levels]
  APP --> EVT
```

### 18.2 Life cycles

**Processing status of a document (FR-009)**

| State | Meaning | Entered by | Allowed next states |
|---|---|---|---|
| Uploaded | File stored, record created | Upload | Queued, Failed |
| Queued | Waiting for a worker | Orchestrator | Processing |
| Processing | Steps are running | Orchestrator | Needs Review, Completed, Failed |
| Needs Review | Low confidence or rule says a person must check | Step result | Completed, Processing (re-run) |
| Completed | All steps done | Last step | Processing (re-run) |
| Failed | Final failure with a reason | Retry limit reached | Queued (manual re-run) |

**Life-cycle state of a document (FR-021)**

| State | Meaning | Entered by | Allowed next states |
|---|---|---|---|
| Draft | Result not yet reviewed | Processing complete | In Review, Deleted |
| In Review | A person checks and edits | Submit for review | Approved, Draft (returned with reason) |
| Approved | Last approval level given | Approver | Published, In Review |
| Published | Visible to readers; only one version at a time | Publisher or schedule | Archived, Approved (unpublish) |
| Archived | Kept, no longer shown | Publisher, expiry | Published, Deleted |
| Deleted | In the recycle bin until the restore window ends | User with right | Draft (restore), purged when window ends unless on legal hold |

Allowed transitions and who may make them are configurable per tenant (FR-021).

**Feedback status (FR-110)**: Pending, Reviewed, Resolved by default; the tenant can configure its own list.

**Tenant (FR-152)**

| State | Meaning | Entered by | Allowed next states |
|---|---|---|---|
| Onboarding | Tenant created; waiting for its first administrator to sign in; "Send the invitation again" is offered | Platform administrator (create tenant) | Active, Deleting |
| Active | Normal use; reached when the first tenant administrator has signed in once | First sign-in, resume | Suspended, Deleting |
| Suspended | No new work; data intact; the tenant administrator can still sign in to view, restore and remove | Platform administrator | Active, Deleting |
| Deleting | Waiting period before removal ([S] 30 days, set per tenant, KCHSL to confirm); the platform administrator can cancel | Platform administrator | Previous state (within period), Removed |
| Removed | Data removed; audit record kept | Removal job | none |

**Prompt version (FR-170, CQ-11)** [S]: Draft, Approved (by the platform administrator), Active, Retired; a switch back to an earlier approved version is one step.

**Webhook delivery (FR-118)** [S]: Pending, Delivered, Retrying, Failed, Re-sent.

### 18.3 Routing model

- A pipeline is an ordered list of steps from a catalogue (check, scan, extract, OCR, tables, structure, classify, redact, index, publish and others). Three ready-made pipelines exist at the start: Extract only, Extract and AI structure, Scan to published (CQ-08).
- A tenant administrator copies a ready-made pipeline and edits it (FR-136, W19); conditional routing sends a document down a branch by its profile, for example scanned pages through OCR (FR-141, FR-044).
- A document's profile is chosen at upload; a pipeline change after submission applies only to later documents or to a re-run.
- Approval path: one or more levels set per tenant; the final approver is the last level configured (FR-094). Who approves at each level is a tenant setting.

### 18.4 Actions

| Action | Who may do it | Pre-conditions | Effect on the path and state | Records written | Notifications |
|---|---|---|---|---|---|
| Upload | A1, A4 | Valid key, quota left | Uploaded then Queued | Document, version, audit | Event document.uploaded |
| Re-run a job | A4, A3 | Job Failed; re-run limit not reached (FR-178.4) | Failed to Queued | Job, audit | Event job.rerun |
| Submit for review | Contributor, Reviewer | Draft | Draft to In Review | Review, audit | Reviewer queue |
| Approve | Approver at the level | In Review; level order | Next level or Approved | Approval with level and time | Event document.approved |
| Return with reason | Approver | In Review | Back to Draft | Approval, reason | Contributor told |
| Publish | Publisher | Approved; last approval given | Approved to Published; older published version withdrawn | Publication record | Event document.published |
| Unpublish | Publisher | Published | Back to Approved | Audit | Event |
| Delete | Role with right | Not on legal hold for purge | To recycle bin | Audit | Event |
| Restore | A4 | Within restore window | Deleted to Draft | Audit | Event |
| Place or release legal hold | A4 | Document exists | Blocks any purge | Hold record, audit | Event |
| Suspend or resume tenant | A3 | Tenant exists | Tenant state change | Audit | Tenant administrator told |
| Approve prompt version | A3 | Draft version | Draft to Approved | Prompt version, audit | Event |

### 18.5 Parallel and side flows

- Consult and discussion on a section are feedback threads (M014), not part of the approval path.
- A reviewer can send a document back; the document returns to Draft with the reason and the path restarts from the first level.
- Recall: the person who submitted can recall a document that has not yet received an approval.
- Temporary route inserts are not offered in the first release; levels are fixed per tenant.

### 18.6 Delegation and reassignment

- A tenant administrator can reassign feedback owners and pending approvals (FR-115).
- An action done on behalf of someone is recorded with both the actor and the person represented.
- Administrators may override a stuck approval; the override is audited with a reason.
- Delegation of approval during absence: Deferred - the FRD has no such requirement; the decision is listed as G1-11.

### 18.7 Timers, reminders and escalation

- Working-day calendar per tenant (time zone from the tenant, FR-105).
- Feedback due dates, with escalation to the tenant administrator after five working days by assumption (CQ-22).
- Job step time limits and retry waits are settings per step and tenant (FR-137, FR-138).
- Scheduled publish and expiry, retention purge, digests and escalation run on the scheduler (§5.3 background jobs).

### 18.8 Concurrency, consistency and audit

- One database transaction per action; the outbox record is written in the same transaction and published after commit.
- A transaction holds only database and audit writes. Cache clears, session revokes and mail follow the commit (through the outbox where delivery must not be lost), so a rollback leaves nothing behind (baseline SC-A04-07).
- Optimistic locking on documents and reviews (version field); a conflicting edit is refused with a clear message.
- Idempotent actions: a repeated approve or publish returns the existing result.
- A job step is at-least-once and its effect is idempotent, so a restart continues from the last finished step (FR-137).
- Every action writes an audit event with actor, tenant, item, result and time (FR-186).

### 18.9 Rules that are configuration, not code

| Rule | Who changes it | Where |
|---|---|---|
| Pipelines and profiles | A4 (copies), A3 (ready-made) | WF-13 |
| Retries, time limits, priority per plan | A3, A4 within plan | WF-14, WF-15 |
| Allowed life-cycle transitions and approval levels | A4 | WF-23 |
| Retention period, restore window, hold | A4 | WF-27 |
| Feedback statuses, response time, escalation | A4 | WF-25 |
| Link lifetime, IP allow-list | A4 | WF-09 |
| Webhook retries | A4 | WF-26 |
| Prompts and routing | A3 | WF-10, WF-11 |
| Quotas and plans | A3 | WF-15 |

### 18.10 Open rules

| Rule | What it changes in the design | Query |
|---|---|---|
| Retries before a job is Failed and who is told | Retry policy and notice | CQ-09 |
| Who approves prompt versions | Prompt state machine | CQ-11 |
| Number of approval levels and the review trigger | Approval path | Q-048 |
| Response time for feedback and escalation | Timers | CQ-22 |
| Retention and restore window | Purge and recycle bin | CQ-24 |
| Duplicate rule (refuse, new version, link) | Ingestion step | Q-015 |
| Behaviour when a hard limit is reached | Quota check | Q-074 |

## 19. Data Architecture

### 19.1 Logical data model

[S] PostgreSQL holds records and settings in 46 tables in nine groups; the groups follow the FRD's data codes M1 to M4 (master data) and T1 to T5 (transactions). Files are in object storage and the search index is in OpenSearch; both are referenced from the records.

| Group | Entities | Owner module | Notes |
|---|---|---|---|
| M1 Tenants, workspaces, plans, limits | tenants, workspaces, plans, tenant_settings, tenant_keys | M020, M024 | 5 tables |
| M2 Users, roles, permissions, application keys | users, roles, role_mappings, application_keys, sso_connections, security_settings, refresh_tokens | M021 | 7 tables |
| M3 Settings: pipelines, profiles, prompts, templates, engines, storage | pipelines, profiles, prompts, templates, engines, storage_backends, webhook_endpoints | M003, M006, M015, M016, M018, M022 | 7 tables |
| M4 AI providers, models, price tables | ai_providers, ai_models, price_tables, golden_sets | M022 | 4 tables |
| T1 Documents, versions and stored files | documents, document_versions, stored_files | M003 | 3 tables |
| T2 Jobs, batches, steps, logs | batches, jobs, job_steps, job_logs | M001, M018 | 4 tables |
| T3 Extracted content, structure, results, search index | extracted_content, structure_nodes, ai_results, collections, ai_cache | M005, M008, M009, M010, M022 | 5 tables |
| T4 Reviews, feedback, annotations, approvals | reviews, approvals, feedback_items, feedback_replies, annotations | M012, M014 | 5 tables |
| T5 Usage, audit, notifications | usage_records, usage_statements, audit_events, notifications, webhook_deliveries, licences | M015, M024, M025 | 6 tables |

<!-- diagram: H11 | Logical data model -->
```mermaid
flowchart LR
  M1[M1 Tenants and plans] --> M2[M2 Users and access]
  M1 --> M3[M3 Settings]
  M1 --> T1[T1 Documents]
  M3 --> T2[T2 Jobs]
  T1 --> T2
  T1 --> T3[T3 Content and results]
  M4[M4 AI providers] --> T3
  T3 --> T4[T4 Review and feedback]
  T1 --> T4
  T2 --> T5[T5 Usage audit notices]
  T4 --> T5
  M1 --> T5
```

### 19.2 Tenancy and partition keys in the data

- Every table except platform-wide master data carries `tenant_id`; tables below a workspace also carry `workspace_id` (FR-155).
- Every compound index starts with `tenant_id`; the base repository adds the tenant filter to every query and refuses a query without it. [S] PostgreSQL row-level security on `tenant_id` is a second line of defence.
- Dedicated database and dedicated deployment tiers use the same tables in a separate database or instance, so the code is the same.
- Platform-wide master data (plans, ready-made pipelines, platform prompts, price tables) has no `tenant_id` and is read-only to tenants.

### 19.3 Identifiers and numbering

- Technical identifiers are UUIDs (version 7, time-ordered). Business numbers shown to people: document number `D-<tenant short code>-<sequence>` and job number, issued by an atomic counter per tenant when the record is created.
- Statement numbers are issued when a monthly statement is issued and never reused; an issued statement never changes (FR-184).
- Application keys have a visible prefix and a secret part; only a salted hash of the secret is stored.

### 19.4 Documents and storage

- Original files and every derived output (text, images, structured data, searchable PDF, renditions) are objects under `<tenant>/<document>/<version>/<kind>/` in the object store, encrypted with the tenant's data key.
- A new version never overwrites the old one; all versions are kept until the retention rule removes them (Q-023).
- Size and page limits are set per tenant with a platform maximum (Q-013, Q-018).
- Cleaned page images are kept for a short, configurable period (Q-032). Passwords of protected files are never stored (Q-019).

### 19.5 Audit trail design

- An append-only table `audit_events`: tenant, actor (person or application), action, item, result, time, request identifier and a hash that chains each record to the previous one for tamper evidence [S].
- No update or delete route exists; the database user of the application has insert and select rights only on this table.
- Read by A3, A4 (own tenant) and A7; searchable by person, item, action and time (FR-186); exported as a spreadsheet file (CQ-15).

### 19.6 Reference data, imports and mirrored data

- Reference data: plans, ready-made pipelines and profiles, platform prompts, price tables, event catalogue and default roles are loaded by seed scripts and edited in the console.
- Bulk import: batch upload and ZIP (FR-002); no data migration from an existing system is stated (Q-INT-04 assumed none; G.5).
- Mirrored data: roles and users of the host application are mapped, not copied (FR-163).

### 19.7 Reporting data

- Operational dashboards read live from the records (counts by status, jobs, usage counters).
- Usage records are written once per billable event; monthly statements and analytics summaries are pre-computed into summary tables by a scheduled job; exports read the summaries.
- Tenants see their own figures for the last 12 months (CQ-16).

### 19.8 Retention, archive and backup

| Data class | Retention | Source |
|---|---|---|
| Documents and outputs | Per tenant; seven years by assumption | Q-024, CQ-24 |
| Restore window after delete | 30 days by assumption, set per tenant | CQ-24 |
| Audit records | Seven years by assumption | CQ-15 |
| Processing logs | Per tenant | FR-142 |
| Cleaned page images | Short period, configurable | Q-032 |
| Backups | 35 days point-in-time plus monthly snapshots | §7.10, suggested |

### 19.9 Migrations and seed data

- Prisma Migrate, versioned SQL migrations in `database/migrations/`, named `YYYYMMDDHHMMSS_description`; each is backward compatible for one release (expand, then contract).
- Seed scripts load roles, plans, ready-made pipelines, prompts and the event catalogue.
- Environments are promoted by running the same scripts in order as a pre-upgrade Helm job; a dry run is part of the pipeline.

## 20. Dashboards and Analytics

[S] The FRD has no separate Dashboards section yet (OI-003: the dashboards are listed when their wireframes are drawn). This section lists the dashboards the wireframes already show.

### 20.1 Dashboards in scope

| Dashboard | Who uses it | Screen / wireframe | Requirement ids | What it shows | Source |
|---|---|---|---|---|---|
| Platform dashboard | A3 | S14 · WF-02 | FR-176, FR-180, FR-181, FR-137 | Tenants by status, jobs running and failed, documents processed this month, service health | Live from tenant, job, usage and health records |
| Tenant home | A4 | S21 · WF-03 | FR-177, FR-178, FR-112 | Queue figures, jobs needing attention, usage against plan, open feedback | Live from document, job, usage, feedback records |
| Health and status | A3 | S15 · WF-17 | FR-180 | Service health, queue depth, alerts, 24-hour history | Live from health probes and queue metrics |
| Analytics | A3 (tenant sees its own) | S17 · WF-19 | FR-187, FR-188, FR-189, FR-190 | Documents processed, success rate, accuracy, engagement, monitoring export | Live summaries plus reviewer corrections |
| AI cost, cache and quality | A3 | S09 · WF-12 | FR-172 to FR-175 | Tokens and cost, cache reuse, golden-set accuracy, guardrail blocks | Live from AI call records; golden sets measured in a test run |
| Usage and billing | A3, A4 | S13 · WF-16 | FR-181, FR-184, FR-185 | Usage counts, statements, licences | Live from usage records |
| Jobs and logs | A3, A4 | S11 · WF-14 | FR-137, FR-138, FR-142 | Queue figures, job list, processing log | Live from job records |

### 20.2 Panels mapped to requirements, screens, calls and data

| Dashboard | Panel and screen item | Requirement id | API call | Table or component |
|---|---|---|---|---|
| Platform dashboard | WF-02 item 1 Active tenants | FR-176.1 | GET /api/v1/tenants?summary=status | tenants |
| Platform dashboard | WF-02 item 2 Jobs | FR-137.1 | GET /api/v1/jobs/summary | jobs |
| Platform dashboard | WF-02 item 3 Documents processed | FR-181.1 | GET /api/v1/usage/summary | usage_records |
| Platform dashboard | WF-02 item 4 Service health and alerts | FR-180.1 | GET /api/v1/audit/health | health probes and broker metrics |
| Tenant home | WF-03 item 1 Queue figures | FR-178.1 | GET /api/v1/documents/summary | documents, jobs |
| Tenant home | WF-03 item 2 Jobs needing attention | FR-178.2 | GET /api/v1/jobs?status=failed | jobs, job_steps |
| Tenant home | WF-03 item 3 Usage this month | FR-177.3 | GET /api/v1/usage/summary?scope=plan | usage_records, plans |
| Tenant home | WF-03 item 4 Open feedback | FR-112.1 | GET /api/v1/feedback/summary | feedback_items |
| AI cost, cache and quality | WF-12 item 1 By tenant and feature | FR-172.1 | GET /api/v1/ai/cost | ai_results, usage_records |
| AI cost, cache and quality | WF-12 item 2 Price tables | FR-172.2 | GET /api/v1/ai/prices | price_tables |
| AI cost, cache and quality | WF-12 item 3 Cache | FR-173.1 | GET /api/v1/ai/cache/summary | ai_cache |
| AI cost, cache and quality | WF-12 item 4 Golden sets | FR-174.1 | GET /api/v1/ai/golden-sets | golden_sets |
| AI cost, cache and quality | WF-12 item 5 Guardrails | FR-175.1 | GET /api/v1/ai/guardrails/summary | ai-gateway block counters |
| Jobs and logs | WF-14 item 1 Queue figures | FR-137.1 | GET /api/v1/jobs/summary | jobs |
| Jobs and logs | WF-14 item 2 Job list | FR-137.2 | GET /api/v1/jobs | jobs, job_steps |
| Jobs and logs | WF-14 item 3 Re-run | FR-138.3 | POST /api/v1/jobs/{id}/rerun | jobs, audit_events |
| Jobs and logs | WF-14 item 4 Processing log | FR-142.1 | GET /api/v1/jobs/{id}/logs | job_logs |
| Jobs and logs | WF-14 item 5 Retry and failure rule | FR-138.1 | GET /api/v1/pipelines/{id}/retry-policy | pipelines |
| Usage and billing | WF-16 item 1 Usage counts | FR-181.1 | GET /api/v1/usage | usage_records |
| Usage and billing | WF-16 item 2 Records behind a figure | FR-181.2 | GET /api/v1/usage/records | usage_records |
| Usage and billing | WF-16 item 3 Monthly statements | FR-184.3 | GET /api/v1/usage/statements | usage_statements |
| Usage and billing | WF-16 item 4 Export for billing | FR-184.1 | POST /api/v1/usage/export | usage_statements |
| Usage and billing | WF-16 item 5 Licences | FR-185.1 | GET /api/v1/usage/licences | licences |
| Health and status | WF-17 item 1 Services | FR-180.1 | GET /api/v1/audit/health | health probes |
| Health and status | WF-17 item 2 Queue depth | FR-180.1 | GET /api/v1/audit/health/queues | broker metrics |
| Health and status | WF-17 item 3 Alert | FR-180.2 | GET /api/v1/audit/alerts | alert state |
| Health and status | WF-17 item 4 History | FR-180.3 | GET /api/v1/audit/health/history | metrics store |
| Analytics | WF-19 item 1 Documents processed | FR-187.1 | GET /api/v1/audit/analytics/processing | jobs summaries |
| Analytics | WF-19 item 2 Over time | FR-187.2 | GET /api/v1/audit/analytics/processing?by=period | jobs summaries |
| Analytics | WF-19 item 3 Accuracy | FR-188.1 | GET /api/v1/audit/analytics/quality | reviews, approvals, ai_results |
| Analytics | WF-19 item 4 Engagement | FR-189.1 | GET /api/v1/audit/analytics/engagement | feedback_items, view events |
| Analytics | WF-19 item 5 Monitoring export | FR-190.1 | PUT /api/v1/audit/monitoring-export | tenant_settings |

### 20.3 Where each figure is captured

| Figure | Source: live or measured | How it is captured | Graph and table view | Target and status rule |
|---|---|---|---|---|
| Documents processed, success rate, average time | Live | Counted from job and step records by period | Line chart and table | No target in the FRD; shown as figures |
| Share needing text recognition | Live | Count of documents with at least one OCR step over all documents | Bar chart and table | None |
| Confidence and reviewer corrections | Live, from reviewed items only | Reviewer corrections compared with the machine result; items never reviewed are not counted (Q-076) | Chart by document type and table | Bar set per document type (CQ-12) |
| Golden-set accuracy | Measured in a test run | A golden set run against a prompt version or model (FR-174); cannot come from live traffic that has no known true answer | Bar chart per version and table | Bar set per document type (CQ-12) |
| AI tokens and cost | Live | Written for every AI call; price from the platform administrator's price table (CQ-12) | Stacked bars and table | Ceiling per document per tenant (Q-038) |
| Cache reuse and time saved | Live | Cache hits over calls | Chart and table | None |
| Guardrail blocks | Live | Count of calls blocked per rule | Table and bar | None |
| Queue depth and service health | Live | Health probes and broker metrics each minute | Line chart and table | Alert when a limit is passed (FR-180.2) |
| Engagement: views, feedback, response time | Live | Counted from view and feedback events; response time against five working days (CQ-22) | Chart and table | Feedback answered within 5 working days |
| Usage against plan | Live | Usage counters against plan limits | Bars and table | Soft warn and hard stop per plan (FR-182) |

#### 20.4 Data flow

<!-- diagram: F02 | Dashboard data flow -->
```tierflow
title: How dashboard figures are produced
tiers: Client | Interface | Compute | Async and events | Data store
node: con | Console dashboard | tier=1 | row=1 | icon=gen:browser
node: api | platform-api | tier=2 | row=1 | icon=gen:server
node: sum | Summary job | tier=3 | row=2 | icon=gen:gear
node: ev | Usage and event writer | tier=4 | row=2 | icon=gen:queue
node: rec | Operational records | tier=5 | row=1 | icon=gen:db
node: smr | Summary tables | tier=5 | row=2 | icon=gen:db
edge: con -> api | 1
edge: api -> rec | 2
edge: api -> smr | 3
edge: ev -> rec | 4
edge: sum -> smr | 5
edge: ev -> sum | 6
caption: 1 dashboard request · 2 live figures from records · 3 period figures from summaries · 4 events written as they happen · 5 summaries rebuilt on schedule · 6 summary job triggered.
```

#### 20.5 Dashboard rules

- Every graph has a table view of the same figures, and every figure can be exported.
- Filters: period, tenant (platform administrator only), document type and step.
- Tenant isolation: a tenant sees only its own figures (CQ-16); platform figures are for the platform administrator.
- Accessibility: charts have text equivalents; colour is never the only signal (WCAG 2.1 AA, suggested for the console).

#### 20.6 What an earlier proof of concept has and what is added

Not applicable - no earlier proof of concept exists for this product.


## Gaps & Assumptions

Five lists, each with stable identifiers. G.3 holds what the HLD cannot decide without the client; G.5 holds what the HLD has decided on the client's behalf and needs confirmed.

### G.1 Open design decisions

| ID | Section | Decision needed | Options | What it changes | Owner | Needed by |
|---|---|---|---|---|---|---|
| G1-01 | §7.6 | Hosting form for the first tenant's release | Option A hosted on AWS; Option B on-premise; demonstration on Railway decided 13 Dec 2026 (7.6.3) | Deployment scope, effort and support model | Deepmindz product owner with KCHSL | Before estimate sign-off |
| G1-02 | §7.1, §9 | How PostgreSQL runs on AWS | Decided by the product owner, 13 Dec 2026: Amazon RDS for PostgreSQL in the production form on AWS; the Railway demonstration uses its own PostgreSQL with pgvector. Not chosen: Aurora PostgreSQL; self-managed on EC2 | Operations effort, cost, load | Deepmindz engineering | Start of stream 1 |
| G1-03 | §9 | Message broker | Decided by the product owner, 13 Dec 2026: RabbitMQ on both options and on Railway. Not chosen: SQS on AWS | Portability against managed convenience; code for two brokers | Deepmindz engineering | Start of stream 1 |
| G1-04 | §9, §12 | Search and vector engine | Decided by the product owner, 13 Dec 2026: OpenSearch on both options, pgvector only for small vector sets. Not chosen: pgvector alone | Air-gapped and on-premise support; one engine for text and vectors | Deepmindz engineering | Start of stream 1 |
| G1-05 | §9.1 | PDF and OCR libraries after a licence review | Open until legal answers. Review list prepared 13 Dec 2026 (10 rows): `docs/foundation/LIBRARY-LICENCE-REVIEW-LIST-v0.1.md`. Options: permissive-licence libraries; commercially licensed library | Cost; on-premise redistribution rights | Deepmindz engineering and legal | Before build |
| G1-06 | §12 | First cloud AI provider and first private model | One cloud provider plus one self-hosted model | Adapters built first; sizing of GPU nodes | Deepmindz with KCHSL (OI-007, CQ-10) | Before AI steps are built |
| G1-07 | §11 | Stronger sign-in for platform administrators | Decided by the product owner, 13 Dec 2026: the platform enforces its own second factor for platform administrators, in addition to the sign-in service. Not chosen: relying on the sign-in service alone | Auth module scope | Deepmindz security | Before stream 1 console |
| G1-08 | §7.9 | Final CI/CD tool | Decided by the product owner, 13 Dec 2026: Jenkins as the standard tool, GitHub Actions optional; a deploy path to Railway for the demonstration | Build infrastructure and effort | Deepmindz DevOps | Start of stream 1 |
| G1-09 | §14 | Isolation tier KCHSL starts on | Shared; dedicated database; dedicated deployment | Hosting cost and effort per tenant | KCHSL with Deepmindz (Q-067) | Before onboarding |
| G1-10 | §7.1 | Container platform for the hosted form | Decided by the product owner, 13 Dec 2026: Kubernetes on EKS for production on AWS; the demonstration runs on Railway services. Not chosen: ECS Fargate | Operations skill; portability to Option B | Deepmindz DevOps | Start of stream 1 |
| G1-11 | §18.6 | Delegation of approvals during absence | Not offered first; per-tenant delegation setting (deferred to its stream start, 13 Dec 2026) | Approval engine scope | Deepmindz presales | Before stream 3 |
| G1-12 | §3, §20 | Information architecture of A5, A6, A7 (OI-001) | Draw when stream 3 starts (deferred to its stream start, 13 Dec 2026) | Stream 3 scope | Deepmindz presales | Start of stream 3 |
| G1-13 | §20 | Sign-in screens of the developer portal (OI-002) | Public portal; signed-in customers only (CQ-17 suggests signed-in) (deferred to its stream start, 13 Dec 2026) | Portal scope | Deepmindz presales | Stream 2 start |
| G1-14 | §20 | Dashboards list after the information architecture is approved (OI-003) | As in 20.1; more when drawn (deferred to its stream start, 13 Dec 2026) | Dashboard effort | Deepmindz presales | After IA approval |
| G1-15 | §3 | Reviewer, viewer and feedback screens (OI-004) | Designed with stream 3 (deferred to its stream start, 13 Dec 2026) | Stream 3 scope | Deepmindz presales | Start of stream 3 |
| G1-16 | §20 | Role switcher and tenant picker in the consoles (review P-D3, P-D4; OI-008) | Decided by the product owner, 10 Dec 2026: no role switcher (one role per account); one tenant picker on Users and Roles, Sign-in and Application Keys and My pipelines. Not chosen: header switcher or header picker | Shell of both consoles | Product owner | Before high-fidelity build |
| G1-17 | §11, §19 | Who sets retention and branding (P-D7, T-D10; OI-009; CQ-04, CQ-24) | [S] Decided by the product owner, 10 Dec 2026, KCHSL to confirm: the tenant sets retention and branding within plan limits, with a platform minimum and maximum for retention. Not chosen: platform keeps retention | Console rules, purge design | Product owner with KCHSL | Before high-fidelity build |
| G1-18 | §14 | Tenant life cycle: suspended tenant, deletion wait, when a tenant becomes Active (P-D8, P-D9, P-D10; OI-010) | Decided by the product owner, 10 Dec 2026: the tenant administrator may sign in while suspended, read-only for new work; Active after the first administrator signs in. [S] 30 days before removal, per tenant: our proposal, KCHSL to confirm | Tenant states, notices, console banners | Product owner; KCHSL for the wait | Before high-fidelity build |
| G1-19 | §3, §20 | Workspaces screens (P-D11; OI-011; FR-155) | Decided by the product owner, 10 Dec 2026: not a Phase 1 screen; a count on Tenants and a scope in roles, managed through the API. Not chosen: a workspaces tree in both consoles | Console scope | Product owner | Before high-fidelity build |
| G1-20 | §20 | Tenant export of usage and audit records (P-D22; OI-012) | Decided by the product owner, 10 Dec 2026: the tenant exports its own records only, each export audited. Not chosen: view only | Access wording and two screens | Product owner | Before high-fidelity build |
| G1-21 | §20 | Document Details, access view and lifecycle moves for the tenant (T-D3, T-D4, T-D5; OI-013; CQ-25) | [S] Decided by the product owner, 10 Dec 2026, KCHSL to confirm: a side panel on Documents; lifecycle state read-only; access view not in Phase 1. Not chosen: a full page with an Access tab and state moves | New screen or panel, about ten states | Product owner with KCHSL | Before high-fidelity build |
| G1-22 | §20 | Analytics for the tenant administrator (T-D11; OI-014; CQ-16) | [S] Decided by the product owner, 10 Dec 2026, KCHSL to confirm: own analytics through the API now, console screen in release 2. Not chosen: an Analytics screen in the tenant menu now | One new screen; re-estimate if added | Product owner with KCHSL | Before high-fidelity build |

### G.2 Assumptions

| ID | Section | Assumption | Impact if wrong |
|---|---|---|---|
| G2-01 | §9 | Versions named in §9 are the current long-term-support lines and are re-confirmed at build start | Minor re-work of images and libraries |
| G2-02 | §7.11 | A handful of tenants and a few thousand documents a month in the first year | Larger profile, more nodes, higher hosting cost |
| G2-03 | §14 | KCHSL starts on the shared tier | Dedicated tier adds database and deployment effort |
| G2-04 | §7.6 | One production installation in Mumbai serves the first tenants | Other regions need further installations |
| G2-05 | §11 | Console users sign in through OIDC or SAML of the customer's service | Different method needs an adapter |
| G2-06 | §13 | A host application can call the platform over the internet with HTTPS | VPN or private link adds set-up effort |
| G2-07 | §12 | One cloud AI provider and one private model are enough for the first release | More adapters and routing rules |
| G2-08 | §19 | No data is migrated from any existing system | A migration tool and mapping would be added |
| G2-09 | §7.7 | Production data is never copied to test environments | Masking tool and process would be needed |
| G2-10 | §9.1 | Open-source libraries cover PDF, OCR, tables and scanning with licences that allow commercial redistribution | Some components replaced or licensed |
| G2-11 | §15 | English is the only language in the first release for screens, messages, OCR and AI (Q-006) | Further languages: OCR models, prompts, resource files |
| G2-12 | §20 | The console accessibility target is the same as the viewer's (WCAG 2.1 AA) | Console accessibility work is smaller or larger |
| G2-13 | §11 | DPDP Act and GDPR work is deferred; hooks that the architecture needs are kept | Added scope if a regulator or customer requires conformance early |
| G2-14 | §3 | Stream 1 delivers the APIs of all modules but screens only for A3 and A4 | Reviewer and viewer screens in stream 1 add effort |
| G2-15 | §17 | The monorepo is new; no existing repository is reused | Reuse would reduce effort and change the structure |

### G.3 Client queries

| ID | Section | Question | Owner | Priority | Related requirement / issue |
|---|---|---|---|---|---|
| CQ-01 | §11 | Which sign-in service does the customer use for its console users, and are users created on first sign-in? | Customer (KCHSL) | High | WF-01; assumed: Single sign-in with the organisation's own service; a person is created on first sign-in with no rights until a role is given |
| CQ-02 | §14 | Which plans are offered when a tenant is created, and what should a new tenant start with? | Customer (KCHSL) | Medium | WF-04; assumed: A new tenant starts as a copy of the platform defaults on the Standard plan |
| CQ-03 | §11 | What are the exact rights of each standard role, and which roles does KCHSL use? | Customer (KCHSL) | Medium | WF-07; assumed: The six standard roles of the source with the rights shown; custom roles for anything else |
| CQ-04 | §14 | Which settings may a tenant administrator change, and which stay with the platform administrator? | Customer (KCHSL) | Medium | WF-05; assumed: The tenant administrator may change limits within the plan and branding; the platform administrator keeps modules and retention |
| CQ-05 | §7 | Which regions are offered, and must backups also stay in the chosen region? | Customer (KCHSL) | High | WF-06; assumed: India is the first region; backups stay in the same region |
| CQ-06 | §11 | Which method will the customer use first for applications (access key, client credential or signed request), and how long should a key live? | Customer (KCHSL) | Medium | WF-08; assumed: Access keys first, with an optional expiry date set by the tenant |
| CQ-07 | §11 | What are the default and longest lifetimes of a download or preview link? | Customer (KCHSL) | Medium | WF-09; assumed: A default of 15 minutes and a longest of 24 hours, both set per tenant |
| CQ-08 | §18 | Which ready-made pipelines are needed at the start? | Customer (KCHSL) | Medium | WF-13; assumed: Three: Extract only, Extract and AI structure, and Scan to published |
| CQ-09 | §18 | After how many retries is a job declared failed, and who is told? | Customer (KCHSL) | Medium | WF-14; assumed: Three attempts, then the tenant administrator is told |
| CQ-10 | §12 | Which AI providers and models will the customer allow first, and must any run only inside the customer's own network? | Customer (KCHSL) | High | WF-10; assumed: One cloud provider and one private model; the tenant chooses which one is used |
| CQ-11 | §12 | Who approves a new prompt version before it is used for live documents? | Customer (KCHSL) | Medium | WF-11; assumed: The platform administrator approves; a tenant cannot change shared prompts |
| CQ-12 | §20 | Which price tables should be used for cost, and what accuracy level is the bar for a document type? | Customer (KCHSL) | Medium | WF-12; assumed: The prices of each provider are entered by the platform administrator; the bar is set per document type |
| CQ-13 | §14 | Which plans are offered at launch and what are their limits? | Customer (KCHSL) | Medium | WF-15; assumed: Trial, Standard and Enterprise; limits are set by the platform administrator |
| CQ-14 | §13 | Which format and fields does the customer need for billing? | Customer (KCHSL) | Medium | WF-16; assumed: A spreadsheet file with one line per tenant and month, plus a data feed |
| CQ-15 | §19 | How long must audit records be kept, and in what form are they handed to auditors? | Customer (KCHSL) | Medium | WF-18; assumed: Kept for seven years; exported as a spreadsheet file |
| CQ-16 | §20 | Which analytics may the tenant administrator see, and over which periods? | Customer (KCHSL) | Medium | WF-19; assumed: The tenant sees its own figures for the last 12 months |
| CQ-17 | §5.5 | Should the developer portal be public or only for signed-in customers? | Customer (KCHSL) | Medium | WF-20; assumed: Signed-in customers only; guides can be made public later |
| CQ-18 | §5.5 | How long is an old interface version supported, and what are the rate limits of each plan? | Customer (KCHSL) | Medium | WF-21; assumed: Twelve months of support; limits as on the plans screen |
| CQ-19 | §7 | Which clouds, storage and text-recognition engines will the customer run on? | Customer (KCHSL) | High | WF-22; assumed: Offline engine for all; one cloud engine only where the tenant allows it; storage on the hosted platform |
| CQ-20 | §14 | Which parts of the look may a tenant change: product name, logo, colour, or also its own web address? | Customer (KCHSL) | Medium | WF-23; assumed: Product name, logo and one main colour; own web address later |
| CQ-21 | §20 | Which details must the document list show and search by, and which actions may a tenant administrator take? | Customer (KCHSL) | Medium | WF-24; assumed: Number, title, type, status, step, uploader and date; re-run, legal hold and move to the recycle bin |
| CQ-22 | §18 | Within what time must feedback be answered, and who is told when it is overdue? | Customer (KCHSL) | Medium | WF-25; assumed: Five working days, then the tenant administrator is told |
| CQ-23 | §13 | Which channels are needed at the start, and how many times is a webhook retried? | Customer (KCHSL) | Medium | WF-26; assumed: Email and in-app first; five retries with growing waits |
| CQ-24 | §19 | What retention period applies, and for how long can a deleted document be restored? | Customer (KCHSL) | Medium | WF-27; assumed: Seven years retention and a 30-day restore period, both set by the tenant |
| CQ-25 | §20 | Should the console show a page for one document, or is the list with its steps enough? | Customer (KCHSL) | Medium | WF-28; assumed: A page for one document with its steps, versions and the actions of the list |
| OI-005 | §13 | Which outside sources documents may arrive from (for example a watched folder, e-mail or another application) is not yet agreed. | Customer (KCHSL) with Deepmindz presales | Medium | Open issue OI-005 |
| OI-006 | §13 | Which host applications will first use the SDKs and the programming interface, beyond the first customer, is not yet agreed. | Customer (KCHSL) with Deepmindz presales | Medium | Open issue OI-006 |
| OI-007 | §12 | The outside AI providers and models to connect first are not yet agreed (see the customer query on AI providers). | Customer (KCHSL) with Deepmindz presales | Medium | Open issue OI-007 |
| HQ-01 | §11 | Which standard (OIDC or SAML) does the customer's sign-in service use, which test users will be available, and is a fall-back sign-in acceptable if that service is down? | Customer (KCHSL) | High | CQ-01; Q-IAM-01 |
| HQ-02 | §7.11 | How many named console users and concurrent API callers will each tenant have, and when are the busiest periods? | Customer (KCHSL) | Medium | Q-VOL-01; C-08 |
| HQ-03 | §7.10 | What support hours, hypercare period, availability target and alert recipients does the customer need? | Customer (KCHSL) | Medium | Q-AVL-01, Q-OPS-01; C-04, C-21 |
| HQ-04 | §7.9 | What release windows apply and who approves production releases? | Customer (KCHSL) | Medium | Q-DEV-03 |

### G.4 Differences from existing team work

No HLD or code exists for this product, so there is no earlier team work to compare. The rows below record where the source features document and the agreed FRD differ and what the HLD does; the HLD follows the FRD and the answers given.

| ID | Topic | Team work says | FRD says | Decision (who, when) | What the HLD does |
|---|---|---|---|---|---|
| DF-01 | First SDK languages | Source document: PHP (Laravel) first for the KCHSL portal | Python and JavaScript/TypeScript; no PHP anywhere (Q-002) | Product owner, 9 Dec 2026 | SDKs in Python and JavaScript/TypeScript; the REST API stays usable from PHP |
| DF-02 | Delivery order | Source document: SDK first, screens later | APIs and administration consoles first, then the SDK, then client-side screens (Q-011) | Product owner, 9 Dec 2026 | Three streams in this order (§3, §7.4) |
| DF-03 | Compliance | Source suggestion: build for DPDP Act and GDPR from the start | Deferred unless the architecture would change; data location per tenant (Q-007) | Product owner, 9 Dec 2026 | Deferred in §11; hooks kept; assumption G2-13 |
| DF-04 | Languages | Source suggestion: Hindi in the first release if needed | English only for the first release (Q-006) | Product owner, 9 Dec 2026 | English only; resource files ready for more |
| DF-05 | Technology | The FRD leaves technology to solutioning | React, Node.js (NestJS) and PostgreSQL for the console and API layer, Python for AI and processing (answer to Q-002); first written as "MERN", which wrongly implied MongoDB | Product owner, 9 Dec 2026; data store corrected 11 Dec 2026 | Stack in §9; FRD to be updated to cite the stack |
| DF-06 | Console framework and folders | HLD v1.0 drew the console as React with Vite and `apps/console-web` at the root | The structure checker profile is built for a Next.js front end with `frontend/` and `backend/` folders (Project Structure v1, PS-1 to PS-5) | Product owner, 10 Dec 2026 | Console on Next.js built as static files (CDN serving unchanged); folders as in §17; HLD v1.1 |
| DF-07 | Tenant statuses | HLD §14 life cycle: Active, Suspended, Deleting, Removed | FRD WF-04 and W22 show Onboarding, Active and Suspended | Product owner, 10 Dec 2026 (review P-D10) | Onboarding added to the tenant life cycle in §18.2 and to the status values in Appendix A; Active when the first tenant administrator signs in |
| DF-08 | Tenant analytics | HLD §20.1 lists Analytics as "A3 (tenant sees its own)" | The tenant administrator's information architecture has no Analytics screen (WF-19 is platform only) | Product owner, 10 Dec 2026 (review T-D11); KCHSL to confirm | [S] Tenant figures through the API now, console screen in release 2; §20.1 row stays as the end state |

### G.5 Confirmations needed from the client

| ID | Section | Item to confirm | Value used in this HLD | Source of the value | Effect if different |
|---|---|---|---|---|---|
| C-01 | §7.6 | Hosting option for the first release | Option A, hosted by Deepmindz on AWS; Option B on-premise offered | User decision; Q-008 | Option B adds installation, sizing and support effort |
| C-02 | §7 | Region | Mumbai first; each tenant decides | User decision; CQ-05 | Another region is another installation |
| C-03 | §7.6 | Who owns and pays for hosting and who operates it | Deepmindz for the hosted form; the customer for on-premise | Skill default | Staffing and cost model change |
| C-04 | §15 | Availability | 99.9 percent a month, hosted | Skill default | Higher target needs more replicas and a second zone set |
| C-05 | §15 | Response times | API reads p95 under 300 ms, writes under 800 ms; page load under 2.5 s | Skill default | Tuning and caching effort |
| C-06 | §15 | RPO and RTO | 1 hour and 4 hours, hosted | Skill default; Q-079 | Backup frequency and recovery design |
| C-07 | §7.11 | Volumes | A few thousand documents a month; up to 1,000+ pages; a handful of tenants | Q-004 | Sizing profile and cost |
| C-08 | §7.11 | Users and concurrency | Tens of console users per tenant; tens of concurrent API callers | Assumed | Sizing of API and workers |
| C-09 | §15, §19 | Retention | Documents and audit seven years; restore window 30 days; all per tenant | CQ-15, CQ-24 assumptions | Storage growth and purge rules |
| C-10 | §11 | Security testing | A vulnerability assessment and penetration test before go-live, arranged by Deepmindz and not priced here | Assumed (Q-SEC-01) | Cost and calendar |
| C-11 | §9.1 | Licences | Open-source components only; no commercial software licence passed on | Assumed | Licence cost |
| C-12 | §7.7 | Environments | Development, UAT, production | Assumed | Cost of extra environments |
| C-13 | §7.9 | Code hosting and hand-over | Deepmindz's Git repository; source hand-over only by agreement | Assumed | Hand-over effort |
| C-14 | §7.10 | Backups | Point-in-time 35 days, monthly snapshots, quarterly restore test | Assumed | Storage and test effort |
| C-15 | §14 | Isolation tier of KCHSL | Shared | Assumed | Hosting cost, effort |
| C-16 | §12 | Who bears AI provider cost | Charged through the tenant's plan from recorded usage | Assumed (Q-038) | Commercial model |
| C-17 | §13 | Message channels | E-mail and in-app first; cost of other channels to the tenant | Q-055; CQ-23 | Channel build effort |
| C-18 | §7.8 | Connectivity | Public HTTPS; VPN or private link only on request | Assumed | Network set-up effort |
| C-19 | §11 | Compliance | DPDP Act and GDPR deferred | Q-007 | Added scope |
| C-20 | §7.1 | Container platform | Kubernetes (EKS) for the hosted form | Suggested | Operations skills and cost |
| C-21 | §15 | Support model | Business-hours support after go-live; no 24x7 desk | Assumed (Q-OPS-01) | Support cost |
| C-22 | §19 | Data migration | None | Assumed (Q-INT-04) | Migration effort |
| C-23 | §15 | Browsers and devices | Latest two versions of Chrome, Edge, Firefox and Safari on desktop; tablets not targeted | Assumed (Q-UX-02) | Test effort |
| C-24 | §7.4 | Release R1 scope in stream 1 | R1 features (87) of all modules as APIs, plus the consoles; R2 and R3 later | FRD releases | Estimate size |
| C-25 | §15 | Console accessibility | WCAG 2.1 AA for the console as well as the viewer | Assumed | Design and test effort |
| C-26 | §11, §19 | Who sets retention | [S] Tenant sets retention and branding within plan limits; platform minimum and maximum for retention | Console review P-D7, T-D10; decided by the product owner 10 Dec 2026; KCHSL to confirm | WF-05 and WF-27 rules, purge design |
| C-27 | §14 | Waiting period before a deleted tenant's data is removed | [S] 30 days, per tenant | Deepmindz proposal (review P-D9); decided by the product owner 10 Dec 2026; not stated by the client; KCHSL to confirm | Storage held longer or shorter; notices |
| C-28 | §14 | Suspended tenant | Tenant administrator can sign in while suspended; no new documents or jobs; viewing, restore, removal and audit stay | Console review P-D8; decided by the product owner 10 Dec 2026 | IBW6 steps move to the platform administrator if sign-in is refused |
| C-29 | §20 | Tenant analytics | [S] Through the API now; console screen in release 2 | Console review T-D11; HLD 20.1; decided by the product owner 10 Dec 2026; KCHSL to confirm | One new screen and a re-estimate |
| C-30 | §20 | Document Details | [S] Side panel on Documents; lifecycle state read-only; access view later | Console review T-D3, T-D4, T-D5; decided by the product owner 10 Dec 2026; KCHSL to confirm | A full page adds about ten states of work |

### G.6 Decision log (build phase, 14 Dec 2026)

The full register is `ToDo/decisions.json` (pages `ToDo/DECISIONS-TAKEN` and `ToDo/DECISIONS-PENDING`); this log carries the decisions taken while building releases R2 and R3 so the HLD shows them. None of them changes scope, services or estimate drivers.

**Decisions taken**

| ID | Date | Decision | Decided by | Affects |
|---|---|---|---|---|
| DEC-88 | 14 Dec 2026 | Install pytest; the team installs tools from requirements-dev.txt | Product owner | Team set-up, contract tests |
| DEC-89 | 14 Dec 2026 | Tests use a local Docker PostgreSQL; the demo runs on Railway | Product owner | Test set-up, DEC-86 |
| DEC-90 | 14 Dec 2026 | Build the test-mode sign-in stand-in and the HTTP wiring (APP_ENV=test only) | Product owner | Release R2 sprint S04, contract tests |
| DEC-91 | 14 Dec 2026 | Keep NestJS 10 and the thin Node http adapter in this project | Product owner | Defect register, backend dependencies |
| DEC-92 | 14 Dec 2026 | NestJS 12 or later is the default for future projects | Product owner | Future HLDs |
| DEC-93 | 14 Dec 2026 | All source code goes in one source-code/ folder in future projects; this project keeps its code at the root | Product owner | Future projects, skills folder |
| DEC-94 | 14 Dec 2026 | No redeploy and nothing pushed to GitHub for releases R2 and R3 sprints S03 to S06 | Product owner | Vercel site, GitHub repository |
| DEC-109 | 14 Dec 2026 | Own-tenant calls belong to the tenant administrator (A4); a platform administrator has no own tenant (403) and uses API-TEN-04 with a tenant id | Product owner | API-TEN-04, 09, 10, 18, access matrix |
| DEC-112 | 14 Dec 2026 | Next story after S06 goes into Release R4 (S07 = US-TEN01-007 workspaces); no redeploy | Product owner | Release plan |
| DEC-115 | 14 Dec 2026 | Sprint S08 = US-TEN01-008 isolation tiers in Release R4; no redeploy | Product owner | Release plan |
| DEC-116 | 14 Dec 2026 | Sprint S09 = US-TEN01-009 bring-your-own keys in Release R5; no redeploy | Product owner | Release plan |
| DEC-120 | 14 Dec 2026 | Sprint S10 = US-TEN01-010 data residency in Release R5; no redeploy | Product owner | Release plan |
| DEC-123 | 14 Dec 2026 | Sprint S11 = US-TEN01-011 security pack in Release R6; no redeploy | Product owner | Release plan |
| DEC-125 | 14 Dec 2026 | Next epic after TEN is IDN (module order 3); server-side stories first; S12 = US-IDN01-007 application authentication in Release R7; no redeploy | Product owner | Release plan, module order |
| DEC-129 | 14 Dec 2026 | S13 = US-IDN01-009 role-based access control (API-ACC-01 to 07) in Release R7; R7 now full; no redeploy | Product owner | Release plan, IDN |
| DEC-132 | 14 Dec 2026 | S14 = US-IDN01-010 fine-grained permissions (API-ACC-08) opens Release R8; no redeploy | Product owner | Release plan, IDN |
| DEC-135 | 14 Dec 2026 | S15 = US-IDN01-011 map host roles (API-ACC-13, 14) closes Release R8; no redeploy; owner also asked for the list of what remains | Product owner | Release plan, IDN |
| DEC-138 | 14 Dec 2026 | S16 = US-IDN01-008 user identity federation (API-ACC-15, 16, 18) opens Release R9; no redeploy; owner asked to continue with other stories until input is needed | Product owner | Release plan, IDN |
| DEC-141 | 14 Dec 2026 | S17 = US-IDN01-012 encryption platform rules (no route) in Release R9; no redeploy; continuing with other stories as the owner asked | Product owner | Release plan, IDN |
| DEC-144 | 14 Dec 2026 | S18 = US-IDN01-014 IP allow-listing (platform rules) opens Release R10; no redeploy; continuing with other stories as the owner asked | Product owner | Release plan, IDN |
| DEC-147 | 14 Dec 2026 | S19 = US-IDN01-013 secure links (API-DOC-34, 35) completes Release R10 code; no redeploy; continuing with other stories as the owner asked | Product owner | Release plan, IDN |
| DEC-150 | 14 Dec 2026 | S20 = US-IDN01-015 security pack of epic IDN-01 opens Release R11; no product code changed; no redeploy; continuing as the owner asked | Product owner | Release plan, IDN |
| DEC-151 | 14 Dec 2026 | Code pushed to GitHub (https://github.com/saurabhdeepmindz/PDF-Intelligence-platform.git, branch main, 27 commits, author Deepmindz presales no-reply identity); .env and SOW-HTML stay git-ignored; no secret found in tracked files before the push | Product owner | GitHub repository, DEC-87, DEC-98 |
| DEC-152 | 14 Dec 2026 | The accumulated rows of the throwaway test database (Docker, port 55432; 1831 test tenants) were emptied and the schema rebuilt from the migrations | Product owner | Test set-up, DEC-89 |
| DEC-153 | 14 Dec 2026 | Isolation tier and data region of a tenant change only while the tenant is being set up (safe-stop rule of sprint S08); the demo region is Asia Pacific (Mumbai) for the Indian customer | Product owner | DEC-113, TEN, data residency |
| DEC-154 | 14 Dec 2026 | Incident plan owner for the demonstration: the product owner (Deepmindz presales), who also reviews THREAT-NOTES-v0.1; to be changed with the customer for production | Product owner | DEC-96, AC-SEC-PLT-52 |
| DEC-155 | 14 Dec 2026 | AI provider keys (OpenAI, Claude) are kept only in the git-ignored .env and in Railway variables; the owner supplies real keys when real model calls are built; AIG is built first on stand-ins | Product owner | AIG, DEC-83, .env.example |
| DEC-156 | 14 Dec 2026 | Sprint S21 starts epic AIG-01 (module 4, AI gateway and prompts), server-side stories first, on stand-ins; no redeploy | Product owner | Release plan, AIG |
| DEC-157 | 14 Dec 2026 | HLD v1.7 is built locally (Markdown, Word, HTML, site folder); the Vercel site is not redeployed until the owner approves | Product owner | HLD, Vercel site |
| DEC-163 | 14 Dec 2026 | The shared request validator refuses a field sent as null (422 naming the field); an optional field is left out instead | Product owner | All request bodies, PLT validator |
| DEC-178 | 14 Dec 2026 | S30 = US-AIG01-013 security pack of epic AIG-01 closes Release R16; no product code changed; no redeploy; continuing as the owner asked | Product owner | Release plan, AIG |
| DEC-188 | 14 Dec 2026 | S39 = US-PIP01-013 security pack of epic PIP-01 opens Release R21; no product code changed; no redeploy; continuing as the owner asked | Product owner | Release plan, PIP |
| DEC-195 | 14 Dec 2026 | S46 = US-USG01-009 security pack of epic USG-01 closes Release R24; no product code changed; no redeploy; continuing as the owner asked | Product owner | Release plan, USG |
| DEC-198 | 14 Dec 2026 | S49 = US-AUD01-009 security pack of epic AUD-01 opens Release R26; no product code changed; quality and engagement analytics held back until their source modules exist; no redeploy; continuing as the owner asked | Product owner | Release plan, AUD |
| DEC-199 | 14 Dec 2026 | S50 = US-USG01-010 usage statement corrections (API-USG-11) added as a new story on the product owner approval of 16 Dec 2026; API-PIP-06 stays with US-ING01-007 | Product owner | Release plan, USG, PIP, ING |
| DEC-203 | 14 Dec 2026 | S54 = US-DEV01-012 security pack of epic DEV-01 closes Release R28 and the server side of module 9 DEV; no product code changed; no redeploy | Product owner | Release plan, DEV |
| DEC-221 | 14 Dec 2026 | S70 = US-OPS01-002: result of page operations is new documents made by the worker, the source stays unchanged | Product owner | OPS |
| DEC-227 | 14 Dec 2026 | S76 = US-OPS01-008: new route POST /documents/{id}/operations/pdfa added as API-DOC-37 (the story had no route) | Product owner | OPS |
| DEC-244 | 14 Dec 2026 | S87 = US-DOC01-011: audit entries of delete, restore and legal hold keep only has_reason / has_comment, never the free text | Product owner | DOC |
| DEC-293 | 14 Dec 2026 | S124 = US-RCH01-005: charts go through a replaceable model port with a stand-in model (Option A, chosen by the product owner) | Product owner | RCH |
| DEC-295 | 14 Dec 2026 | S125 = US-RCH01-006: own reader for QR codes (versions 1 to 10), Code 128 and EAN-13, no new library (chosen by the product owner) | Product owner | RCH |
| DEC-298 | 14 Dec 2026 | S127 = US-INS01-001: the tenant names its types in each request (query or body); the model sits behind a port with a stand-in classifier | Product owner | INS |
| DEC-300 | 14 Dec 2026 | S128 = US-INS01-002: lengths 3, 6 and 12 sentences; a summary is kept only when the request says save | Product owner | INS |
| DEC-301 | 14 Dec 2026 | S129 = US-INS01-003: dates are read day first; an entity is grouped with another only when certain; at most 500 entities | Product owner | INS |
| DEC-302 | 14 Dec 2026 | S130 = US-INS01-004: API-CNT-11 answers at once with 200 and the values (option 1) instead of a 202 job | Product owner | INS |
| DEC-341 | 14 Dec 2026 | S168 = US-PUB01-009: the viewer routes (read API-REV-14, file API-REV-15, controls API-REV-16/17) and the theme as tenant settings were added to the contract at the product owner go-ahead | Product owner | PUB |

**Decisions pending or suggested (opened 14 Dec 2026)**

| ID | Status | Item | Owner |
|---|---|---|---|
| DEC-95 | Pending | Mark steps S28 (prd-from-lld) and S29 (dev-from-lld) Done or keep them In progress | Product owner |
| DEC-97 | Pending | Go / no-go for releases R1, R2 and R3 | Product owner |
| DEC-99 | Pending | Railway plan, size and cost; OpenSearch size | Product owner |
| DEC-100 | Pending | Confirm the three extra tenants columns (previous_status, deletion_requested_at, deletion_due_at) and the plans stub table | Product owner |
| DEC-101 | Pending | Confirm role names A3 and A4 and the rights tenant:create, read, suspend, reactivate, delete | Product owner |
| DEC-102 | Pending | Waiting period of 30 days before a deleted tenant's data is removed (HLD C-27) | KCHSL |
| DEC-103 | Pending | A search or document result that holds a record of another tenant: refuse the whole result, or filter it out | Product owner |
| DEC-104 | Pending | Remove the test-mode sign-in stand-in when the identity library is built | Product owner |
| DEC-105 | Pending | Update the skills copy_pseudo, create-project-wiring, create-ci-cd and dev/prd-from-lld for the source-code/ folder | Product owner |
| DEC-106 | Pending | Two gaps have no epic: GAP-001 (SDK stream) and GAP-002 (CI/CD step) | Product owner |
| DEC-107 | Suggested | {blue}Platform default values and ranges of tenant settings: 50 console users, 5,000 documents a month, retention 7 and 7 years, restore window 30 days, time zone Asia/Kolkata, modules documents, search and AI; retention 1 to 10 years, restore window 1 to 90 days{/blue} | KCHSL |
| DEC-108 | Pending | Tenant settings left out of S06: pipelines and AI models (FR-154.1) and plan limits as a ceiling on tenant limits | Product owner |
| DEC-110 | Suggested | {blue}Workspace hierarchy: organisation, then department directly under it, then project directly under a department; rename only, no move; delete only when empty{/blue} | Product owner |
| DEC-111 | Pending | Workspace content rules left open: documents and members in one place (AC-TEN-09), settings inherited and overridden (AC-TEN-10), usage per level (AC-TEN-11), moving a workspace, and a limit on workspaces per tenant | Product owner |
| DEC-113 | Suggested | {blue}Isolation tier is set by the platform administrator; changing it is allowed only while the tenant is being set up; descriptions of the three tiers as written in the API{/blue} | Product owner |
| DEC-114 | Pending | How a tenant that already holds data moves to another isolation tier (planned, tested move with no loss of data, AC-TEN-13), who approves it, and proof that features behave the same in every tier (AC-TEN-14) | Product owner |
| DEC-117 | Suggested | {blue}Keys API design: platform administrator sets or withdraws a tenant's keys (right tenant:keys); body purpose, action, provider, key; test check is form only (data key = base64 of 32 bytes, provider key 20+ characters); keys shown only masked{/blue} | Product owner |
| DEC-118 | Suggested | {blue}tenant_keys table holds references only plus a provider column (one key per AI provider); key material goes to a key service{/blue} | Product owner |
| DEC-119 | Pending | Real key service (KMS), live check of a provider key, re-encryption after a key change, tenant-administrator self-service for keys; and whether customer keys are in the first release (HLD says later) | Product owner; KCHSL for first release |
| DEC-121 | Suggested | {blue}Region API design: platform administrator pins a tenant (right tenant:region); only an installation-offered region or on-premise; storage, processing and AI services share one place; change allowed only while the tenant is onboarding, audited with old and new value{/blue} | Product owner |
| DEC-122 | Pending | Moving a tenant that already holds data to another region, who approves it; and making storage, processing and AI services obey the pin (AC-TEN-17); the real list of regions for KCHSL | Product owner; KCHSL for the region list |
| DEC-124 | Pending | Wire the rate limiter to the routes (429 and rate-limit headers) and add an audit and security-log read operation, so the last two skipped tests of the security pack can run | Product owner |
| DEC-126 | Suggested | {blue}Token call design: public POST /access/token; secret only in the body and never logged, audited or returned; wrong secret and unknown key give one answer; reasons named only after the secret is proved; token life 900 seconds; secret kept as a salted scrypt hash; a stopped tenant gets no token; Idempotency-Key not applied{/blue} | Product owner |
| DEC-127 | Suggested | {blue}application_keys table columns (key_id, name, secret_hash, allowed_operations, expires_at, revoked_at, last_used_at) and test-mode stand-in key test-client-<tenant id>{/blue} | Product owner |
| DEC-130 | Suggested | {blue}Access control design: catalogue of 15 rights, rights of the six standard roles, join table user_roles instead of a JSON list, rights access:read and access:manage, nobody gives rights they do not hold, a tenant keeps one active Tenant Admin, Platform Admin role not assignable by tenant administrators{/blue} | KCHSL |
| DEC-133 | Suggested | {blue}Permissions list answer: right, resource, action, standard_roles, can_give (caller holds the right); a platform administrator has no own tenant and is refused{/blue} | Product owner |
| DEC-136 | Suggested | {blue}Host role map design: whole map replaced in one write; body {entries:[{host_role, role_ids}]}; an unmapped host role gets no rights (the defined minimum) and is audited; same-name host roles in another letter case are one; 50 entries, 5 roles each; table host_role_mappings{/blue} | KCHSL |
| DEC-139 | Suggested | {blue}Sign-in settings and token check design: OIDC with RS256 first; fields sso_method, issuer, audience, jwks_uri, access_token_minutes 5 to 60 (15), session_max_hours 1 to 24 (8); outside addresses must be https and public; 60 seconds of clock slack; new right session:read; table security_settings{/blue} | KCHSL |
| DEC-142 | Suggested | {blue}Encryption design: AES-256-GCM with a 32-byte key, a label of tenant and purpose bound into the seal, one active key and earlier keys that still open, rotation by sealing again, one plain failure when opening fails{/blue} | Product owner |
| DEC-145 | Suggested | {blue}Network allow-list design: allowed_networks in the sign-in settings (50 at most, empty means off), a list excluding the saver needs confirm_lockout, platform administrator not limited, refusals audited with the address, the gate fails closed{/blue} | KCHSL |
| DEC-148 | Suggested | {blue}Secure link design: signed text v1.key.payload.signature (HMAC-SHA-256), 15 minute default and 1440 minute limit, purposes download and preview, a refused link names its reason (altered 404, expired 410, cancelled 410), each use counted and audited without the link text{/blue} | KCHSL |
| DEC-159 | Suggested | {blue}AI provider design: platform-wide providers managed by the platform administrator; connectors openai, anthropic, openai_compatible; 50 providers at most; cloud address https on a public host; local address may be private; key kept only as a reference; test reports ok, unreachable or refused within 10 seconds{/blue} | KCHSL |
| DEC-162 | Suggested | {blue}Private models design: tenant setting ai_private_models_only (default no, set by the tenant or the platform administrator); a private-only tenant uses local models only; unreadable setting means private-only; refusals audited; four capability notes for a private model{/blue} | KCHSL |
| DEC-164 | Suggested | {blue}Routing design: rules by task (structure, summarise, extract, classify, answer) and cost tier (economy, standard, premium) with a chain of up to 4 providers and a time limit (5 to 120 s, 30 default); the platform administrator owns the rules, a tenant administrator owns only its list of forbidden providers; every answer is recorded with provider and model{/blue} | KCHSL |
| DEC-166 | Suggested | {blue}Prompt library design: a version per change (draft), approving makes it the only active version of its task and document type and retires the previous one; switching back is approving an earlier version; the platform administrator keeps platform prompts and a tenant administrator keeps overrides for its own tenant; a tenant sees only active platform prompts; at most 500 versions per scope{/blue} | KCHSL |
| DEC-168 | Suggested | {blue}Structured output: a built-in structure for each of the five tasks, one JSON object per answer, extra fields refused, at most 2 repairs then failed with no value, repair notes name fields and never repeat the answer{/blue} | KCHSL |
| DEC-170 | Suggested | {blue}Cost design: each call recorded once per tenant and request with tokens and cost in whole micro-rupees from the price valid on the day of the call; a call with no price is marked unpriced; reused results cost nothing; rupee only; the platform administrator alone reads the figures; at most a 366-day range{/blue} | KCHSL |
| DEC-172 | Suggested | {blue}Caching design: key from tenant, task, prompt version, model and input; reuse period per tenant (default 24 hours, 0 to 720, 0 = off); only valid, non-empty results up to 1 MB are kept; the entry holds the result, not the input{/blue} | KCHSL |
| DEC-174 | Suggested | {blue}Golden set design: sets owned by the platform or one tenant (the tenant keeps its own), test text only, 1 to 100 documents; a run is queued once at a time and finished by the AI gateway; accuracy is the average share of expected values found, in thousandths; a document is worse when it scores lower than in the last finished run{/blue} | KCHSL |
| DEC-176 | Suggested | {blue}Guardrail design: the platform sets a floor, a tenant can only make it stricter (block beats flag); four kinds of content and four kinds of personal detail; hidden instructions flag the document by default; masking and the instruction search apply to text going to the AI, filters both ways; the audit trail holds kinds and counts, never the text{/blue} | KCHSL |
| DEC-179 | Suggested | {blue}Pipeline design: four ready-made pipelines (standard, scanned, reviewed, scanned-reviewed) over six steps with order rules; a job keeps the pipeline version it started on; a run takes 1 to 50 documents and makes one job per document; a platform administrator cannot run (no tenant){/blue} | KCHSL |
| DEC-181 | Suggested | {blue}Configuration design: only a tenant copies and changes pipelines (a platform administrator has no tenant, ready-made pipelines change with a release); steps are saved as settings (step, enabled, options) in run order; a change of the steps is a new version, a rename is not; a small list of step options{/blue} | KCHSL |
| DEC-182 | Suggested | {blue}Job reading design: progress is the share of steps done, suggested default time limit per step, a platform administrator reads all tenants' jobs (read only){/blue} | KCHSL |
| DEC-183 | Suggested | {blue}Retry design: suggested retries per step, waits 30 s doubling to 15 min, reasons from a short list, a platform administrator may also run a failed job again, run again resets the same job{/blue} | KCHSL |
| DEC-184 | Suggested | {blue}Scheduling design: lanes by plan (enterprise high, standard normal, trial low), a waiting job gains a rank every 10 minutes, off-peak 20:00 to 06:00 UTC until set, run_at and off_peak added to the run request, a platform administrator may cancel any job{/blue} | KCHSL |
| DEC-185 | Suggested | {blue}Plug-in design: code form custom.<name>, registry of up to 50, default limit 300 s and 2 retries, all tenants of the registering project may use its plug-ins{/blue} | KCHSL |
| DEC-186 | Suggested | {blue}Routing design: rule fields (type, language, confidence, page count), actions (send to review, skip a step, reject), low confidence below 0.6 goes to review, up to 20 rules with the first fit deciding, only tenant administrators change rules, `if_version` and `dry_run` added to the change{/blue} | KCHSL |
| DEC-187 | Suggested | {blue}Log design: keeping time 90 days by default (7 to 3650), platform support is the platform administrator role, lines carry a short code and a plain reason, never document text{/blue} | KCHSL |
| DEC-189 | Suggested | {blue}Health design: alert at 500 waiting jobs, 15 minutes oldest wait, 20 percent failures (from 10 jobs); 7 days of history; the tenant view shows only own counts; queue and worker state unknown until built{/blue} | Product owner |
| DEC-190 | Suggested | {blue}Plan design: 10 features and 4 default limits, up to 50 plans, a change can wait for the first of next month, a plan with tenants cannot be retired, a tenant administrator reads only its own plan{/blue} | KCHSL |
| DEC-191 | Suggested | {blue}Quota design: hard and soft limit per measure, soft default 80 percent of hard, the tenant value wins over the plan, only the platform administrator writes, a tenant administrator reads its own, a hard limit stops new use only{/blue} | KCHSL |
| DEC-192 | Suggested | {blue}Metering design: six measures, each count names its source and a source is counted once, storage shows the monthly peak, a tenant administrator reads only its own tenant{/blue} | KCHSL |
| DEC-193 | Suggested | {blue}Licence design: a signed key checked offline with the public key of the solution provider, only a digest kept, warning from 30 days, read-only after the last date, PUT with a caller-chosen identifier creates or replaces{/blue} | KCHSL |
| DEC-194 | Suggested | {blue}Usage statements: one fixed statement for each tenant and closed month, corrections as separate adjustments, export as csv or json through a job{/blue} | KCHSL |
| DEC-196 | Suggested | {blue}Audit trail kept in the database as one chain per tenant, never changed or deleted; search by person, item, action, result and time; export as csv or json through a job; searches are themselves recorded{/blue} | KCHSL |
| DEC-197 | Suggested | {blue}Processing analytics: rates over ended work only, usage counts taken from metering, grouping by step and day, platform administrator only, quality and engagement analytics held back until their source modules exist{/blue} | KCHSL |
| DEC-200 | Suggested | {blue}S51 = US-DEV01-007: credential limits (20 keys, 20 OAuth clients per tenant, key life up to 730 days) and seven OAuth scopes are Suggested values{/blue} | KCHSL |
| DEC-201 | Suggested | {blue}S52 = US-DEV01-009 and US-DEV01-011: notice period 12 months, repeat window 24 hours, per-minute window 60 seconds are Suggested values{/blue} | KCHSL |
| DEC-202 | Suggested | {blue}S53 = US-DEV01-008: only the platform administrator edits the developer portal pages; five first pages are made by the migration{/blue} | KCHSL |
| DEC-204 | Suggested | {blue}S55 = US-ING01-001: single upload limit 25 MB, 20 tags, 20 metadata entries; files kept in a folder behind a storage port until object storage is built{/blue} | KCHSL |
| DEC-205 | Suggested | {blue}S56 = US-ING01-009 and US-ING01-006: status read from the job; metadata merged key by key with the same limits for every tenant{/blue} | KCHSL |
| DEC-206 | Suggested | {blue}S57 = US-ING01-003: platform maximum 500 MB, parts 256 KB to 8 MB, upload open 24 hours, 20 open uploads per tenant{/blue} | KCHSL |
| DEC-207 | Suggested | {blue}S58 = US-ING01-007: six processing profiles, default extract and AI structure, tenant size limit default 100 MB (1 to 500), review profiles need the workflows module{/blue} | KCHSL |
| DEC-208 | Suggested | {blue}S59 = US-ING01-008 and US-ING01-004: duplicate default allow, link answers with the first document, tenant list of allowed fetch hosts, web addresses only, 20 second fetch limit{/blue} | KCHSL |
| DEC-209 | Suggested | {blue}S60 = US-ING01-002: batch limits 20 files and 50 MB by default (tenant settings, up to 100), ZIP accepted with strict limits, each file independent{/blue} | KCHSL |
| DEC-210 | Suggested | {blue}S62 = US-VAL01-001/002: page limit default 2000 pages per document (tenant setting max_pages 1 to 10000), accepted type list is PDF only{/blue} | KCHSL |
| DEC-211 | Suggested | {blue}S63 = US-VAL01-003: the original file is kept unchanged beside the repaired copy{/blue} | KCHSL |
| DEC-212 | Suggested | {blue}S64 = US-VAL01-004: a copy that is not protected is kept beside the original after the password opens a file; the password itself is never kept{/blue} | KCHSL |
| DEC-214 | Suggested | {blue}S65 = US-VAL01-005: any script, launch action, embedded file or rich media quarantines a file; no tenant choice{/blue} | KCHSL |
| DEC-215 | Suggested | {blue}S66 = US-VAL01-006: a page counts as scanned when it holds one picture of at least 800 by 800 points and no visible text; the class names text layer, OCR, per page or form fields as the extraction path{/blue} | KCHSL |
| DEC-216 | Suggested | {blue}S67 = US-VAL01-007: PDF/A and PDF/UA are both checked by default and a failure never blocks unless the tenant sets conformance_block{/blue} | KCHSL |
| DEC-217 | Suggested | {blue}S69 = US-OPS01-001: merge takes 2 to 50 sources, split makes up to 100 parts, split modes are ranges, every_pages and max_mb; right documents:update{/blue} | KCHSL |
| DEC-220 | Suggested | {blue}S70 = US-OPS01-002: up to 20 steps per request, a result of at most 10000 pages, crop in points up to 2000; the history of page changes is the audit trail and the operation record{/blue} | KCHSL |
| DEC-222 | Suggested | {blue}S71 = US-OPS01-003: three quality levels (low, medium, high), fast web view on by default, original kept unless the caller sets replace_original (then the result is the next version){/blue} | KCHSL |
| DEC-223 | Suggested | {blue}S72 = US-OPS01-004: up to 10 stamps per request; image watermark PNG or JPEG up to 512 KB sent as base64; stamped file is a new document{/blue} | KCHSL |
| DEC-224 | Suggested | {blue}S73 = US-OPS01-005: passwords are sealed (AES-256-GCM, SECRET_CIPHER_KEY) in the operation record until the worker uses and removes them; never in logs, audit, errors or answers{/blue} | Product owner |
| DEC-225 | Suggested | {blue}S74 = US-OPS01-006: API-DOC-25 answers 202 with a job; limits 500 bookmarks, 6 levels, 200-character titles; generated bookmarks marked generated{/blue} | KCHSL |
| DEC-226 | Suggested | {blue}S75 = US-OPS01-007: API-DOC-24 takes a list of clean-up actions (flatten forms, flatten annotations, remove metadata, scripts, hidden content); whole document; 202 with a job{/blue} | KCHSL |
| DEC-228 | Suggested | {blue}S76 = US-OPS01-008: PDF/A levels 1b, 2b and 3b; whole document; 202 with a job{/blue} | KCHSL |
| DEC-229 | Suggested | {blue}S77 = US-OPS01-009: page pictures answer 202 with a job (200 when ready) instead of 404; dpi 36 to 300, thumbnail 256 pixels; an identical request is answered from the first{/blue} | Product owner |
| DEC-230 | Suggested | {blue}S78 = US-OPS01-010 finding: a watermark image above about 48 KB is refused with 413 by the 64 KB JSON body limit; raise the limit for the watermark route (for example 1 MB) or send the image as an upload{/blue} | Product owner |
| DEC-231 | Suggested | {blue}S79 = US-DOC01-003: stored files are locked with AES-256-GCM under a per-tenant key derived from the platform key (DOCUMENT_STORAGE_KEY) until KCHSL answers the key-ownership query; every write, read and removal is audited{/blue} | KCHSL |
| DEC-232 | Suggested | {blue}S80 = US-DOC01-004: query q added to API-DOC-06 for the search; page size 25 by default and 100 at most; six sorts; history shown on the single entry only{/blue} | KCHSL |
| DEC-233 | Suggested | {blue}S81 = US-DOC01-005: versions kept in a new table from the second version on; the version number is the version identifier; a file identical to the current version is refused; right documents:create to add a version{/blue} | KCHSL |
| DEC-234 | Suggested | {blue}S82 = US-DOC01-006: dependent data tied to a version number; default current; carry-over off until the customer agrees{/blue} | KCHSL |
| DEC-235 | Suggested | {blue}S83 = US-DOC01-007: six lifecycle states with default moves and roles (A4 publishes and archives; A2/A4 approve; deleted has no way out here){/blue} | KCHSL |
| DEC-237 | Suggested | {blue}S84 = US-DOC01-008: retention counts from first storage using the tenant setting document_retention_years (default 7); hold roles A2 and A4; a held document is never deleted or purged{/blue} | KCHSL |
| DEC-239 | Suggested | {blue}S84: new error code LEGAL_HOLD (409) on the delete route{/blue} | Product owner |
| DEC-240 | Suggested | {blue}S85 = US-DOC01-009: restore window is the tenant setting restore_window_days (default 30); a restored document returns to its earlier state; restore needs documents:delete (A1, A2, A4){/blue} | KCHSL |
| DEC-242 | Suggested | {blue}S86 = US-DOC01-010: built now = local disk and NFS; S3-compatible, Azure and Google Cloud are configurable but their connectors come later; a storage can be chosen only after a passing test{/blue} | Product owner |
| DEC-247 | Suggested | {blue}S88: the text is read on first request and kept per version (stand-in for the extraction step of the pipeline); role A4 may read the content; positions are in points from the top left corner{/blue} | Product owner |
| DEC-248 | Suggested | {blue}S89 = US-EXT01-003: bold and italic come from the font name, the descriptor flags and the weight; the body size is the size with most characters; a larger block is one at least 1.15 times the body{/blue} | Product owner |
| DEC-249 | Suggested | {blue}S90 = US-EXT01-002: block types are decided by size, weight, position, repetition and patterns; thresholds (6 percent page strips, 1.15 and 1.5 times the body size, review under 0.7) are to be checked on real documents{/blue} | Product owner |
| DEC-251 | Suggested | {blue}S92 = US-EXT01-005: the outline is shown on the layout route; a bookmark with no page target shows page 0; tagged headings show their text only when the file gives it{/blue} | Product owner |
| DEC-252 | Suggested | {blue}S93 = US-EXT01-006: links are listed with their scheme and never opened; unsafe schemes are flagged, not removed{/blue} | Product owner |
| DEC-253 | Suggested | {blue}S94 = US-EXT01-007: properties shown on the layout route, 'not available' when missing; saving them into the document metadata catalogue awaits the product owner{/blue} | Product owner |
| DEC-254 | Suggested | {blue}S95 = US-EXT01-008: language is named only when the script alone says it; a language detection engine is a later choice{/blue} | Product owner |
| DEC-255 | Suggested | {blue}S96 = US-EXT01-009: formulae on the layout route in a LaTeX-style form; review below 0.7 confidence with no guessed form{/blue} | Product owner |
| DEC-257 | Suggested | {blue}S98 = US-OCR01-002: a clearly named stand-in OCR engine (reads only the project test typeface) now; the real engine is chosen after the licence review{/blue} | Product owner |
| DEC-259 | Suggested | {blue}S99 = US-OCR01-003: usable text means at least 3 letters or digits and no undecoded part; routing off recognises every picture page (or only the named pages){/blue} | Product owner |
| DEC-260 | Suggested | {blue}S100 = US-OCR01-004: clean-up profile by request (default every step); orientation found by trying quarter turns; tilt searched within 8 degrees{/blue} | Product owner |
| DEC-261 | Suggested | {blue}S101 = US-OCR01-005: tenant setting ocr_languages (default en); a request can override; a language with no active pack is refused with the available list{/blue} | Product owner |
| DEC-262 | Suggested | {blue}S102 = US-OCR01-006: the searchable copy is stored as a new version of the same document (original kept); written as an update at the end of the file so the original bytes stay untouched{/blue} | Product owner |
| DEC-264 | Suggested | {blue}S103 = US-OCR01-007: handwriting is off unless the request says handwriting=on; handwritten words are marked kind=handwritten; signatures are reported by place only{/blue} | Product owner |
| DEC-265 | Suggested | {blue}S104 = US-OCR01-008: a cloud engine is used only for a tenant that set ocr_allow_cloud (default false); the platform default engine is always offline and cannot be switched off{/blue} | Product owner |
| DEC-266 | Suggested | {blue}S104: new tenant settings ocr_engine (default: the platform default) and ocr_allow_cloud (default false); new rights engines:read and engines:manage for the platform administrator{/blue} | Product owner |
| DEC-268 | Suggested | {blue}S105 = US-OCR01-009: threshold = tenant setting ocr_flag_below (default 85 percent), request option flag_below; a reading with reviewer corrections is never replaced by another reading{/blue} | Product owner |
| DEC-271 | Suggested | {blue}S107 = US-STR01-001: the level of a heading comes from the bookmarks or tags of the file, else its number, else its looks; a document with no headings is one section with a note{/blue} | Product owner |
| DEC-272 | Suggested | {blue}S108 = US-STR01-002: content before the first heading goes to an opening section; content is flagged as doubtful below confidence 0.6{/blue} | Product owner |
| DEC-273 | Suggested | {blue}S109 = US-STR01-003: numbering is kept as found; gaps, repeats and steps back are only listed{/blue} | Product owner |
| DEC-274 | Suggested | {blue}S110 = US-STR01-004: the model is asked only about doubtful blocks (heading under 0.7, paragraph under 0.6), up to 20 per document by default{/blue} | Product owner |
| DEC-275 | Suggested | {blue}S111 = US-STR01-005: chunks of 50 pages overlapping by 2, 2 retries per chunk, settings per profile{/blue} | Product owner |
| DEC-276 | Suggested | {blue}S112 = US-STR01-006: schema 1.0 of document, sections and blocks; Markdown and HTML on request; older schema versions stay on offer 12 months; five structuring tenant settings (AI limit 20, chunks 50/2/2, flag below 60 percent){/blue} | Product owner |
| DEC-277 | Suggested | {blue}S113 = US-STR01-007: 3 attempts per structure, later ones without the model; a structure that never passes is needs_review with the reason{/blue} | Product owner |
| DEC-278 | Suggested | {blue}S114 = US-STR01-008: more than 25 percent of nodes flagged (at least 3 flags) or failed checks send the document to review; the score below which a node is flagged is the tenant setting structure_flag_below (default 60){/blue} | Product owner |
| DEC-279 | Suggested | {blue}S115 = US-STR01-009: every build is kept as a numbered version; the platform does the build at once until workers exist; a range keeps the headings outside it as they were{/blue} | Product owner |
| DEC-281 | Suggested | {blue}S116 = US-STR01-010: a profile is plain heading words with levels (no patterns), versioned per tenant, eight kinds of document{/blue} | Product owner |
| DEC-283 | Suggested | {blue}S117 = US-STR01-011: a lesson is the shape of the corrected text, per tenant (and kind of document), learning on by default and switchable{/blue} | Product owner |
| DEC-286 | Suggested | {blue}S119 = US-RCH01-001: tables are found from the alignment of the text (no drawn lines), a guessed merged cell or many empty cells flags the table, flag level 70 percent as a query value{/blue} | Product owner |
| DEC-288 | Suggested | {blue}S120 = US-RCH01-002: pictures are read from the page each time, a JPEG is given as the very file, plain pictures as lossless PNG, previews of 96 pixels{/blue} | Product owner |
| DEC-290 | Suggested | {blue}S121 = US-RCH01-003: empty fields are listed and marked empty; password values and signature bytes are never returned; scripts never run{/blue} | Product owner |
| DEC-291 | Suggested | {blue}S122 = US-RCH01-004: pairs are on the fields route; labels are named in each request, flag below 70%{/blue} | Product owner |
| DEC-292 | Suggested | {blue}S123 = US-RCH01-007: annotations are given on the fields route, marked text as whole blocks, source always 'file'{/blue} | Product owner |
| DEC-338 | Suggested | {blue}S165 = US-PUB01-005: viewer defaults (#1A1A1A on #FFFFFF, system font), font list, https logo and the 4.5 to 1 contrast limit stay Suggested{/blue} | Product owner |
| DEC-339 | Suggested | {blue}S166 = US-PUB01-003: reader roles and groups come in the request, the right documents:read, and a successful read is not recorded (only refusals) stay Suggested{/blue} | Product owner |
| DEC-340 | Suggested | {blue}S167 = US-PUB01-004: a blocked download answers 403, each download is recorded, and only the stored original is offered stay Suggested{/blue} | Product owner |
| DEC-342 | Suggested | {blue}S169 = US-GEN01-001: the export is made in the request and answers 201 (not a job), the right documents:download, and documents that are not usable are refused stay Suggested{/blue} | Product owner |
| DEC-343 | Suggested | {blue}S170 = US-GEN01-003: stand-in converter written for the platform (text kept as text pages), answers 202 like an upload, roles A1 A2 A4, stay Suggested{/blue} | Product owner |
| DEC-344 | Suggested | {blue}S171 = US-GEN01-004: templates are text with named blanks, two contracts added (make and list), 100 rows at most, 202 like an upload, roles A1 A2 A4, stay Suggested{/blue} | Product owner |
| DEC-345 | Suggested | {blue}S172 = US-GEN01-005: re-assembly is the export with assemble true, needs an approved review unless the tenant setting allow_draft_assembly (off) is on, kept beside the original with its own number, stay Suggested{/blue} | Product owner |
| DEC-346 | Suggested | {blue}S173 = US-GEN01-002: Office files are the export formats docx, xlsx and pptx, made in the request (not a background job), text and tables only, the parts not held are listed with their page, stay Suggested{/blue} | Product owner |
| DEC-347 | Suggested | {blue}S175 = US-RDX01-001: the detection uses patterns and checks and masks of the tenant, is made in the request (202), keeps place and a hidden preview only, and marks finds below 0.8 for review; all stay Suggested{/blue} | Product owner |
| DEC-348 | Suggested | {blue}S176 = US-RDX01-002: approval is required by default (setting require_redaction_review), the redacted copy is a PDF written again from the text with [REDACTED] marks, the first version stays; all Suggested{/blue} | Product owner |
| DEC-349 | Suggested | {blue}S177 = US-RDX01-003: signatures are checked in the request against a trusted list kept for each tenant (API-DOC-47 to 49); revocation is not checked; sha1 is reported as weak; all Suggested{/blue} | Product owner |
| DEC-350 | Suggested | {blue}S178 = US-RDX01-004: a tenant gives its signing certificate and key once (key sealed, never shown); signing is made in the request on the platform by a replaceable provider (only the built-in one is built); the signed file is a new version; all Suggested{/blue} | Product owner |
| DEC-351 | Suggested | {blue}S179 = US-RDX01-005: masking is a rule inside the operations that call a model, applied when the model says it is external; only asking a document and asking a collection are wrapped so far; all Suggested{/blue} | Product owner |
| DEC-352 | Suggested | {blue}S180 = US-RDX01-006: a data-subject request is carried out in the call over the newest 200 documents; correction and erasure write new versions and leave earlier versions and derived results; purpose limitation by the metadata purpose; 30 days to answer; all Suggested{/blue} | Product owner |
| DEC-353 | Suggested | {blue}S182 = US-FBK01-003: at most 50 feedback types per tenant; types are retired, never deleted; new rights feedback:read, feedback:write, feedback:manage (Tenant Admin and Reviewer manage; Viewer, Contributor and Publisher read and write){/blue} | Product owner |
| DEC-354 | Suggested | {blue}S183 = US-FBK01-002: at most 4000 characters of feedback and 2000 of selected text; an end user may leave feedback only on a published document{/blue} | Product owner |
| DEC-355 | Suggested | {blue}S184 = US-FBK01-008: managers see all feedback of the tenant, other readers only their own; 50 items a page, at most 100{/blue} | Product owner |
| DEC-356 | Suggested | {blue}S185 = US-FBK01-005: the roles that manage feedback and the author of the feedback may reply; 4000 characters; a reply can be changed for 15 minutes; the notice to the author is recorded in the audit trail until the notification module exists{/blue} | Product owner |
| DEC-357 | Suggested | {blue}S186 = US-FBK01-006: starting statuses Pending, Reviewed, Resolved; a tenant may set its own list (at most 20); any status may move to any other; administrators and reviewers change the status{/blue} | Product owner |
| DEC-128 | Pending | Real token signing and the guard check of a token; signed requests; rate limit and lock after repeated failed key attempts | Product owner |
| DEC-131 | Pending | Real ending of sessions after a role change and making of users (federation story) are stand-ins in test mode; correction: application key endpoints API-ACC-09 to 12 belong to epic DEV-01, not US-IDN01-009 | Product owner |
| DEC-134 | Pending | Permissions on collections, documents, versions and sections, narrowing and widening, and search and export respecting them (AC-IDN-09 to 11, and who can reach an item and why) wait for the document module | Product owner |
| DEC-137 | Pending | The host role map is applied at sign-in only when the federation story (US-IDN01-008) calls resolve | Product owner |
| DEC-140 | Pending | Identity token check has no route: the session story must call IdentityTokenService, the host role map resolve and open the session; real key-set fetch with a time limit and allow list; SAML | Product owner |
| DEC-143 | Pending | The storing modules must call DataEncryptor for documents, outputs and records; the real key store and rotation schedule come with deployment; isSecureTransport is called by no route yet | Product owner |
| DEC-146 | Pending | Network allow-list needs a trusted proxy setting to read the real address behind Railway or AWS, and an operator recovery for a tenant that locked itself out | Product owner |
| DEC-149 | Pending | Secure links: the contract has no route to cancel a link, the document lookup is a test-mode stand-in until the DOC module, and the signing key is made at start-up (links die on restart) until the key store decision | Product owner |
| DEC-158 | Pending | Go / no-go for releases R1 to R11: table with a recommendation and a reason per release sent to the owner on 14 Dec 2026 | Product owner |
| DEC-160 | Pending | AI providers: may a tenant register its own provider (the data dictionary allows tenant or platform scope), and which models and prices go with each provider | Product owner |
| DEC-165 | Pending | Routing points at providers with an optional model name until the model catalogue (models, capabilities, cost tier, rank) is built; then rules should point at models | Product owner |
| DEC-167 | Pending | Whether a second person must approve a prompt version before it becomes active (table has an `approved` state ready) | KCHSL |
| DEC-169 | Pending | Structures of the tasks are built in; whether the platform administrator should edit them through the API (needs a table and routes) | Product owner |
| DEC-171 | Pending | How prices are maintained: the contract has no route to add a price (HLD names GET /api/v1/ai/prices, not in the register); a library method exists | Product owner |
| DEC-173 | Pending | Whether a result given by a fall-back model may be reused for a request that would first go to another model | Product owner |
| DEC-175 | Pending | How a run is followed and executed: the gateway must call completeRun with the answers; no route follows a run | Product owner |
| DEC-177 | Pending | Which kinds of personal data must be masked and for which tenants (FRD query), and the review queue that shows flagged documents | KCHSL |
| DEC-180 | Pending | Document check at run time and the queue: until the document modules and the queue exist any valid document identifier is accepted and the jobs wait queued | Product owner |
| DEC-213 | Pending | S65 = US-VAL01-005: a quarantined document is released by a tenant administrator through a new route (POST /documents/{id}/release), which the API contract does not have yet | Product owner |
| DEC-218 | Pending | S69 = US-OPS01-001: route to follow an operation by its job reference (the job_id of merge and split is a request id, not a pipeline job) | Product owner |
| DEC-219 | Pending | S69 = US-OPS01-001: split by bookmarks and by detected sections is not offered until the worker can read the outline and structure | Product owner |
| DEC-236 | Pending | S83: routes to move a document between review, approved, published and archived are not in the contract | Product owner |
| DEC-238 | Pending | S84: a route for the list of documents due for purge and the schedule of the purge run are not in the contract | Product owner |
| DEC-241 | Pending | S85: a route for the recycle-bin list and for 'Remove for good', and the schedule of the clean-up, are not in the contract | Product owner |
| DEC-243 | Pending | S86: moving existing files to another storage (stored_files table) is not part of this story | Product owner |
| DEC-245 | Pending | S87: the 429 rate-limit answer cannot be tested until rate limiting is wired | Product owner |
| DEC-246 | Pending | S88 = US-EXT01-001: the first release reads native PDFs with a light in-house reader behind a replaceable port; the engine for fonts with their own glyph names and composite fonts is to be chosen | Product owner |
| DEC-250 | Pending | S91 = US-EXT01-004: the switch to keep headers and footers is per request (remove_noise=false); a switch kept per document is not built | Product owner |
| DEC-256 | Pending | S97: the 429 rate-limit answer of the content routes cannot be tested until rate limiting is wired | Product owner |
| DEC-258 | Pending | S98: which real OCR engine replaces the stand-in (open-source or cloud), with its licence and languages | Product owner |
| DEC-263 | Pending | S102: which route starts the searchable PDF (suggested POST /documents/{id}/operations/searchable-pdf, queued like the other document operations) | Product owner |
| DEC-267 | Pending | S104: the real text-recognition engine (open-source or cloud), its licence and languages; the open-source and cloud engines are placeholders until then | Product owner |
| DEC-269 | Pending | S105: which route lets a reviewer correct a flagged word (suggested PUT /documents/{id}/content/ocr/corrections) and who may use it | Product owner |
| DEC-270 | Pending | S106: the 429 rate-limit answer of the OCR and engine routes cannot be tested until rate limiting is wired | Product owner |
| DEC-280 | Pending | S115: routes and rights to compare two builds and to restore an earlier build (suggested GET .../content/structure/versions and POST .../content/structure/restore) | Product owner |
| DEC-282 | Pending | S116: route and rights to define, change and read document type profiles (suggested PUT/GET /api/v1/structure/profiles/{code}, tenant administrator) and the console screen for them | Product owner |
| DEC-284 | Pending | S117: route and rights to teach a correction and to list and remove lessons (suggested POST/GET/DELETE /api/v1/structure/lessons, tenant administrator and reviewers) and the console screen | Product owner |
| DEC-285 | Pending | S118: the 429 rate-limit answer of the structuring routes cannot be tested until rate limiting is wired | Product owner |
| DEC-287 | Pending | S119: the 429 rate-limit answer of the tables route cannot be tested until rate limiting is wired | Product owner |
| DEC-289 | Pending | S120: previews of larger JPEG, CMYK and CCITT pictures need an image library (not in the project) | Product owner |
| DEC-294 | Pending | S124: a real model for charts (and the picture sent to it) is not chosen | Product owner |
| DEC-296 | Pending | S125: other code kinds (QR version 11 and above, Data Matrix, PDF417, Code 39) and codes in JPEG pictures are not read | Product owner |
| DEC-297 | Pending | S126: the 429 rate-limit answer of the extraction routes cannot be tested until rate limiting is wired | Product owner |
| DEC-299 | Pending | S127: right documents:update for the insight request, 60% default limit, and the worker that keeps results (ai_results) stay Suggested | Product owner |
| DEC-303 | Pending | S130: right documents:read for the extraction and a flat schema (no lists or nested objects) stay Suggested | Product owner |
| DEC-304 | Pending | S131 = US-INS01-005: right documents:read, answer at once (200), and the question and answer audited as digests (not text) stay Suggested | Product owner |
| DEC-305 | Pending | S132 = US-INS01-006: human review of a translation is only requested (for_review kept with the job) until the review module exists; limits of 500 pieces and 60000 characters stay Suggested | Product owner |
| DEC-306 | Pending | S133 = US-INS01-007: the wording of the statement 'a reading of the text and not legal advice', 200 items at most and no comparison of deadlines with today's date stay Suggested | Product owner |
| DEC-307 | Pending | S134 = US-INS01-008: the three reading levels (simple, standard, professional) and the reading measure (words per sentence) stay Suggested | Product owner |
| DEC-308 | Pending | S135 = US-INS01-010: an untied statement is left out and counted (not shown as 'unsupported'); keeping citations with saved results waits for the result store | Product owner |
| DEC-309 | Pending | S136 = US-INS01-009: feedback analytics gets a route (API-CNT-13) that takes the comments in the body; right documents:read and the 500-comment limit stay Suggested; stored comments wait for the FBK module | Product owner |
| DEC-310 | Pending | S137: the 429 rate-limit answer of the INS routes cannot be tested until rate limiting is wired | Product owner |
| DEC-311 | Pending | S138 = US-SRC01-001: right documents:read, answer at once (200), fixed limits (50 results, 200 characters, 200 documents) and an in-memory stand-in engine stay Suggested; a stored index and per-tenant limits are open | Product owner |
| DEC-312 | Pending | S139 = US-SRC01-002: the 0.2 closeness floor, numbers kept in memory and the model chosen when the service is built stay Suggested; a vector store and a per-tenant model setting are open | Product owner |
| DEC-313 | Pending | S140 = US-SRC01-003: hybrid ranking as a weighted sum with default weights 0.5/0.5 set in the service; a tenant setting for the weights is open | Product owner |
| DEC-314 | Pending | S141 = US-SRC01-004: rights documents:read / documents:update, fixed limits (100 collections, 1000 documents each) and no Idempotency-Key on collection routes stay Suggested | Product owner |
| DEC-315 | Pending | S142 = US-SRC01-005: right documents:read for the ask route, 8 passages and a conversation sent by the application stay Suggested | Product owner |
| DEC-316 | Pending | S143 = US-SRC01-006: usable statuses stand for visible and rights by section/collection/sharing are not built; both stay Suggested | Product owner |
| DEC-317 | Pending | S144 = US-SRC01-007: the 429 rate limit of the search routes cannot be tested until rate limiting is wired | Product owner |
| DEC-318 | Pending | S145 = US-CMP01-001: right documents:read, 201 at once (no job) and the limit of 2000 blocks stay Suggested | Product owner |
| DEC-319 | Pending | S146 = US-CMP01-002: the match rule, the doubtful limit 0.8 and the limit of 500 sections stay Suggested | Product owner |
| DEC-320 | Pending | S147 = US-CMP01-003: 12 statements at most and the right documents:read stay Suggested; no approve route yet | Product owner |
| DEC-321 | Pending | S148 = US-CMP01-004: feedback is sent with the request until module 25 stores it; limits stay Suggested | Product owner |
| DEC-322 | Pending | S149 = US-CMP01-005: page pictures only for the current version; pages paired by number stay Suggested | Product owner |
| DEC-323 | Pending | S150 = US-CMP01-006: the 429 rate limit of the comparison routes cannot be tested until rate limiting is wired | Product owner |
| DEC-324 | Pending | S151 = US-REV01-001: one review per document, with the document identifier as review_id, is Suggested | Product owner |
| DEC-325 | Pending | S152 = US-REV01-002: review:approve is the right to edit and an item is held for 30 minutes | Product owner |
| DEC-326 | Pending | S153 = US-REV01-003: renumbering by place, merge within one parent and a split that keeps the whole source region stay Suggested | Product owner |
| DEC-327 | Pending | S154 = US-REV01-004: queue order, the meaning of waiting and done, the 30 minute hold and the threshold from the structure setting stay Suggested | Product owner |
| DEC-328 | Pending | S155 = US-REV01-005: 1 to 3 approval levels per tenant, a different approver at each level and a restart after an edit or a return stay Suggested | Product owner |
| DEC-329 | Pending | S156 = US-REV01-006: undo as an operation of API-REV-04, only when no later change touched the same sections, stays Suggested | Product owner |
| DEC-330 | Pending | S157 = US-REV01-007: a split part keeping the region of the whole old section stays Suggested | Product owner |
| DEC-331 | Pending | S158 = US-REV01-008: which corrections of a table are allowed (cell text, deleting rows and columns) stays Suggested | Product owner |
| DEC-332 | Pending | S159 = US-REV01-009: the 429 rate limit cannot be tested until rate limiting is wired, and the 64 KB body limit is below the 200000 characters of a section text | Product owner |
| DEC-333 | Pending | S160 = US-PUB01-001: right publish:publish, note up to 500 characters, repeat answers 200 with changed false and a newer version replaces the published one stay Suggested | Product owner |
| DEC-334 | Pending | S161 = US-PUB01-002: names compared exactly, all users until set, and a selected audience needing at least one name stay Suggested | Product owner |
| DEC-335 | Pending | S162 = US-PUB01-008: who runs the schedule every minute (the event worker has no scheduler yet) stays open | Product owner |
| DEC-336 | Pending | S163 = US-PUB01-009: the server side of the viewer stories (read route for a published document, download control, theming) has no route in the contract: add routes now or build with the client-side stream | Product owner |
| DEC-337 | Pending | S164 = US-PUB01-006: everything allowed until a publisher blocks it, and the right publish:publish for the controls stay Suggested | Product owner |

Other pending and suggested decisions (G.1, G.2, G.5) stay in their tables above and in the register.

## Appendix A. Data dictionary

[S] A design-level dictionary: final fields are fixed in the migrations. PostgreSQL stores records in tables, so the listings are tables with columns. Types are PostgreSQL types (uuid, text, integer, bigint, numeric, boolean, timestamptz, jsonb); fields that hold a list or a nested structure use jsonb. Tables are grouped by the FRD data codes.

**Common columns** Present on every table and not repeated below: `id` (uuid, primary key) · `tenant_id` (uuid, required, first column of every index; absent on platform-wide tables and optional on tables that hold both platform and tenant rows) · `created_at` (date) · `created_by` (uuid of a person or an application) · `updated_at` (date) · `updated_by` (uuid of a person or an application). Soft delete is a column only where the requirements need it (documents). Money uses numeric; timestamps are timestamptz in UTC; enumerations are text with a check constraint in the schema.

### A.M1 Tenants, workspaces, plans, limits

**tenants** (module M020; scope: is the tenant) - One organisation or project using the platform.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| name | text | N | unique | Display name |
| short_code | text | N | unique | Short code used in document numbers |
| status | text | N | check: onboarding, active, suspended, deleting, removed | Tenant state |
| isolation_tier | text | N | check: shared, dedicated_db, dedicated_deployment | Isolation tier chosen at creation |
| region | text | N | default platform region | Data region of the tenant |
| plan_id | uuid | N | FK plans | Plan in force |

**workspaces** (module M020; scope: tenant) - Organisation, department or project below a tenant.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| parent_id | uuid | Y | FK workspaces | Parent in the hierarchy |
| name | text | N | - | Name |
| kind | text | N | check: organisation, department, project | Level |

**plans** (module M024; scope: platform-wide) - Plan with its limits and rate limits.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| name | text | N | unique | Trial, Standard, Enterprise |
| limits | jsonb | N | - | Quotas per metric: documents, pages, OCR pages, AI tokens, storage, calls |
| rate_limits | jsonb | N | - | Calls per minute per key |
| priority_lane | text | N | - | Queue lane used by the plan |
| status | text | N | - | active or retired |

**tenant_settings** (module M020; scope: tenant) - Settings of a tenant: modules, limits, retention, branding.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| enabled_modules | jsonb | N | - | Modules switched on |
| limits | jsonb | N | - | Limits within the plan |
| retention | jsonb | N | - | Document and audit retention, restore window |
| branding | jsonb | Y | - | Product name, logo, main colour |
| time_zone | text | N | default Asia/Kolkata | Used for schedules and digests |
| setting_sources | jsonb | N | - | Which values are tenant choices and which platform defaults |

**tenant_keys** (module M020; scope: tenant) - References to the keys of a tenant (no key material).

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| key_ref | text | N | - | Reference in the key service |
| purpose | text | N | check: data, provider | What the key is for |
| origin | text | N | check: platform, customer | Who holds the key |
| rotated_at | timestamptz | Y | - | Last rotation |

### A.M2 Users, roles, permissions, application keys

**users** (module M021; scope: tenant) - A person known to the platform.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| email | text | N | unique per tenant | Work e-mail |
| display_name | text | Y | - | Name |
| identity_subject | text | Y | - | Subject claim from the sign-in service |
| status | text | N | - | active, disabled |
| role_ids | jsonb | N | - | Roles given |
| last_sign_in_at | timestamptz | Y | - | Last sign-in |

**roles** (module M021; scope: tenant or platform) - Standard and custom roles.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| name | text | N | unique per tenant | Role name |
| standard | boolean | N | default false | True for the six standard roles |
| rights | jsonb | N | - | Action, resource, scope entries |

**role_mappings** (module M021; scope: tenant) - Host application role to platform role.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| host_role | text | N | - | Role name in the consuming application |
| role_ids | jsonb | N | - | Platform roles it maps to |

**application_keys** (module M021; scope: tenant) - Access keys and client credentials of applications.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| name | text | N | - | Label |
| prefix | text | N | - | Visible prefix |
| secret_hash | text | N | - | Salted hash of the secret |
| method | text | N | check: access_key, client_credential, signed_request | Method |
| expires_at | timestamptz | Y | - | Optional expiry |
| revoked_at | timestamptz | Y | - | Withdrawal time |

**sso_connections** (module M021; scope: tenant) - Single sign-on set-up of a tenant.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| protocol | text | N | check: oidc, saml | Standard |
| issuer | text | N | - | Issuer address |
| client_ref | text | Y | - | Reference to the client secret in the secret service |
| email_domains | jsonb | N | - | Domains that find this tenant |
| jit_create | boolean | N | default true | Create user on first sign-in |

**refresh_tokens** (module M021; scope: tenant) - [S] Refresh-token records of console sessions; one family per sign-in. Column names are fixed in the migration.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| user_id | uuid | N | foreign key to users | Owner of the session |
| family_id | uuid | N | index | Groups the tokens of one sign-in; reuse revokes the family |
| token_hash | text | N | unique | Salted hash of the token; the token itself is never stored |
| issued_at | timestamptz | N | - | When it was issued |
| expires_at | timestamptz | N | - | End of the 8-hour inactivity window |
| used_at | timestamptz | Y | - | Set in the same atomic step that issues the next token |
| revoked_at | timestamptz | Y | - | Set by the shared session-end function |
| revoked_reason | text | Y | check: sign_out, time_out, reuse, lock, role_removed, administrator | Why the session ended |

**security_settings** (module M021; scope: tenant) - Security settings of a tenant.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| link_default_minutes | integer | N | default 15 | Default life of a signed link |
| link_max_minutes | integer | N | default 1440 | Longest life |
| ip_allow_list | jsonb | N | - | Allowed addresses or ranges |
| encryption_options | jsonb | N | - | Options shown in the console |

### A.M3 Settings: pipelines, profiles, prompts, templates, engines, storage

**pipelines** (module M018; scope: tenant or platform) - Pipeline definitions with versions.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| name | text | N | - | Name |
| steps | jsonb | N | - | Ordered steps with settings and conditions |
| version | integer | N | - | Version number |
| ready_made | boolean | N | default false | Platform ready-made pipeline |
| copied_from | uuid | Y | FK pipelines | Source of a copy |

**profiles** (module M018; scope: tenant or platform) - Processing profile: a pipeline with settings.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| name | text | N | - | Profile name |
| pipeline_id | uuid | N | FK pipelines | Pipeline used |
| duplicate_rule | text | N | check: refuse, new_version, link | Duplicate handling |
| limits | jsonb | Y | - | Size and page limits |

**prompts** (module M022; scope: tenant or platform) - Prompt versions per task and document type.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| task | text | N | - | Task name |
| document_type | text | Y | - | Type it applies to |
| version | integer | N | - | Version number |
| text | text | N | - | Prompt text |
| state | text | N | check: draft, approved, active, retired | State |
| approved_by | uuid | Y | FK users | Approver |

**templates** (module M016; scope: tenant or platform) - Templates for generated PDFs and for notices.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| kind | text | N | check: pdf, notice | Type |
| name | text | N | - | Name |
| body | text | N | - | Template text |
| language | text | N | default en | Language |

**engines** (module M006; scope: platform-wide) - Text-recognition and other engines available.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| kind | text | N | - | ocr, scanner, converter |
| name | text | N | - | Engine name |
| offline | boolean | N | - | Runs without outside calls |
| config_ref | text | Y | - | Reference to settings |
| enabled | boolean | N | - | Switched on |

**storage_backends** (module M003; scope: tenant) - Storage chosen for a deployment or tenant.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| kind | text | N | check: s3, minio, nfs, local, azure, gcs | Backend type |
| location_ref | text | N | - | Bucket or path reference |
| check_status | text | N | - | Result of the start-up connection check |
| checked_at | timestamptz | Y | - | Time of last check |

**webhook_endpoints** (module M015; scope: tenant) - Registered webhook addresses.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| url | text | N | - | Receiver address |
| events | jsonb | N | - | Subscribed events |
| secret_ref | text | N | - | Signing secret reference (never shown after creation) |
| retry_policy | jsonb | N | default 5 retries | Number and spacing |
| enabled | boolean | N | - | Active |

### A.M4 AI providers, models, price tables

**ai_providers** (module M022; scope: tenant or platform) - AI providers, cloud and local.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| name | text | N | - | Provider name |
| kind | text | N | check: cloud, local | Where it runs |
| key_ref | text | Y | - | Reference to the provider key |
| enabled | boolean | N | - | Active |
| health | text | Y | - | Last known health |

**ai_models** (module M022; scope: platform-wide) - Models offered through a provider.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| provider_id | uuid | N | FK ai_providers | Provider |
| name | text | N | - | Model name |
| capabilities | jsonb | N | - | Tasks it can do |
| cost_tier | text | N | - | Tier used for routing |
| routing_rank | integer | Y | - | Order in routing and fall-back |

**price_tables** (module M022; scope: platform-wide) - Price of each model for cost figures.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| model_id | uuid | N | FK ai_models | Model |
| input_price | numeric | N | - | Price per unit of input |
| output_price | numeric | N | - | Price per unit of output |
| currency | text | N | default INR | Currency |
| valid_from | timestamptz | N | - | Start of validity |

**golden_sets** (module M022; scope: tenant or platform) - Documents with known correct answers.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| name | text | N | - | Name |
| document_type | text | N | - | Type |
| items | jsonb | N | - | Document references and expected answers |
| last_run | jsonb | Y | - | Last accuracy result |

### A.T1 Documents, versions and stored files

**documents** (module M003; scope: tenant) - A logical document.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| number | text | N | unique per tenant | Business number |
| workspace_id | uuid | Y | FK workspaces | Place in the hierarchy |
| title | text | N | - | Title |
| description | text | Y | - | Description |
| metadata | jsonb | Y | - | Caller metadata and tags |
| status | text | N | check: uploaded, queued, processing, needs_review, completed, failed | Processing status |
| lifecycle_state | text | N | check: draft, in_review, approved, published, archived, deleted | Life-cycle state |
| current_version | integer | N | - | Latest version number |
| published_version | integer | Y | - | Only one published version |
| legal_hold | boolean | N | default false | Blocks any purge |
| deleted_at | timestamptz | Y | - | Move to recycle bin |
| file_hash | text | N | - | Hash for duplicate detection |

**document_versions** (module M003; scope: tenant) - A version of a document.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| document_id | uuid | N | FK documents | Document |
| version | integer | N | unique with document_id | Version number |
| file_id | uuid | N | FK stored_files | Original file |
| source | text | N | - | upload, connector, generated |
| profile_id | uuid | Y | FK profiles | Profile used |
| summary | jsonb | Y | - | Page count, language, scan flag |

**stored_files** (module M003; scope: tenant) - Reference to an object in storage.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| object_key | text | N | - | Key under the tenant prefix |
| kind | text | N | - | original, text, image, searchable_pdf, rendition |
| size_bytes | bigint | N | - | Size |
| checksum | text | N | - | Content hash |
| data_key_ref | text | N | - | Key used to encrypt it |

### A.T2 Jobs, batches, steps, logs

**batches** (module M001; scope: tenant) - A batch of documents sent together.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| document_count | integer | N | - | Files in the batch |
| status | text | N | - | Overall status |
| scheduled_for | timestamptz | Y | - | Chosen run time |
| submitted_by | uuid | N | - | User or application |

**jobs** (module M018; scope: tenant) - A processing job for one document version.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| document_id | uuid | N | FK documents | Document |
| version | integer | N | - | Version processed |
| batch_id | uuid | Y | FK batches | Batch |
| pipeline_version | integer | N | - | Pipeline version used |
| status | text | N | - | queued, running, failed, completed |
| progress | integer | N | default 0 | Percent or steps done |
| failure_reason | text | Y | - | Plain-language reason |
| attempts | integer | N | default 0 | Automatic attempts |
| priority | text | N | - | Lane |

**job_steps** (module M018; scope: tenant) - One step of a job.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| job_id | uuid | N | FK jobs | Job |
| name | text | N | - | Step name |
| order | integer | N | - | Position |
| status | text | N | - | State |
| started_at | timestamptz | Y | - | Start |
| ended_at | timestamptz | Y | - | End |
| attempts | integer | N | - | Attempts of this step |

**job_logs** (module M018; scope: tenant) - Read-only processing log entries.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| job_id | uuid | N | FK jobs | Job |
| step | text | N | - | Step |
| result | text | N | - | Result |
| error | text | Y | - | Error text without document content |
| logged_at | timestamptz | N | - | Time |

### A.T3 Extracted content, structure, results, search index

**extracted_content** (module M005; scope: tenant) - Text, layout and elements per page.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| document_id | uuid | N | FK documents | Document |
| version | integer | N | - | Version |
| page | integer | N | - | Page number |
| blocks | jsonb | N | - | Text blocks with positions |
| elements | jsonb | Y | - | Tables, images, fields, codes |
| ocr_confidence | numeric | Y | - | Page confidence if scanned |

**structure_nodes** (module M008; scope: tenant) - Hierarchy node of a structured document.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| document_id | uuid | N | FK documents | Document |
| version | integer | N | - | Version |
| parent_id | uuid | Y | FK structure_nodes | Parent node |
| number | text | Y | - | Source numbering kept |
| heading | text | N | - | Heading |
| content_refs | jsonb | N | - | Content attached |
| confidence | numeric | Y | - | Confidence and flags |

**ai_results** (module M009; scope: tenant) - Outputs of AI tasks with their source.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| document_id | uuid | N | FK documents | Document |
| version | integer | N | - | Version |
| task | text | N | - | classification, summary, entities, answer, translation |
| output | jsonb | N | - | Result in its schema |
| citations | jsonb | Y | - | Page and section sources |
| prompt_version | integer | N | - | Prompt that produced it |
| model | text | N | - | Model used |

**collections** (module M010; scope: tenant, a table of knowledge collections) - Knowledge collections for search and chat.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| name | text | N | - | Name |
| document_ids | jsonb | N | - | Members |
| access | jsonb | N | - | Who may search it |

**ai_cache** (module M022; scope: tenant) - Cached AI results (tenant-scoped).

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| cache_key | text | N | unique per tenant | Hash of instruction, model and input |
| result | jsonb | N | - | Cached answer |
| expires_at | timestamptz | N | - | End of life |

### A.T4 Reviews, feedback, annotations, approvals

**reviews** (module M012; scope: tenant) - A review of a version.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| document_id | uuid | N | FK documents | Document |
| version | integer | N | - | Version |
| assignee_id | uuid | Y | FK users | Reviewer |
| status | text | N | - | open, submitted, returned, approved |
| changes | jsonb | Y | - | Edits with before and after |

**approvals** (module M012; scope: tenant) - Approval given at a level.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| review_id | uuid | N | FK reviews | Review |
| level | integer | N | - | Approval level |
| approver_id | uuid | N | FK users | Approver |
| decision | text | N | - | approved or returned |
| reason | text | Y | - | Reason when returned |

**feedback_items** (module M014; scope: tenant) - Feedback anchored to a document location.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| document_id | uuid | N | FK documents | Document |
| version | integer | N | - | Version |
| anchor | jsonb | N | - | Section or text selection |
| type | text | N | - | Feedback type |
| text | text | N | - | Comment |
| status | text | N | default pending | Status |
| visibility | text | N | - | Who may see it |
| owner_id | uuid | Y | FK users | Assigned owner |
| due_at | timestamptz | Y | - | Due date |

**feedback_replies** (module M014; scope: tenant) - Replies in a feedback thread.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| feedback_id | uuid | N | FK feedback_items | Item |
| text | text | N | - | Reply |
| author_id | uuid | N | FK users | Author |

**annotations** (module M014; scope: tenant) - Highlights and private notes.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| document_id | uuid | N | FK documents | Document |
| anchor | jsonb | N | - | Location |
| kind | text | N | - | highlight, note, imported |
| private | boolean | N | - | Visible only to the author |

### A.T5 Usage, audit, notifications

**usage_records** (module M024; scope: tenant) - One usage event, counted once.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| metric | text | N | - | documents, pages, ocr_pages, ai_tokens, storage, calls |
| quantity | numeric | N | - | Amount |
| source_ref | text | N | unique with metric | Job and step that produced it |
| occurred_at | timestamptz | N | - | Time |

**usage_statements** (module M024; scope: tenant) - Issued monthly statement.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| number | text | N | unique | Statement number |
| period | text | N | - | Month |
| totals | jsonb | N | - | Totals per metric |
| kind | text | N | - | statement or adjustment |
| issued_at | timestamptz | N | - | Issue time (never changes) |

**audit_events** (module M025; scope: tenant) - Immutable audit record.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| actor | jsonb | N | - | Person or application |
| action | text | N | - | What was done |
| item | jsonb | Y | - | Item affected |
| result | text | N | - | Outcome |
| request_id | text | N | - | Request identifier |
| prev_hash | text | N | - | Hash of the previous record |
| hash | text | N | - | Hash of this record |

**notifications** (module M015; scope: tenant) - Notices to people.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| user_id | uuid | N | FK users | Recipient |
| channel | text | N | - | email, in_app |
| event | text | N | - | Event name |
| body | text | N | - | Notice text |
| state | text | N | - | pending, sent, read |
| digest | text | Y | - | daily or weekly |

**webhook_deliveries** (module M015; scope: tenant) - One delivery attempt of a webhook.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| endpoint_id | uuid | N | FK webhook_endpoints | Endpoint |
| event_id | text | N | - | Event |
| attempt | integer | N | - | Attempt number |
| status | text | N | - | delivered, retrying, failed |
| http_status | integer | Y | - | Response status |
| attempted_at | timestamptz | N | - | Time |

**licences** (module M024; scope: platform-wide) - Licence of an on-premise installation.

| Column | Data type | Null | Key / default | Description |
|---|---|---|---|---|
| installation | text | N | - | Installation name |
| features | jsonb | N | - | Allowed features |
| volume | jsonb | N | - | Allowed volume |
| expires_at | timestamptz | N | - | Expiry |
| signature | text | N | - | Signed licence file reference |


## Appendix B. Estimation drivers

Counts only; no hours or prices. Source: the FRD master. "Requirements" are features and their requirement statements, with the FRD release split (R1 / R2 / R3 and later). "Rules" counts requirement statements that make something a per-tenant setting or configurable.

| Module | Screens (drawn / proposed) | Requirements | Workflows | Rules | Integrations | Tables | Complexity notes |
|---|---|---|---|---|---|---|---|
| M001 Document Ingestion & Intake | 0 / 0 | 9 features (4 / 4 / 1), 42 statements | W1, W2, W35 | 5 | INT-01, INT-05 | 1 | Resumable upload, ingest by reference and connectors; duplicate rules; status by batch |
| M002 Validation, Preflight & Security Scanning | 0 / 0 | 7 features (5 / 1 / 1), 30 statements | W3 | 2 | INT-13 | 0 | Malware scan and quarantine; repair; standards report |
| M003 Document Repository, Versioning & Lifecycle | 2 / 1 | 8 features (6 / 2 / 0), 36 statements | W4, W5 | 2 | INT-04 | 4 | Versions, lifecycle, legal hold, recycle bin, pluggable storage |
| M004 PDF Core Operations (Manipulation Toolkit) | 0 / 0 | 9 features (1 / 7 / 1), 36 statements | W6 | 0 | - | 0 | Many PDF operations; each one a new version; quality limits to agree |
| M005 Content & Layout Extraction (Native PDFs) | 0 / 0 | 9 features (6 / 2 / 1), 37 statements | W7 | 0 | - | 1 | Layout accuracy on real documents; right-to-left and special content later |
| M006 OCR & Scanned Document Processing | 1 / 0 | 8 features (4 / 3 / 1), 37 statements | - | 5 | INT-12, INT-13 | 1 | Engine accuracy on poor scans; GPU option; English only first |
| M007 Tables, Images, Forms & Rich Element Extraction | 0 / 0 | 7 features (0 / 5 / 2), 30 statements | W8 | 1 | - | 0 | Table accuracy on KCHSL samples; charts and handwriting are R3 and later |
| M008 AI Document Structuring | 0 / 0 | 11 features (9 / 1 / 1), 49 statements | W9 | 5 | - | 1 | Hybrid rule and AI; large documents split; review of every result until targets agreed |
| M009 AI Document Understanding & Insights | 0 / 0 | 10 features (0 / 7 / 3), 44 statements | W10 | 0 | - | 1 | Prompt and schema work per task; grounding and citations |
| M010 Semantic Search & Knowledge Base | 0 / 0 | 6 features (0 / 5 / 1), 28 statements | W11 | 2 | - | 1 | Hybrid ranking; permission-aware results; chat over collections |
| M011 Document Comparison & Change Detection | 0 / 0 | 5 features (0 / 2 / 3), 21 statements | W12 | 1 | - | 0 | Structure-aware matching; visual comparison later |
| M012 Human-in-the-Loop Review & Editing | 0 / 0 (stream 3, OI-004) | 8 features (6 / 2 / 0), 38 statements | W13 | 1 | - | 2 | APIs in stream 1; editor screens in stream 3 |
| M013 Publishing & Document Viewer | 0 / 0 (stream 3, OI-004) | 8 features (4 / 3 / 1), 35 statements | W14 | 1 | - | 0 | APIs in stream 1; viewer components in stream 3 |
| M014 Annotation, Feedback & Collaboration | 1 / 0 (user screens in stream 3) | 11 features (7 / 2 / 2), 48 statements | W15 | 1 | - | 3 | APIs in stream 1; console screen drawn (WF-25); user screens in stream 3 |
| M015 Notifications & Events | 1 / 0 | 7 features (3 / 3 / 1), 31 statements | W16 | 4 | INT-07, INT-08, INT-14 | 3 | Signed webhooks with retry; channels; digests |
| M016 Generation, Conversion & Export | 0 / 0 | 5 features (1 / 3 / 1), 22 statements | W17 | 0 | - | 1 | Conversion fidelity; template design ownership open |
| M017 Redaction, Signatures & Compliance | 0 / 0 | 6 features (0 / 4 / 2), 28 statements | W18 | 3 | INT-11 | 0 | Detection accuracy; e-sign providers open; consent controls |
| M018 Workflow & Pipeline Orchestration | 2 / 0 | 8 features (4 / 3 / 1), 36 statements | W19, W20 | 7 | - | 5 | Reliable jobs, retry, priority, custom steps and plug-ins |
| M019 SDKs, APIs & Developer Experience | 2 / 0 | 9 features (6 / 2 / 1), 42 statements | W21, W33 | 4 | INT-01 | 0 | Generated SDKs in two languages; versioning; developer portal |
| M020 Multi-Tenancy & Tenant Management | 3 / 0 | 7 features (3 / 4 / 0), 28 statements | W22, W23 | 4 | - | 4 | Three isolation tiers; keys and region per tenant |
| M021 Identity, Access & Security | 4 / 0 | 8 features (6 / 2 / 0), 34 statements | W24, W25 | 0 | INT-06 | 6 | Identity federation; fine-grained permissions on four levels |
| M022 AI Model Gateway & Prompt Management | 3 / 0 | 9 features (4 / 5 / 0), 37 statements | W26, W27, W34 | 4 | INT-02, INT-03 | 6 | Providers, routing, prompt approval, guardrails, evaluation |
| M023 Administration Console | 4 / 0 | 5 features (3 / 2 / 0), 20 statements | W28 | 2 | - | 0 | Eight drawn console areas; role-aware screens |
| M024 Usage Metering, Quotas & Billing | 2 / 0 | 5 features (1 / 4 / 0), 20 statements | W29, W30 | 0 | INT-10 | 4 | Metering without double count; statements that never change; licences offline |
| M025 Audit, Observability & Analytics | 2 / 0 | 5 features (1 / 4 / 0), 21 statements | W31 | 0 | INT-09 | 1 | Immutable audit with hash chain; analytics summaries; export |
| M026 Deployment, Scalability & Operations | 0 / 0 | 7 features (3 / 3 / 1), 28 statements | W32 | 2 | - | 0 | Four hosting forms; sizing profiles; zero-downtime upgrades; air-gapped updates |
| Total | 27 / 1 | 197 features (87 / 85 / 25), 858 statements | 35 module and integration, 6 end to end | 56 | 14 points | 45 | - |

**Platform items that are not modules**

| Item | Scope |
|---|---|
| Sign-in and rights | Single sign-on, application keys, six standard roles, custom roles, host role mapping (M021) |
| Audit | Immutable audit table with hash chain, search and export (M025) |
| Notifications | Event catalogue, webhooks, e-mail and in-app notices (M015) |
| Deployment | Helm charts, Terraform for AWS, on-premise and air-gapped install guides, sizing profiles (M026) |
| CI/CD | Jenkins pipeline (and GitHub Actions equivalent), image build and scan, migration step |
| Data migration | None assumed (G2-08) |
| Performance testing | Load tests on sample documents to fix the sizing profiles |
| Security testing | Vulnerability assessment and penetration test before go-live (C-10) |
| SDK build | Generated clients, hand-written helpers, packaging and docs for Python and JavaScript/TypeScript |
| Documentation | API reference, developer guides, operator guide, install guide |

**Open decisions that would change the size** G1-01 hosting form · G1-06 AI provider and private model · G1-09 isolation tier · CQ-01 sign-in service · CQ-19 engines and clouds · OI-005 document sources · OI-006 further host applications · C-07 volumes.

## Appendix C. Client questionnaire

Status of each standard question: Answered (answer and source), Assumed (value used, listed in G.5) or Open (raised in G.3).

| ID | Question | Status | Answer or value, and source |
|---|---|---|---|
| Q-HOST-01 | Where should the system be hosted? | Answered | AWS hosted by Deepmindz (Option A) and on-premise (Option B); user decision; Q-008 |
| Q-HOST-02 | Which region? Must data stay in the country? | Answered | Decided by each tenant (Q-007); Mumbai first (CQ-05) |
| Q-HOST-03 | Who pays and who operates? | Assumed | Deepmindz for hosted; the customer for on-premise (C-03) |
| Q-HOST-04 | Internet-reachable or only from the client's network? | Assumed | Internet over HTTPS with optional IP allow-list (FR-166); C-18 |
| Q-HOST-05 | Required images, operating systems, databases? | Assumed | None; Linux containers (C-20) |
| Q-ENV-01 | Which environments? | Assumed | Development, UAT, production (C-12) |
| Q-ENV-02 | May production data be copied to test? | Assumed | No (G2-09) |
| Q-IAM-01 | Identity provider for single sign-on? | Open | CQ-01 (HQ-01) |
| Q-IAM-02 | Password policy, MFA, session time-out? | Assumed | Held by the sign-in service; sessions in §11 |
| Q-IAM-03 | How are users added and removed? | Open | Created on first sign-in by assumption; CQ-01 |
| Q-SEC-01 | Security standards and VAPT? | Assumed | OWASP Top 10; test before go-live (C-10) |
| Q-SEC-02 | Data-protection laws? | Answered | DPDP Act and GDPR deferred (Q-007) |
| Q-SEC-03 | Encryption, key management, audit log access? | Answered | Platform-held keys first (Q-021); audit to A3, A4, A7 (Q-076) |
| Q-INT-01 | Systems to connect? | Answered | §13.2; W33 to W35 |
| Q-INT-02 | Network route to each? | Assumed | Internet HTTPS (C-18) |
| Q-INT-03 | E-mail, SMS, WhatsApp provider? | Answered | E-mail and in-app first (Q-055, CQ-23); provider open (G.3) |
| Q-INT-04 | Data to migrate? | Assumed | None (C-22) |
| Q-VOL-01 | Named and concurrent users? | Open | HQ-02 |
| Q-VOL-02 | Data volumes? | Answered | A few thousand documents a month; 1,000+ pages (Q-004) |
| Q-VOL-03 | Response-time expectations? | Assumed | C-05 |
| Q-AVL-01 | Availability and support hours? | Assumed | C-04, C-21; HQ-03 |
| Q-AVL-02 | RPO, RTO, disaster-recovery site? | Assumed | C-06; Q-079 asks to agree |
| Q-AVL-03 | Retention periods? | Assumed | C-09; CQ-15, CQ-24 open |
| Q-DEV-01 | Where does the source code live? | Assumed | Deepmindz repository (C-13) |
| Q-DEV-02 | CI/CD tool? | Answered | Jenkins; GitHub Actions alternative (user) |
| Q-DEV-03 | Release windows and approval? | Open | HQ-04 |
| Q-OPS-01 | Support model and alert recipients? | Open | HQ-03 |
| Q-OPS-02 | Monitoring tools used? | Answered | Open standard formats first (Q-077); tool named later |
| Q-UX-01 | Brand guidelines? | Answered | Product name, logo, one main colour per tenant (CQ-20) |
| Q-UX-02 | Devices and browsers? | Assumed | C-23 |
| Q-UX-03 | Accessibility guidelines? | Answered | WCAG 2.1 AA (Q-050) |
| Q-UX-04 | Languages? | Answered | English only (Q-006) |

## Appendix D. Linked material

| Material | Path | Used for |
|---|---|---|
| FRD master (JSON) | docs/FRD/PDFIntelligence_FRD.master.json | Module, feature, workflow, wireframe, query numbers |
| FRD (HTML) | docs/FRD/PDFIntelligence_FRD-v1.html | Reading the requirements |
| Wireframes WF-01 to WF-28 | docs/FRD/wireframes | Console screens, §20 |
| Information architecture | docs/FRD/wireframes/ia-v06.html | Console structure for A3 and A4 |
| Customer inputs register | docs/FRD/wireframes/customer-inputs.html | Queries tied to screens |
| Missing screens tracker | docs/FRD/wireframes/missing-screens.html | WF-28 and later screens |
| Workflow pages (per module) | docs/FRD/workflows | W1 to W35, IBW1 to IBW6 |
| Queries for the customer | docs/FRD/PDFIntelligence_Queries_for_KCHSL.xlsx | CQ-01 to CQ-25, Q-001 to Q-079 |
| Source features document | docs/PDF-Intelligence-features | Origin of the requirements |

