# Integration test cases: hand-overs between modules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey for every pair of modules that hand work to each other (the dependency rows of the module checklist and the workflow-to-workflow references of the workflow coverage check). A journey sets up the giving module, triggers the module that needs it, checks the result, and then breaks the hand-over on purpose. Its ID is `TC-IT-<needs>-<gives>-001`; the name used in the checklist is `IT-<needs>-<gives>`. A journey runs only when both modules are built; until then it is a named skip, owner: delivery lead.

Journeys: 68 module pairs. The 26 dependencies on the platform foundation (EPIC-PLT-00) are tested by the security cases of each module (S23) and by the foundation journey in section 3.

## 2. Journeys

| Journey ID | Name | Needs | Gives | Hand-overs | Status in the epic | Integrated chain |
|---|---|---|---|---|---|---|
| TC-IT-PLT-IDN-001 | IT-PLT-IDN | PLT | IDN | Customer sign-in service | EXTERNAL-CONFIRMED | - |
| TC-IT-TEN-USG-001 | IT-TEN-USG | TEN | USG | Plans and quotas (plan chosen at creation) | INTERNAL-CONFIRMED | - |
| TC-IT-TEN-IDN-001 | IT-TEN-IDN | TEN | IDN | Customer sign-in service (first administrator invited by e-mail) | EXTERNAL-CONFIRMED | also inside chain IBW1 |
| TC-IT-IDN-TEN-001 | IT-IDN-TEN | IDN | TEN | Tenant management | INTERNAL-CONFIRMED | also inside chain IBW1 |
| TC-IT-AIG-USG-001 | IT-AIG-USG | AIG | USG | Usage metering (AI cost per tenant) | INTERNAL-CONFIRMED | - |
| TC-IT-PIP-ING-001 | IT-PIP-ING | PIP | ING | Processing modules (steps a pipeline runs) | INTERNAL-CONFIRMED | also inside chain IBW1 |
| TC-IT-PIP-RDX-001 | IT-PIP-RDX | PIP | RDX | Processing modules (steps a pipeline runs) | INTERNAL-CONFIRMED | - |
| TC-IT-ADM-TEN-001 | IT-ADM-TEN | ADM | TEN | Tenant management | INTERNAL-CONFIRMED | - |
| TC-IT-ADM-PIP-001 | IT-ADM-PIP | ADM | PIP | Jobs, usage and audit figures on the dashboards | INTERNAL-TBD-Future | - |
| TC-IT-ADM-USG-001 | IT-ADM-USG | ADM | USG | Jobs, usage and audit figures on the dashboards | INTERNAL-TBD-Future | also inside chain IBW5 |
| TC-IT-ADM-AUD-001 | IT-ADM-AUD | ADM | AUD | Jobs, usage and audit figures on the dashboards | INTERNAL-TBD-Future | also inside chain IBW5 |
| TC-IT-USG-TEN-001 | IT-USG-TEN | USG | TEN | Tenant management | INTERNAL-CONFIRMED | - |
| TC-IT-DEV-IDN-001 | IT-DEV-IDN | DEV | IDN | Identity (application keys and OAuth clients) | INTERNAL-CONFIRMED | - |
| TC-IT-ING-VAL-001 | IT-ING-VAL | ING | VAL | Validation and scanning | INTERNAL-TBD-Future | also inside chain IBW1 |
| TC-IT-VAL-PIP-001 | IT-VAL-PIP | VAL | PIP | Pipeline runner (runs this step) | INTERNAL-CONFIRMED | also inside chain IBW1 |
| TC-IT-OPS-DOC-001 | IT-OPS-DOC | OPS | DOC | Documents (stored files and versions) | INTERNAL-CONFIRMED | - |
| TC-IT-OPS-PIP-001 | IT-OPS-PIP | OPS | PIP | Pipeline runner (runs this step) | INTERNAL-CONFIRMED | - |
| TC-IT-DOC-ING-001 | IT-DOC-ING | DOC | ING | Ingestion and validation | INTERNAL-CONFIRMED | - |
| TC-IT-DOC-VAL-001 | IT-DOC-VAL | DOC | VAL | Ingestion and validation | INTERNAL-CONFIRMED | - |
| TC-IT-EXT-DOC-001 | IT-EXT-DOC | EXT | DOC | Documents (stored files and versions) | INTERNAL-CONFIRMED | - |
| TC-IT-EXT-PIP-001 | IT-EXT-PIP | EXT | PIP | Pipeline runner (runs this step) | INTERNAL-CONFIRMED | - |
| TC-IT-EXT-OCR-001 | IT-EXT-OCR | EXT | OCR | OCR and engines | INTERNAL-CONFIRMED | - |
| TC-IT-OCR-VAL-001 | IT-OCR-VAL | OCR | VAL | Validation and extraction | INTERNAL-CONFIRMED | - |
| TC-IT-OCR-EXT-001 | IT-OCR-EXT | OCR | EXT | Validation and extraction | INTERNAL-CONFIRMED | - |
| TC-IT-STR-DOC-001 | IT-STR-DOC | STR | DOC | Documents (stored files and versions) | INTERNAL-CONFIRMED | also inside chain IBW4 |
| TC-IT-STR-PIP-001 | IT-STR-PIP | STR | PIP | Pipeline runner (runs this step) | INTERNAL-CONFIRMED | also inside chain IBW1 |
| TC-IT-STR-AIG-001 | IT-STR-AIG | STR | AIG | AI gateway (model calls and prompts) | INTERNAL-CONFIRMED | - |
| TC-IT-STR-EXT-001 | IT-STR-EXT | STR | EXT | Content extraction | INTERNAL-CONFIRMED | also inside chain IBW2 |
| TC-IT-RCH-DOC-001 | IT-RCH-DOC | RCH | DOC | Documents (stored files and versions) | INTERNAL-CONFIRMED | - |
| TC-IT-RCH-PIP-001 | IT-RCH-PIP | RCH | PIP | Pipeline runner (runs this step) | INTERNAL-CONFIRMED | - |
| TC-IT-RCH-EXT-001 | IT-RCH-EXT | RCH | EXT | Content extraction | INTERNAL-CONFIRMED | - |
| TC-IT-INS-DOC-001 | IT-INS-DOC | INS | DOC | Documents (stored files and versions) | INTERNAL-CONFIRMED | - |
| TC-IT-INS-AIG-001 | IT-INS-AIG | INS | AIG | AI gateway (model calls and prompts) | INTERNAL-CONFIRMED | - |
| TC-IT-INS-SRC-001 | IT-INS-SRC | INS | SRC | Search and retrieval | INTERNAL-TBD-Future | - |
| TC-IT-SRC-DOC-001 | IT-SRC-DOC | SRC | DOC | Documents (stored files and versions) | INTERNAL-CONFIRMED | - |
| TC-IT-SRC-AIG-001 | IT-SRC-AIG | SRC | AIG | AI gateway (model calls and prompts) | INTERNAL-CONFIRMED | - |
| TC-IT-CMP-DOC-001 | IT-CMP-DOC | CMP | DOC | Documents (stored files and versions) | INTERNAL-CONFIRMED | also inside chain IBW4 |
| TC-IT-CMP-STR-001 | IT-CMP-STR | CMP | STR | Structuring (structure-aware matching) | INTERNAL-TBD-Future | also inside chain IBW4 |
| TC-IT-REV-DOC-001 | IT-REV-DOC | REV | DOC | Documents (stored files and versions) | INTERNAL-CONFIRMED | - |
| TC-IT-REV-STR-001 | IT-REV-STR | REV | STR | Structuring results to review | INTERNAL-TBD-Future | also inside chain IBW2 |
| TC-IT-PUB-DOC-001 | IT-PUB-DOC | PUB | DOC | Documents (stored files and versions) | INTERNAL-CONFIRMED | - |
| TC-IT-PUB-REV-001 | IT-PUB-REV | PUB | REV | Review and approval | INTERNAL-TBD-Future | also inside chain IBW3 |
| TC-IT-GEN-DOC-001 | IT-GEN-DOC | GEN | DOC | Documents (stored files and versions) | INTERNAL-CONFIRMED | - |
| TC-IT-GEN-PIP-001 | IT-GEN-PIP | GEN | PIP | Pipeline runner (runs this step) | INTERNAL-CONFIRMED | - |
| TC-IT-RDX-DOC-001 | IT-RDX-DOC | RDX | DOC | Documents (stored files and versions) | INTERNAL-CONFIRMED | - |
| TC-IT-RDX-AIG-001 | IT-RDX-AIG | RDX | AIG | AI gateway (model calls and prompts) | INTERNAL-CONFIRMED | - |
| TC-IT-FBK-DOC-001 | IT-FBK-DOC | FBK | DOC | Documents | INTERNAL-CONFIRMED | also inside chain IBW4 |
| TC-IT-FBK-NOT-001 | IT-FBK-NOT | FBK | NOT | Notifications | INTERNAL-TBD-Future | also inside chain IBW3 |
| TC-IT-OPX-ADM-001 | IT-OPX-ADM | OPX | ADM | Platform services that are installed | INTERNAL-CONFIRMED | - |
| TC-IT-AIG-PIP-001 | IT-AIG-PIP | AIG | PIP | Workflow hand-over W34 to W20 | INTERNAL-CONFIRMED | - |
| TC-IT-AUD-PIP-001 | IT-AUD-PIP | AUD | PIP | Workflow hand-over W31 to W20 | INTERNAL-CONFIRMED | - |
| TC-IT-CMP-FBK-001 | IT-CMP-FBK | CMP | FBK | Workflow hand-over W12 to W15 | INTERNAL-CONFIRMED | also inside chain IBW4 |
| TC-IT-DEV-ING-001 | IT-DEV-ING | DEV | ING | Workflow hand-over W33 to W1 | INTERNAL-CONFIRMED | - |
| TC-IT-DEV-NOT-001 | IT-DEV-NOT | DEV | NOT | Workflow hand-over W33 to W16 | INTERNAL-CONFIRMED | - |
| TC-IT-DOC-TEN-001 | IT-DOC-TEN | DOC | TEN | Workflow hand-over W5 to W23 | INTERNAL-CONFIRMED | also inside chain IBW6 |
| TC-IT-EXT-REV-001 | IT-EXT-REV | EXT | REV | Workflow hand-over W7 to W13 | INTERNAL-CONFIRMED | also inside chain IBW2 |
| TC-IT-FBK-CMP-001 | IT-FBK-CMP | FBK | CMP | Workflow hand-over W15 to W12 | INTERNAL-CONFIRMED | also inside chain IBW4 |
| TC-IT-GEN-PUB-001 | IT-GEN-PUB | GEN | PUB | Workflow hand-over W17 to W14 | INTERNAL-CONFIRMED | - |
| TC-IT-INS-ING-001 | IT-INS-ING | INS | ING | Workflow hand-over W10 to W1 | INTERNAL-CONFIRMED | - |
| TC-IT-OPS-ING-001 | IT-OPS-ING | OPS | ING | Workflow hand-over W6 to W1 | INTERNAL-CONFIRMED | - |
| TC-IT-OPS-VAL-001 | IT-OPS-VAL | OPS | VAL | Workflow hand-over W6 to W3 | INTERNAL-CONFIRMED | - |
| TC-IT-PIP-VAL-001 | IT-PIP-VAL | PIP | VAL | Workflow hand-over W20 to W3 | INTERNAL-CONFIRMED | also inside chain IBW1 |
| TC-IT-RCH-REV-001 | IT-RCH-REV | RCH | REV | Workflow hand-over W8 to W13 | INTERNAL-CONFIRMED | - |
| TC-IT-RDX-REV-001 | IT-RDX-REV | RDX | REV | Workflow hand-over W18 to W13 | INTERNAL-CONFIRMED | - |
| TC-IT-REV-PUB-001 | IT-REV-PUB | REV | PUB | Workflow hand-over W13 to W14 | INTERNAL-CONFIRMED | also inside chain IBW3 |
| TC-IT-SRC-ING-001 | IT-SRC-ING | SRC | ING | Workflow hand-over W11 to W1 | INTERNAL-CONFIRMED | - |
| TC-IT-STR-REV-001 | IT-STR-REV | STR | REV | Workflow hand-over W9 to W13 | INTERNAL-CONFIRMED | also inside chain IBW2 |
| TC-IT-TEN-DOC-001 | IT-TEN-DOC | TEN | DOC | Workflow hand-over W23 to W5 | INTERNAL-CONFIRMED | also inside chain IBW6 |

### TC-IT-PLT-IDN-001 - PLT needs IDN

| Item | Value |
|---|---|
| Name | IT-PLT-IDN |
| Epics | EPIC-PLT-00 needs EPIC-IDN-01 |
| Hand-overs | Customer sign-in service: OIDC or SAML adapter (CQ-01 open) |
| Contracts named | none named in the epic |
| Epic status | EXTERNAL-CONFIRMED |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until PLT and IDN are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in IDN: walk the first steps of journey TC-IDN01-001-W01 (Give a user a role) | The data the hand-over needs exists in IDN for tenant alpha. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Trigger in PLT: the screen or call of PLT that uses IDN | PLT asks IDN for what it needs. |
| 3 | System | Hand-over: Customer sign-in service | Interface used as written: OIDC or SAML adapter (CQ-01 open). The answer arrives in the standard envelope. |
| 4 | A4 Tenant administrator | Check in PLT | The result of IDN is visible and usable in PLT; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | IDN is down or slow | PLT shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in IDN | Refused with the standard error; a security-log entry is written in IDN. |

### TC-IT-TEN-USG-001 - TEN needs USG

| Item | Value |
|---|---|
| Name | IT-TEN-USG |
| Epics | EPIC-TEN-01 needs EPIC-USG-01 |
| Hand-overs | Plans and quotas (plan chosen at creation): listPlans (API-USG-01) |
| Contracts named | API-USG-01 |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until TEN and USG are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in USG: walk the first steps of journey TC-USG01-001-W01 (Set a plan and quota for a tenant) | The data the hand-over needs exists in USG for tenant alpha. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Trigger in TEN: journey TC-TEN01-001-W01 (Onboard a tenant) | TEN asks USG for what it needs. |
| 3 | System | Hand-over: Plans and quotas (plan chosen at creation) (API-USG-01) | Interface used as written: listPlans (API-USG-01). The answer arrives in the standard envelope. |
| 4 | A3 Platform administrator | Check in TEN | The result of USG is visible and usable in TEN; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | USG is down or slow | TEN shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in USG | Refused with the standard error; a security-log entry is written in USG. |

### TC-IT-TEN-IDN-001 - TEN needs IDN

| Item | Value |
|---|---|
| Name | IT-TEN-IDN |
| Epics | EPIC-TEN-01 needs EPIC-IDN-01 |
| Hand-overs | Customer sign-in service (first administrator invited by e-mail): Identity adapter; CQ-01 open |
| Contracts named | none named in the epic |
| Epic status | EXTERNAL-CONFIRMED |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until TEN and IDN are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in IDN: walk the first steps of journey TC-IDN01-001-W01 (Give a user a role) | The data the hand-over needs exists in IDN for tenant alpha. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Trigger in TEN: journey TC-TEN01-001-W01 (Onboard a tenant) | TEN asks IDN for what it needs. |
| 3 | System | Hand-over: Customer sign-in service (first administrator invited by e-mail) | Interface used as written: Identity adapter; CQ-01 open. The answer arrives in the standard envelope. |
| 4 | A3 Platform administrator | Check in TEN | The result of IDN is visible and usable in TEN; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | IDN is down or slow | TEN shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in IDN | Refused with the standard error; a security-log entry is written in IDN. |

### TC-IT-IDN-TEN-001 - IDN needs TEN

| Item | Value |
|---|---|
| Name | IT-IDN-TEN |
| Epics | EPIC-IDN-01 needs EPIC-TEN-01 |
| Hand-overs | Tenant management: getCurrentTenant (API-TEN-09) |
| Contracts named | API-TEN-09 |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until IDN and TEN are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in TEN: walk the first steps of journey TC-TEN01-001-W01 (Onboard a tenant) | The data the hand-over needs exists in TEN for tenant alpha. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Trigger in IDN: journey TC-IDN01-001-W01 (Give a user a role) | IDN asks TEN for what it needs. |
| 3 | System | Hand-over: Tenant management (API-TEN-09) | Interface used as written: getCurrentTenant (API-TEN-09). The answer arrives in the standard envelope. |
| 4 | A4 Tenant administrator | Check in IDN | The result of TEN is visible and usable in IDN; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | TEN is down or slow | IDN shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in TEN | Refused with the standard error; a security-log entry is written in TEN. |

### TC-IT-AIG-USG-001 - AIG needs USG

| Item | Value |
|---|---|
| Name | IT-AIG-USG |
| Epics | EPIC-AIG-01 needs EPIC-USG-01 |
| Hand-overs | Usage metering (AI cost per tenant): Usage record per AI call |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until AIG and USG are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in USG: walk the first steps of journey TC-USG01-001-W01 (Set a plan and quota for a tenant) | The data the hand-over needs exists in USG for tenant alpha. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Trigger in AIG: journey TC-AIG01-001-W01 (Add an AI provider and set fall-back) | AIG asks USG for what it needs. |
| 3 | System | Hand-over: Usage metering (AI cost per tenant) | Interface used as written: Usage record per AI call. The answer arrives in the standard envelope. |
| 4 | A3 Platform administrator | Check in AIG | The result of USG is visible and usable in AIG; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | USG is down or slow | AIG shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in USG | Refused with the standard error; a security-log entry is written in USG. |

### TC-IT-PIP-ING-001 - PIP needs ING

| Item | Value |
|---|---|
| Name | IT-PIP-ING |
| Epics | EPIC-PIP-01 needs EPIC-ING-01 |
| Hand-overs | Processing modules (steps a pipeline runs): Step contract in the pipeline library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until PIP and ING are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in ING: walk the first steps of journey TC-ING01-001-W01 (Upload a document and follow its status) | The data the hand-over needs exists in ING for tenant alpha. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Trigger in PIP: journey TC-PIP01-001-W01 (Choose or copy a pipeline) | PIP asks ING for what it needs. |
| 3 | System | Hand-over: Processing modules (steps a pipeline runs) | Interface used as written: Step contract in the pipeline library. The answer arrives in the standard envelope. |
| 4 | A4 Tenant administrator | Check in PIP | The result of ING is visible and usable in PIP; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | ING is down or slow | PIP shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in ING | Refused with the standard error; a security-log entry is written in ING. |

### TC-IT-PIP-RDX-001 - PIP needs RDX

| Item | Value |
|---|---|
| Name | IT-PIP-RDX |
| Epics | EPIC-PIP-01 needs EPIC-RDX-01 |
| Hand-overs | Processing modules (steps a pipeline runs): Step contract in the pipeline library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until PIP and RDX are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in RDX: walk the first steps of journey TC-RDX01-001-W01 (Redact sensitive data) | The data the hand-over needs exists in RDX for tenant alpha. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Trigger in PIP: journey TC-PIP01-001-W01 (Choose or copy a pipeline) | PIP asks RDX for what it needs. |
| 3 | System | Hand-over: Processing modules (steps a pipeline runs) | Interface used as written: Step contract in the pipeline library. The answer arrives in the standard envelope. |
| 4 | A4 Tenant administrator | Check in PIP | The result of RDX is visible and usable in PIP; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | RDX is down or slow | PIP shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in RDX | Refused with the standard error; a security-log entry is written in RDX. |

### TC-IT-ADM-TEN-001 - ADM needs TEN

| Item | Value |
|---|---|
| Name | IT-ADM-TEN |
| Epics | EPIC-ADM-01 needs EPIC-TEN-01 |
| Hand-overs | Tenant management: getCurrentTenant, updateCurrentTenant |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until ADM and TEN are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in TEN: walk the first steps of journey TC-TEN01-001-W01 (Onboard a tenant) | The data the hand-over needs exists in TEN for tenant alpha. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Trigger in ADM: journey TC-ADM01-001-W01 (Check platform health) | ADM asks TEN for what it needs. |
| 3 | System | Hand-over: Tenant management | Interface used as written: getCurrentTenant, updateCurrentTenant. The answer arrives in the standard envelope. |
| 4 | A3 Platform administrator | Check in ADM | The result of TEN is visible and usable in ADM; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | TEN is down or slow | ADM shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in TEN | Refused with the standard error; a security-log entry is written in TEN. |

### TC-IT-ADM-PIP-001 - ADM needs PIP

| Item | Value |
|---|---|
| Name | IT-ADM-PIP |
| Epics | EPIC-ADM-01 needs EPIC-PIP-01 |
| Hand-overs | Jobs, usage and audit figures on the dashboards: Summary reads |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-TBD-Future |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until ADM and PIP are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in PIP: walk the first steps of journey TC-PIP01-002-W01 (Follow and retry a failed job) | The data the hand-over needs exists in PIP for tenant alpha. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Trigger in ADM: journey TC-ADM01-001-W01 (Check platform health) | ADM asks PIP for what it needs. |
| 3 | System | Hand-over: Jobs, usage and audit figures on the dashboards | Interface used as written: Summary reads. The answer arrives in the standard envelope. |
| 4 | A3 Platform administrator | Check in ADM | The result of PIP is visible and usable in ADM; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | PIP is down or slow | ADM shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in PIP | Refused with the standard error; a security-log entry is written in PIP. |
| N4 | Stand-in switched off | Run steps 1 to 4 again with the real PIP; the contract test of the stand-in and of the real module give the same answers. |

### TC-IT-ADM-USG-001 - ADM needs USG

| Item | Value |
|---|---|
| Name | IT-ADM-USG |
| Epics | EPIC-ADM-01 needs EPIC-USG-01 |
| Hand-overs | Jobs, usage and audit figures on the dashboards: Summary reads |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-TBD-Future |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until ADM and USG are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in USG: walk the first steps of journey TC-USG01-001-W01 (Set a plan and quota for a tenant) | The data the hand-over needs exists in USG for tenant alpha. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Trigger in ADM: journey TC-ADM01-001-W01 (Check platform health) | ADM asks USG for what it needs. |
| 3 | System | Hand-over: Jobs, usage and audit figures on the dashboards | Interface used as written: Summary reads. The answer arrives in the standard envelope. |
| 4 | A3 Platform administrator | Check in ADM | The result of USG is visible and usable in ADM; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | USG is down or slow | ADM shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in USG | Refused with the standard error; a security-log entry is written in USG. |
| N4 | Stand-in switched off | Run steps 1 to 4 again with the real USG; the contract test of the stand-in and of the real module give the same answers. |

### TC-IT-ADM-AUD-001 - ADM needs AUD

| Item | Value |
|---|---|
| Name | IT-ADM-AUD |
| Epics | EPIC-ADM-01 needs EPIC-AUD-01 |
| Hand-overs | Jobs, usage and audit figures on the dashboards: Summary reads |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-TBD-Future |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until ADM and AUD are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in AUD: walk the first steps of journey TC-AUD01-001-W01 (Look into an event in the audit trail) | The data the hand-over needs exists in AUD for tenant alpha. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Trigger in ADM: journey TC-ADM01-001-W01 (Check platform health) | ADM asks AUD for what it needs. |
| 3 | System | Hand-over: Jobs, usage and audit figures on the dashboards | Interface used as written: Summary reads. The answer arrives in the standard envelope. |
| 4 | A3 Platform administrator | Check in ADM | The result of AUD is visible and usable in ADM; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | AUD is down or slow | ADM shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in AUD | Refused with the standard error; a security-log entry is written in AUD. |
| N4 | Stand-in switched off | Run steps 1 to 4 again with the real AUD; the contract test of the stand-in and of the real module give the same answers. |

### TC-IT-USG-TEN-001 - USG needs TEN

| Item | Value |
|---|---|
| Name | IT-USG-TEN |
| Epics | EPIC-USG-01 needs EPIC-TEN-01 |
| Hand-overs | Tenant management: Plan on the tenant |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until USG and TEN are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in TEN: walk the first steps of journey TC-TEN01-001-W01 (Onboard a tenant) | The data the hand-over needs exists in TEN for tenant alpha. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Trigger in USG: journey TC-USG01-001-W01 (Set a plan and quota for a tenant) | USG asks TEN for what it needs. |
| 3 | System | Hand-over: Tenant management | Interface used as written: Plan on the tenant. The answer arrives in the standard envelope. |
| 4 | A3 Platform administrator | Check in USG | The result of TEN is visible and usable in USG; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | TEN is down or slow | USG shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in TEN | Refused with the standard error; a security-log entry is written in TEN. |

### TC-IT-DEV-IDN-001 - DEV needs IDN

| Item | Value |
|---|---|
| Name | IT-DEV-IDN |
| Epics | EPIC-DEV-01 needs EPIC-IDN-01 |
| Hand-overs | Identity (application keys and OAuth clients): createApplicationKey (API-ACC-10) |
| Contracts named | API-ACC-10 |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until DEV and IDN are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in IDN: walk the first steps of journey TC-IDN01-002-W01 (Create an application key) | The data the hand-over needs exists in IDN for tenant alpha. |
| 2 | A2 Developer / integrator: alpha.developer@example.test (Developer, tenant-alpha) | Trigger in DEV: journey TC-DEV01-001-W01 (Get started as a developer) | DEV asks IDN for what it needs. |
| 3 | System | Hand-over: Identity (application keys and OAuth clients) (API-ACC-10) | Interface used as written: createApplicationKey (API-ACC-10). The answer arrives in the standard envelope. |
| 4 | A2 Developer / integrator | Check in DEV | The result of IDN is visible and usable in DEV; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | IDN is down or slow | DEV shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in IDN | Refused with the standard error; a security-log entry is written in IDN. |

### TC-IT-ING-VAL-001 - ING needs VAL

| Item | Value |
|---|---|
| Name | IT-ING-VAL |
| Epics | EPIC-ING-01 needs EPIC-VAL-01 |
| Hand-overs | Validation and scanning: Check step before processing |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-TBD-Future |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until ING and VAL are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in VAL: walk the first steps of journey TC-VAL01-001-W01 (Check a file before it is processed) | The data the hand-over needs exists in VAL for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in ING: journey TC-ING01-001-W01 (Upload a document and follow its status) | ING asks VAL for what it needs. |
| 3 | System | Hand-over: Validation and scanning | Interface used as written: Check step before processing. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in ING | The result of VAL is visible and usable in ING; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | VAL is down or slow | ING shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in VAL | Refused with the standard error; a security-log entry is written in VAL. |
| N4 | Stand-in switched off | Run steps 1 to 4 again with the real VAL; the contract test of the stand-in and of the real module give the same answers. |

### TC-IT-VAL-PIP-001 - VAL needs PIP

| Item | Value |
|---|---|
| Name | IT-VAL-PIP |
| Epics | EPIC-VAL-01 needs EPIC-PIP-01 |
| Hand-overs | Pipeline runner (runs this step): Step contract in the pipeline library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until VAL and PIP are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in PIP: walk the first steps of journey TC-PIP01-001-W01 (Choose or copy a pipeline) | The data the hand-over needs exists in PIP for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in VAL: journey TC-VAL01-001-W01 (Check a file before it is processed) | VAL asks PIP for what it needs. |
| 3 | System | Hand-over: Pipeline runner (runs this step) | Interface used as written: Step contract in the pipeline library. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in VAL | The result of PIP is visible and usable in VAL; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | PIP is down or slow | VAL shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in PIP | Refused with the standard error; a security-log entry is written in PIP. |

### TC-IT-OPS-DOC-001 - OPS needs DOC

| Item | Value |
|---|---|
| Name | IT-OPS-DOC |
| Epics | EPIC-OPS-01 needs EPIC-DOC-01 |
| Hand-overs | Documents (stored files and versions): Document and version references |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until OPS and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in DOC: walk the first steps of journey TC-DOC01-001-W01 (Add a new version of a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in OPS: journey TC-OPS01-001-W01 (Merge, split or reorder pages) | OPS asks DOC for what it needs. |
| 3 | System | Hand-over: Documents (stored files and versions) | Interface used as written: Document and version references. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in OPS | The result of DOC is visible and usable in OPS; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | OPS shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

### TC-IT-OPS-PIP-001 - OPS needs PIP

| Item | Value |
|---|---|
| Name | IT-OPS-PIP |
| Epics | EPIC-OPS-01 needs EPIC-PIP-01 |
| Hand-overs | Pipeline runner (runs this step): Step contract in the pipeline library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until OPS and PIP are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in PIP: walk the first steps of journey TC-PIP01-001-W01 (Choose or copy a pipeline) | The data the hand-over needs exists in PIP for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in OPS: journey TC-OPS01-001-W01 (Merge, split or reorder pages) | OPS asks PIP for what it needs. |
| 3 | System | Hand-over: Pipeline runner (runs this step) | Interface used as written: Step contract in the pipeline library. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in OPS | The result of PIP is visible and usable in OPS; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | PIP is down or slow | OPS shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in PIP | Refused with the standard error; a security-log entry is written in PIP. |

### TC-IT-DOC-ING-001 - DOC needs ING

| Item | Value |
|---|---|
| Name | IT-DOC-ING |
| Epics | EPIC-DOC-01 needs EPIC-ING-01 |
| Hand-overs | Ingestion and validation: createDocument (API-DOC-01) |
| Contracts named | API-DOC-01 |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until DOC and ING are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in ING: walk the first steps of journey TC-ING01-001-W01 (Upload a document and follow its status) | The data the hand-over needs exists in ING for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in DOC: journey TC-DOC01-001-W01 (Add a new version of a document) | DOC asks ING for what it needs. |
| 3 | System | Hand-over: Ingestion and validation (API-DOC-01) | Interface used as written: createDocument (API-DOC-01). The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in DOC | The result of ING is visible and usable in DOC; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | ING is down or slow | DOC shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in ING | Refused with the standard error; a security-log entry is written in ING. |

### TC-IT-DOC-VAL-001 - DOC needs VAL

| Item | Value |
|---|---|
| Name | IT-DOC-VAL |
| Epics | EPIC-DOC-01 needs EPIC-VAL-01 |
| Hand-overs | Ingestion and validation: createDocument (API-DOC-01) |
| Contracts named | API-DOC-01 |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until DOC and VAL are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in VAL: walk the first steps of journey TC-VAL01-001-W01 (Check a file before it is processed) | The data the hand-over needs exists in VAL for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in DOC: journey TC-DOC01-001-W01 (Add a new version of a document) | DOC asks VAL for what it needs. |
| 3 | System | Hand-over: Ingestion and validation (API-DOC-01) | Interface used as written: createDocument (API-DOC-01). The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in DOC | The result of VAL is visible and usable in DOC; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | VAL is down or slow | DOC shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in VAL | Refused with the standard error; a security-log entry is written in VAL. |

### TC-IT-EXT-DOC-001 - EXT needs DOC

| Item | Value |
|---|---|
| Name | IT-EXT-DOC |
| Epics | EPIC-EXT-01 needs EPIC-DOC-01 |
| Hand-overs | Documents (stored files and versions): Document and version references |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until EXT and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in DOC: walk the first steps of journey TC-DOC01-001-W01 (Add a new version of a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in EXT: journey TC-EXT01-001-W01 (Read a typed or scanned document) | EXT asks DOC for what it needs. |
| 3 | System | Hand-over: Documents (stored files and versions) | Interface used as written: Document and version references. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in EXT | The result of DOC is visible and usable in EXT; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | EXT shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

### TC-IT-EXT-PIP-001 - EXT needs PIP

| Item | Value |
|---|---|
| Name | IT-EXT-PIP |
| Epics | EPIC-EXT-01 needs EPIC-PIP-01 |
| Hand-overs | Pipeline runner (runs this step): Step contract in the pipeline library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until EXT and PIP are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in PIP: walk the first steps of journey TC-PIP01-001-W01 (Choose or copy a pipeline) | The data the hand-over needs exists in PIP for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in EXT: journey TC-EXT01-001-W01 (Read a typed or scanned document) | EXT asks PIP for what it needs. |
| 3 | System | Hand-over: Pipeline runner (runs this step) | Interface used as written: Step contract in the pipeline library. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in EXT | The result of PIP is visible and usable in EXT; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | PIP is down or slow | EXT shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in PIP | Refused with the standard error; a security-log entry is written in PIP. |

### TC-IT-EXT-OCR-001 - EXT needs OCR

| Item | Value |
|---|---|
| Name | IT-EXT-OCR |
| Epics | EPIC-EXT-01 needs EPIC-OCR-01 |
| Hand-overs | OCR and engines: Engine port for scanned pages |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until EXT and OCR are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in OCR: create the data the hand-over needs through the interface of OCR | The data the hand-over needs exists in OCR for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in EXT: journey TC-EXT01-001-W01 (Read a typed or scanned document) | EXT asks OCR for what it needs. |
| 3 | System | Hand-over: OCR and engines | Interface used as written: Engine port for scanned pages. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in EXT | The result of OCR is visible and usable in EXT; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | OCR is down or slow | EXT shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in OCR | Refused with the standard error; a security-log entry is written in OCR. |

### TC-IT-OCR-VAL-001 - OCR needs VAL

| Item | Value |
|---|---|
| Name | IT-OCR-VAL |
| Epics | EPIC-OCR-01 needs EPIC-VAL-01 |
| Hand-overs | Validation and extraction: Step contract in the pipeline library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until OCR and VAL are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in VAL: walk the first steps of journey TC-VAL01-001-W01 (Check a file before it is processed) | The data the hand-over needs exists in VAL for tenant alpha. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Trigger in OCR: the screen or call of OCR that uses VAL | OCR asks VAL for what it needs. |
| 3 | System | Hand-over: Validation and extraction | Interface used as written: Step contract in the pipeline library. The answer arrives in the standard envelope. |
| 4 | A4 Tenant administrator | Check in OCR | The result of VAL is visible and usable in OCR; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | VAL is down or slow | OCR shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in VAL | Refused with the standard error; a security-log entry is written in VAL. |

### TC-IT-OCR-EXT-001 - OCR needs EXT

| Item | Value |
|---|---|
| Name | IT-OCR-EXT |
| Epics | EPIC-OCR-01 needs EPIC-EXT-01 |
| Hand-overs | Validation and extraction: Step contract in the pipeline library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until OCR and EXT are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in EXT: walk the first steps of journey TC-EXT01-001-W01 (Read a typed or scanned document) | The data the hand-over needs exists in EXT for tenant alpha. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Trigger in OCR: the screen or call of OCR that uses EXT | OCR asks EXT for what it needs. |
| 3 | System | Hand-over: Validation and extraction | Interface used as written: Step contract in the pipeline library. The answer arrives in the standard envelope. |
| 4 | A4 Tenant administrator | Check in OCR | The result of EXT is visible and usable in OCR; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | EXT is down or slow | OCR shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in EXT | Refused with the standard error; a security-log entry is written in EXT. |

### TC-IT-STR-DOC-001 - STR needs DOC

| Item | Value |
|---|---|
| Name | IT-STR-DOC |
| Epics | EPIC-STR-01 needs EPIC-DOC-01 |
| Hand-overs | Documents (stored files and versions): Document and version references |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until STR and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in DOC: walk the first steps of journey TC-DOC01-001-W01 (Add a new version of a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in STR: journey TC-STR01-001-W01 (Build the structure of a document) | STR asks DOC for what it needs. |
| 3 | System | Hand-over: Documents (stored files and versions) | Interface used as written: Document and version references. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in STR | The result of DOC is visible and usable in STR; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | STR shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

### TC-IT-STR-PIP-001 - STR needs PIP

| Item | Value |
|---|---|
| Name | IT-STR-PIP |
| Epics | EPIC-STR-01 needs EPIC-PIP-01 |
| Hand-overs | Pipeline runner (runs this step): Step contract in the pipeline library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until STR and PIP are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in PIP: walk the first steps of journey TC-PIP01-001-W01 (Choose or copy a pipeline) | The data the hand-over needs exists in PIP for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in STR: journey TC-STR01-001-W01 (Build the structure of a document) | STR asks PIP for what it needs. |
| 3 | System | Hand-over: Pipeline runner (runs this step) | Interface used as written: Step contract in the pipeline library. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in STR | The result of PIP is visible and usable in STR; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | PIP is down or slow | STR shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in PIP | Refused with the standard error; a security-log entry is written in PIP. |

### TC-IT-STR-AIG-001 - STR needs AIG

| Item | Value |
|---|---|
| Name | IT-STR-AIG |
| Epics | EPIC-STR-01 needs EPIC-AIG-01 |
| Hand-overs | AI gateway (model calls and prompts): Model gateway port; prompt library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until STR and AIG are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in AIG: walk the first steps of journey TC-AIG01-001-W01 (Add an AI provider and set fall-back) | The data the hand-over needs exists in AIG for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in STR: journey TC-STR01-001-W01 (Build the structure of a document) | STR asks AIG for what it needs. |
| 3 | System | Hand-over: AI gateway (model calls and prompts) | Interface used as written: Model gateway port; prompt library. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in STR | The result of AIG is visible and usable in STR; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | AIG is down or slow | STR shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in AIG | Refused with the standard error; a security-log entry is written in AIG. |

### TC-IT-STR-EXT-001 - STR needs EXT

| Item | Value |
|---|---|
| Name | IT-STR-EXT |
| Epics | EPIC-STR-01 needs EPIC-EXT-01 |
| Hand-overs | Content extraction: Layout signals |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until STR and EXT are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in EXT: walk the first steps of journey TC-EXT01-001-W01 (Read a typed or scanned document) | The data the hand-over needs exists in EXT for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in STR: journey TC-STR01-001-W01 (Build the structure of a document) | STR asks EXT for what it needs. |
| 3 | System | Hand-over: Content extraction | Interface used as written: Layout signals. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in STR | The result of EXT is visible and usable in STR; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | EXT is down or slow | STR shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in EXT | Refused with the standard error; a security-log entry is written in EXT. |

### TC-IT-RCH-DOC-001 - RCH needs DOC

| Item | Value |
|---|---|
| Name | IT-RCH-DOC |
| Epics | EPIC-RCH-01 needs EPIC-DOC-01 |
| Hand-overs | Documents (stored files and versions): Document and version references |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until RCH and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in DOC: walk the first steps of journey TC-DOC01-001-W01 (Add a new version of a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in RCH: journey TC-RCH01-001-W01 (Extract tables and form fields) | RCH asks DOC for what it needs. |
| 3 | System | Hand-over: Documents (stored files and versions) | Interface used as written: Document and version references. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in RCH | The result of DOC is visible and usable in RCH; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | RCH shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

### TC-IT-RCH-PIP-001 - RCH needs PIP

| Item | Value |
|---|---|
| Name | IT-RCH-PIP |
| Epics | EPIC-RCH-01 needs EPIC-PIP-01 |
| Hand-overs | Pipeline runner (runs this step): Step contract in the pipeline library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until RCH and PIP are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in PIP: walk the first steps of journey TC-PIP01-001-W01 (Choose or copy a pipeline) | The data the hand-over needs exists in PIP for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in RCH: journey TC-RCH01-001-W01 (Extract tables and form fields) | RCH asks PIP for what it needs. |
| 3 | System | Hand-over: Pipeline runner (runs this step) | Interface used as written: Step contract in the pipeline library. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in RCH | The result of PIP is visible and usable in RCH; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | PIP is down or slow | RCH shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in PIP | Refused with the standard error; a security-log entry is written in PIP. |

### TC-IT-RCH-EXT-001 - RCH needs EXT

| Item | Value |
|---|---|
| Name | IT-RCH-EXT |
| Epics | EPIC-RCH-01 needs EPIC-EXT-01 |
| Hand-overs | Content extraction: Page and layout results |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until RCH and EXT are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in EXT: walk the first steps of journey TC-EXT01-001-W01 (Read a typed or scanned document) | The data the hand-over needs exists in EXT for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in RCH: journey TC-RCH01-001-W01 (Extract tables and form fields) | RCH asks EXT for what it needs. |
| 3 | System | Hand-over: Content extraction | Interface used as written: Page and layout results. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in RCH | The result of EXT is visible and usable in RCH; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | EXT is down or slow | RCH shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in EXT | Refused with the standard error; a security-log entry is written in EXT. |

### TC-IT-INS-DOC-001 - INS needs DOC

| Item | Value |
|---|---|
| Name | IT-INS-DOC |
| Epics | EPIC-INS-01 needs EPIC-DOC-01 |
| Hand-overs | Documents (stored files and versions): Document and version references |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until INS and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in DOC: walk the first steps of journey TC-DOC01-001-W01 (Add a new version of a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in INS: journey TC-INS01-001-W01 (Ask a question about a document) | INS asks DOC for what it needs. |
| 3 | System | Hand-over: Documents (stored files and versions) | Interface used as written: Document and version references. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in INS | The result of DOC is visible and usable in INS; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | INS shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

### TC-IT-INS-AIG-001 - INS needs AIG

| Item | Value |
|---|---|
| Name | IT-INS-AIG |
| Epics | EPIC-INS-01 needs EPIC-AIG-01 |
| Hand-overs | AI gateway (model calls and prompts): Model gateway port; prompt library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until INS and AIG are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in AIG: walk the first steps of journey TC-AIG01-003-W01 (Send text to an AI provider and fall back to another) | The data the hand-over needs exists in AIG for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in INS: journey TC-INS01-001-W01 (Ask a question about a document) | INS asks AIG for what it needs. |
| 3 | System | Hand-over: AI gateway (model calls and prompts) | Interface used as written: Model gateway port; prompt library. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in INS | The result of AIG is visible and usable in INS; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | AIG is down or slow | INS shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in AIG | Refused with the standard error; a security-log entry is written in AIG. |

### TC-IT-INS-SRC-001 - INS needs SRC

| Item | Value |
|---|---|
| Name | IT-INS-SRC |
| Epics | EPIC-INS-01 needs EPIC-SRC-01 |
| Hand-overs | Search and retrieval: Retrieval port for grounding |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-TBD-Future |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until INS and SRC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in SRC: walk the first steps of journey TC-SRC01-001-W01 (Search the documents) | The data the hand-over needs exists in SRC for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in INS: journey TC-INS01-001-W01 (Ask a question about a document) | INS asks SRC for what it needs. |
| 3 | System | Hand-over: Search and retrieval | Interface used as written: Retrieval port for grounding. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in INS | The result of SRC is visible and usable in INS; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | SRC is down or slow | INS shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in SRC | Refused with the standard error; a security-log entry is written in SRC. |
| N4 | Stand-in switched off | Run steps 1 to 4 again with the real SRC; the contract test of the stand-in and of the real module give the same answers. |

### TC-IT-SRC-DOC-001 - SRC needs DOC

| Item | Value |
|---|---|
| Name | IT-SRC-DOC |
| Epics | EPIC-SRC-01 needs EPIC-DOC-01 |
| Hand-overs | Documents (stored files and versions): Document and version references |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until SRC and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in DOC: walk the first steps of journey TC-DOC01-001-W01 (Add a new version of a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in SRC: journey TC-SRC01-001-W01 (Search the documents) | SRC asks DOC for what it needs. |
| 3 | System | Hand-over: Documents (stored files and versions) | Interface used as written: Document and version references. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in SRC | The result of DOC is visible and usable in SRC; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | SRC shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

### TC-IT-SRC-AIG-001 - SRC needs AIG

| Item | Value |
|---|---|
| Name | IT-SRC-AIG |
| Epics | EPIC-SRC-01 needs EPIC-AIG-01 |
| Hand-overs | AI gateway (model calls and prompts): Model gateway port; prompt library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until SRC and AIG are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in AIG: walk the first steps of journey TC-AIG01-001-W01 (Add an AI provider and set fall-back) | The data the hand-over needs exists in AIG for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in SRC: journey TC-SRC01-001-W01 (Search the documents) | SRC asks AIG for what it needs. |
| 3 | System | Hand-over: AI gateway (model calls and prompts) | Interface used as written: Model gateway port; prompt library. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in SRC | The result of AIG is visible and usable in SRC; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | AIG is down or slow | SRC shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in AIG | Refused with the standard error; a security-log entry is written in AIG. |

### TC-IT-CMP-DOC-001 - CMP needs DOC

| Item | Value |
|---|---|
| Name | IT-CMP-DOC |
| Epics | EPIC-CMP-01 needs EPIC-DOC-01 |
| Hand-overs | Documents (stored files and versions): Document and version references |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until CMP and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in DOC: walk the first steps of journey TC-DOC01-001-W01 (Add a new version of a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in CMP: journey TC-CMP01-001-W01 (Compare two versions of a document) | CMP asks DOC for what it needs. |
| 3 | System | Hand-over: Documents (stored files and versions) | Interface used as written: Document and version references. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in CMP | The result of DOC is visible and usable in CMP; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | CMP shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

### TC-IT-CMP-STR-001 - CMP needs STR

| Item | Value |
|---|---|
| Name | IT-CMP-STR |
| Epics | EPIC-CMP-01 needs EPIC-STR-01 |
| Hand-overs | Structuring (structure-aware matching): Structured result of each version |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-TBD-Future |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until CMP and STR are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in STR: walk the first steps of journey TC-STR01-001-W01 (Build the structure of a document) | The data the hand-over needs exists in STR for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in CMP: journey TC-CMP01-001-W01 (Compare two versions of a document) | CMP asks STR for what it needs. |
| 3 | System | Hand-over: Structuring (structure-aware matching) | Interface used as written: Structured result of each version. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in CMP | The result of STR is visible and usable in CMP; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | STR is down or slow | CMP shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in STR | Refused with the standard error; a security-log entry is written in STR. |
| N4 | Stand-in switched off | Run steps 1 to 4 again with the real STR; the contract test of the stand-in and of the real module give the same answers. |

### TC-IT-REV-DOC-001 - REV needs DOC

| Item | Value |
|---|---|
| Name | IT-REV-DOC |
| Epics | EPIC-REV-01 needs EPIC-DOC-01 |
| Hand-overs | Documents (stored files and versions): Document and version references |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until REV and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in DOC: walk the first steps of journey TC-DOC01-001-W01 (Add a new version of a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Trigger in REV: journey TC-REV01-001-W01 (Review and approve a structure) | REV asks DOC for what it needs. |
| 3 | System | Hand-over: Documents (stored files and versions) | Interface used as written: Document and version references. The answer arrives in the standard envelope. |
| 4 | A5 Content reviewer / publisher | Check in REV | The result of DOC is visible and usable in REV; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | REV shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

### TC-IT-REV-STR-001 - REV needs STR

| Item | Value |
|---|---|
| Name | IT-REV-STR |
| Epics | EPIC-REV-01 needs EPIC-STR-01 |
| Hand-overs | Structuring results to review: Structured result and confidence |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-TBD-Future |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until REV and STR are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in STR: walk the first steps of journey TC-STR01-001-W01 (Build the structure of a document) | The data the hand-over needs exists in STR for tenant alpha. |
| 2 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Trigger in REV: journey TC-REV01-001-W01 (Review and approve a structure) | REV asks STR for what it needs. |
| 3 | System | Hand-over: Structuring results to review | Interface used as written: Structured result and confidence. The answer arrives in the standard envelope. |
| 4 | A5 Content reviewer / publisher | Check in REV | The result of STR is visible and usable in REV; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | STR is down or slow | REV shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in STR | Refused with the standard error; a security-log entry is written in STR. |
| N4 | Stand-in switched off | Run steps 1 to 4 again with the real STR; the contract test of the stand-in and of the real module give the same answers. |

### TC-IT-PUB-DOC-001 - PUB needs DOC

| Item | Value |
|---|---|
| Name | IT-PUB-DOC |
| Epics | EPIC-PUB-01 needs EPIC-DOC-01 |
| Hand-overs | Documents (stored files and versions): Document and version references |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until PUB and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in DOC: walk the first steps of journey TC-DOC01-001-W01 (Add a new version of a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Trigger in PUB: journey TC-PUB01-001-W01 (Publish a document to readers) | PUB asks DOC for what it needs. |
| 3 | System | Hand-over: Documents (stored files and versions) | Interface used as written: Document and version references. The answer arrives in the standard envelope. |
| 4 | A5 Content reviewer / publisher | Check in PUB | The result of DOC is visible and usable in PUB; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | PUB shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

### TC-IT-PUB-REV-001 - PUB needs REV

| Item | Value |
|---|---|
| Name | IT-PUB-REV |
| Epics | EPIC-PUB-01 needs EPIC-REV-01 |
| Hand-overs | Review and approval: Approved state of a document |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-TBD-Future |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until PUB and REV are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Set-up in REV: walk the first steps of journey TC-REV01-001-W01 (Review and approve a structure) | The data the hand-over needs exists in REV for tenant alpha. |
| 2 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Trigger in PUB: journey TC-PUB01-001-W01 (Publish a document to readers) | PUB asks REV for what it needs. |
| 3 | System | Hand-over: Review and approval | Interface used as written: Approved state of a document. The answer arrives in the standard envelope. |
| 4 | A5 Content reviewer / publisher | Check in PUB | The result of REV is visible and usable in PUB; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | REV is down or slow | PUB shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in REV | Refused with the standard error; a security-log entry is written in REV. |
| N4 | Stand-in switched off | Run steps 1 to 4 again with the real REV; the contract test of the stand-in and of the real module give the same answers. |

### TC-IT-GEN-DOC-001 - GEN needs DOC

| Item | Value |
|---|---|
| Name | IT-GEN-DOC |
| Epics | EPIC-GEN-01 needs EPIC-DOC-01 |
| Hand-overs | Documents (stored files and versions): Document and version references |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until GEN and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in DOC: walk the first steps of journey TC-DOC01-001-W01 (Add a new version of a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in GEN: journey TC-GEN01-001-W01 (Export a result) | GEN asks DOC for what it needs. |
| 3 | System | Hand-over: Documents (stored files and versions) | Interface used as written: Document and version references. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in GEN | The result of DOC is visible and usable in GEN; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | GEN shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

### TC-IT-GEN-PIP-001 - GEN needs PIP

| Item | Value |
|---|---|
| Name | IT-GEN-PIP |
| Epics | EPIC-GEN-01 needs EPIC-PIP-01 |
| Hand-overs | Pipeline runner (runs this step): Step contract in the pipeline library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until GEN and PIP are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in PIP: walk the first steps of journey TC-PIP01-002-W01 (Follow and retry a failed job) | The data the hand-over needs exists in PIP for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in GEN: journey TC-GEN01-001-W01 (Export a result) | GEN asks PIP for what it needs. |
| 3 | System | Hand-over: Pipeline runner (runs this step) | Interface used as written: Step contract in the pipeline library. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in GEN | The result of PIP is visible and usable in GEN; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | PIP is down or slow | GEN shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in PIP | Refused with the standard error; a security-log entry is written in PIP. |

### TC-IT-RDX-DOC-001 - RDX needs DOC

| Item | Value |
|---|---|
| Name | IT-RDX-DOC |
| Epics | EPIC-RDX-01 needs EPIC-DOC-01 |
| Hand-overs | Documents (stored files and versions): Document and version references |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until RDX and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in DOC: walk the first steps of journey TC-DOC01-001-W01 (Add a new version of a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in RDX: journey TC-RDX01-001-W01 (Redact sensitive data) | RDX asks DOC for what it needs. |
| 3 | System | Hand-over: Documents (stored files and versions) | Interface used as written: Document and version references. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in RDX | The result of DOC is visible and usable in RDX; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | RDX shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

### TC-IT-RDX-AIG-001 - RDX needs AIG

| Item | Value |
|---|---|
| Name | IT-RDX-AIG |
| Epics | EPIC-RDX-01 needs EPIC-AIG-01 |
| Hand-overs | AI gateway (model calls and prompts): Model gateway port; prompt library |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until RDX and AIG are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in AIG: walk the first steps of journey TC-AIG01-001-W01 (Add an AI provider and set fall-back) | The data the hand-over needs exists in AIG for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in RDX: journey TC-RDX01-001-W01 (Redact sensitive data) | RDX asks AIG for what it needs. |
| 3 | System | Hand-over: AI gateway (model calls and prompts) | Interface used as written: Model gateway port; prompt library. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in RDX | The result of AIG is visible and usable in RDX; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | AIG is down or slow | RDX shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in AIG | Refused with the standard error; a security-log entry is written in AIG. |

### TC-IT-FBK-DOC-001 - FBK needs DOC

| Item | Value |
|---|---|
| Name | IT-FBK-DOC |
| Epics | EPIC-FBK-01 needs EPIC-DOC-01 |
| Hand-overs | Documents: Document and version references |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until FBK and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in DOC: walk the first steps of journey TC-DOC01-001-W01 (Add a new version of a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Trigger in FBK: journey TC-FBK01-001-W01 (Give feedback and answer it) | FBK asks DOC for what it needs. |
| 3 | System | Hand-over: Documents | Interface used as written: Document and version references. The answer arrives in the standard envelope. |
| 4 | A6 End user / member | Check in FBK | The result of DOC is visible and usable in FBK; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | FBK shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

### TC-IT-FBK-NOT-001 - FBK needs NOT

| Item | Value |
|---|---|
| Name | IT-FBK-NOT |
| Epics | EPIC-FBK-01 needs EPIC-NOT-01 |
| Hand-overs | Notifications: Event on new feedback |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-TBD-Future |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until FBK and NOT are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in NOT: walk the first steps of journey TC-NOT01-001-W01 (Set up a webhook and receive an event) | The data the hand-over needs exists in NOT for tenant alpha. |
| 2 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Trigger in FBK: journey TC-FBK01-001-W01 (Give feedback and answer it) | FBK asks NOT for what it needs. |
| 3 | System | Hand-over: Notifications | Interface used as written: Event on new feedback. The answer arrives in the standard envelope. |
| 4 | A6 End user / member | Check in FBK | The result of NOT is visible and usable in FBK; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | NOT is down or slow | FBK shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in NOT | Refused with the standard error; a security-log entry is written in NOT. |
| N4 | Stand-in switched off | Run steps 1 to 4 again with the real NOT; the contract test of the stand-in and of the real module give the same answers. |

### TC-IT-OPX-ADM-001 - OPX needs ADM

| Item | Value |
|---|---|
| Name | IT-OPX-ADM |
| Epics | EPIC-OPX-01 needs EPIC-ADM-01 |
| Hand-overs | Platform services that are installed: Health and status reads |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until OPX and ADM are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in ADM: walk the first steps of journey TC-ADM01-001-W01 (Check platform health) | The data the hand-over needs exists in ADM for tenant alpha. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Trigger in OPX: journey TC-OPX01-001-W01 (Install and update the platform) | OPX asks ADM for what it needs. |
| 3 | System | Hand-over: Platform services that are installed | Interface used as written: Health and status reads. The answer arrives in the standard envelope. |
| 4 | A3 Platform administrator | Check in OPX | The result of ADM is visible and usable in OPX; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | ADM is down or slow | OPX shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in ADM | Refused with the standard error; a security-log entry is written in ADM. |

### TC-IT-AIG-PIP-001 - AIG needs PIP

| Item | Value |
|---|---|
| Name | IT-AIG-PIP |
| Epics | EPIC-AIG-01 needs EPIC-PIP-01 |
| Hand-overs | Workflow hand-over W34 to W20: A step of workflow W34 continues in workflow W20 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until AIG and PIP are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in PIP: walk the first steps of journey TC-PIP01-002-W01 (Follow and retry a failed job) | The data the hand-over needs exists in PIP for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in AIG: journey TC-AIG01-003-W01 (Send text to an AI provider and fall back to another) | AIG asks PIP for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W34 to W20 | Interface used as written: A step of workflow W34 continues in workflow W20. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in AIG | The result of PIP is visible and usable in AIG; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | PIP is down or slow | AIG shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in PIP | Refused with the standard error; a security-log entry is written in PIP. |

### TC-IT-AUD-PIP-001 - AUD needs PIP

| Item | Value |
|---|---|
| Name | IT-AUD-PIP |
| Epics | EPIC-AUD-01 needs EPIC-PIP-01 |
| Hand-overs | Workflow hand-over W31 to W20: A step of workflow W31 continues in workflow W20 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until AUD and PIP are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in PIP: walk the first steps of journey TC-PIP01-002-W01 (Follow and retry a failed job) | The data the hand-over needs exists in PIP for tenant alpha. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Trigger in AUD: journey TC-AUD01-001-W01 (Look into an event in the audit trail) | AUD asks PIP for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W31 to W20 | Interface used as written: A step of workflow W31 continues in workflow W20. The answer arrives in the standard envelope. |
| 4 | A3 Platform administrator | Check in AUD | The result of PIP is visible and usable in AUD; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | PIP is down or slow | AUD shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in PIP | Refused with the standard error; a security-log entry is written in PIP. |

### TC-IT-CMP-FBK-001 - CMP needs FBK

| Item | Value |
|---|---|
| Name | IT-CMP-FBK |
| Epics | EPIC-CMP-01 needs EPIC-FBK-01 |
| Hand-overs | Workflow hand-over W12 to W15: A step of workflow W12 continues in workflow W15 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until CMP and FBK are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Set-up in FBK: walk the first steps of journey TC-FBK01-001-W01 (Give feedback and answer it) | The data the hand-over needs exists in FBK for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in CMP: journey TC-CMP01-001-W01 (Compare two versions of a document) | CMP asks FBK for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W12 to W15 | Interface used as written: A step of workflow W12 continues in workflow W15. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in CMP | The result of FBK is visible and usable in CMP; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | FBK is down or slow | CMP shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in FBK | Refused with the standard error; a security-log entry is written in FBK. |

### TC-IT-DEV-ING-001 - DEV needs ING

| Item | Value |
|---|---|
| Name | IT-DEV-ING |
| Epics | EPIC-DEV-01 needs EPIC-ING-01 |
| Hand-overs | Workflow hand-over W33 to W1: A step of workflow W33 continues in workflow W1 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until DEV and ING are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in ING: walk the first steps of journey TC-ING01-001-W01 (Upload a document and follow its status) | The data the hand-over needs exists in ING for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in DEV: journey TC-DEV01-002-W01 (The KCHSL portal sends a document and receives the result) | DEV asks ING for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W33 to W1 | Interface used as written: A step of workflow W33 continues in workflow W1. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in DEV | The result of ING is visible and usable in DEV; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | ING is down or slow | DEV shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in ING | Refused with the standard error; a security-log entry is written in ING. |

### TC-IT-DEV-NOT-001 - DEV needs NOT

| Item | Value |
|---|---|
| Name | IT-DEV-NOT |
| Epics | EPIC-DEV-01 needs EPIC-NOT-01 |
| Hand-overs | Workflow hand-over W33 to W16: A step of workflow W33 continues in workflow W16 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3; fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until DEV and NOT are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in NOT: walk the first steps of journey TC-NOT01-001-W01 (Set up a webhook and receive an event) | The data the hand-over needs exists in NOT for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in DEV: journey TC-DEV01-002-W01 (The KCHSL portal sends a document and receives the result) | DEV asks NOT for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W33 to W16 | Interface used as written: A step of workflow W33 continues in workflow W16. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in DEV | The result of NOT is visible and usable in DEV; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | NOT is down or slow | DEV shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in NOT | Refused with the standard error; a security-log entry is written in NOT. |

### TC-IT-DOC-TEN-001 - DOC needs TEN

| Item | Value |
|---|---|
| Name | IT-DOC-TEN |
| Epics | EPIC-DOC-01 needs EPIC-TEN-01 |
| Hand-overs | Workflow hand-over W5 to W23: A step of workflow W5 continues in workflow W23 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until DOC and TEN are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Set-up in TEN: walk the first steps of journey TC-TEN01-002-W01 (Suspend or delete a tenant) | The data the hand-over needs exists in TEN for tenant alpha. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Trigger in DOC: journey TC-DOC01-002-W01 (Delete, restore and purge a document) | DOC asks TEN for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W5 to W23 | Interface used as written: A step of workflow W5 continues in workflow W23. The answer arrives in the standard envelope. |
| 4 | A4 Tenant administrator | Check in DOC | The result of TEN is visible and usable in DOC; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | TEN is down or slow | DOC shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in TEN | Refused with the standard error; a security-log entry is written in TEN. |

### TC-IT-EXT-REV-001 - EXT needs REV

| Item | Value |
|---|---|
| Name | IT-EXT-REV |
| Epics | EPIC-EXT-01 needs EPIC-REV-01 |
| Hand-overs | Workflow hand-over W7 to W13: A step of workflow W7 continues in workflow W13 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until EXT and REV are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Set-up in REV: walk the first steps of journey TC-REV01-001-W01 (Review and approve a structure) | The data the hand-over needs exists in REV for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in EXT: journey TC-EXT01-001-W01 (Read a typed or scanned document) | EXT asks REV for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W7 to W13 | Interface used as written: A step of workflow W7 continues in workflow W13. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in EXT | The result of REV is visible and usable in EXT; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | REV is down or slow | EXT shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in REV | Refused with the standard error; a security-log entry is written in REV. |

### TC-IT-FBK-CMP-001 - FBK needs CMP

| Item | Value |
|---|---|
| Name | IT-FBK-CMP |
| Epics | EPIC-FBK-01 needs EPIC-CMP-01 |
| Hand-overs | Workflow hand-over W15 to W12: A step of workflow W15 continues in workflow W12 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until FBK and CMP are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in CMP: walk the first steps of journey TC-CMP01-001-W01 (Compare two versions of a document) | The data the hand-over needs exists in CMP for tenant alpha. |
| 2 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Trigger in FBK: journey TC-FBK01-001-W01 (Give feedback and answer it) | FBK asks CMP for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W15 to W12 | Interface used as written: A step of workflow W15 continues in workflow W12. The answer arrives in the standard envelope. |
| 4 | A6 End user / member | Check in FBK | The result of CMP is visible and usable in FBK; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | CMP is down or slow | FBK shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in CMP | Refused with the standard error; a security-log entry is written in CMP. |

### TC-IT-GEN-PUB-001 - GEN needs PUB

| Item | Value |
|---|---|
| Name | IT-GEN-PUB |
| Epics | EPIC-GEN-01 needs EPIC-PUB-01 |
| Hand-overs | Workflow hand-over W17 to W14: A step of workflow W17 continues in workflow W14 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until GEN and PUB are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Set-up in PUB: walk the first steps of journey TC-PUB01-001-W01 (Publish a document to readers) | The data the hand-over needs exists in PUB for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in GEN: journey TC-GEN01-001-W01 (Export a result) | GEN asks PUB for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W17 to W14 | Interface used as written: A step of workflow W17 continues in workflow W14. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in GEN | The result of PUB is visible and usable in GEN; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | PUB is down or slow | GEN shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in PUB | Refused with the standard error; a security-log entry is written in PUB. |

### TC-IT-INS-ING-001 - INS needs ING

| Item | Value |
|---|---|
| Name | IT-INS-ING |
| Epics | EPIC-INS-01 needs EPIC-ING-01 |
| Hand-overs | Workflow hand-over W10 to W1: A step of workflow W10 continues in workflow W1 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until INS and ING are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in ING: walk the first steps of journey TC-ING01-001-W01 (Upload a document and follow its status) | The data the hand-over needs exists in ING for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in INS: journey TC-INS01-001-W01 (Ask a question about a document) | INS asks ING for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W10 to W1 | Interface used as written: A step of workflow W10 continues in workflow W1. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in INS | The result of ING is visible and usable in INS; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | ING is down or slow | INS shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in ING | Refused with the standard error; a security-log entry is written in ING. |

### TC-IT-OPS-ING-001 - OPS needs ING

| Item | Value |
|---|---|
| Name | IT-OPS-ING |
| Epics | EPIC-OPS-01 needs EPIC-ING-01 |
| Hand-overs | Workflow hand-over W6 to W1: A step of workflow W6 continues in workflow W1 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until OPS and ING are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in ING: walk the first steps of journey TC-ING01-001-W01 (Upload a document and follow its status) | The data the hand-over needs exists in ING for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in OPS: journey TC-OPS01-001-W01 (Merge, split or reorder pages) | OPS asks ING for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W6 to W1 | Interface used as written: A step of workflow W6 continues in workflow W1. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in OPS | The result of ING is visible and usable in OPS; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | ING is down or slow | OPS shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in ING | Refused with the standard error; a security-log entry is written in ING. |

### TC-IT-OPS-VAL-001 - OPS needs VAL

| Item | Value |
|---|---|
| Name | IT-OPS-VAL |
| Epics | EPIC-OPS-01 needs EPIC-VAL-01 |
| Hand-overs | Workflow hand-over W6 to W3: A step of workflow W6 continues in workflow W3 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until OPS and VAL are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in VAL: walk the first steps of journey TC-VAL01-001-W01 (Check a file before it is processed) | The data the hand-over needs exists in VAL for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in OPS: journey TC-OPS01-001-W01 (Merge, split or reorder pages) | OPS asks VAL for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W6 to W3 | Interface used as written: A step of workflow W6 continues in workflow W3. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in OPS | The result of VAL is visible and usable in OPS; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | VAL is down or slow | OPS shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in VAL | Refused with the standard error; a security-log entry is written in VAL. |

### TC-IT-PIP-VAL-001 - PIP needs VAL

| Item | Value |
|---|---|
| Name | IT-PIP-VAL |
| Epics | EPIC-PIP-01 needs EPIC-VAL-01 |
| Hand-overs | Workflow hand-over W20 to W3: A step of workflow W20 continues in workflow W3 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until PIP and VAL are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in VAL: walk the first steps of journey TC-VAL01-001-W01 (Check a file before it is processed) | The data the hand-over needs exists in VAL for tenant alpha. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Trigger in PIP: journey TC-PIP01-002-W01 (Follow and retry a failed job) | PIP asks VAL for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W20 to W3 | Interface used as written: A step of workflow W20 continues in workflow W3. The answer arrives in the standard envelope. |
| 4 | A4 Tenant administrator | Check in PIP | The result of VAL is visible and usable in PIP; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | VAL is down or slow | PIP shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in VAL | Refused with the standard error; a security-log entry is written in VAL. |

### TC-IT-RCH-REV-001 - RCH needs REV

| Item | Value |
|---|---|
| Name | IT-RCH-REV |
| Epics | EPIC-RCH-01 needs EPIC-REV-01 |
| Hand-overs | Workflow hand-over W8 to W13: A step of workflow W8 continues in workflow W13 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until RCH and REV are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Set-up in REV: walk the first steps of journey TC-REV01-001-W01 (Review and approve a structure) | The data the hand-over needs exists in REV for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in RCH: journey TC-RCH01-001-W01 (Extract tables and form fields) | RCH asks REV for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W8 to W13 | Interface used as written: A step of workflow W8 continues in workflow W13. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in RCH | The result of REV is visible and usable in RCH; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | REV is down or slow | RCH shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in REV | Refused with the standard error; a security-log entry is written in REV. |

### TC-IT-RDX-REV-001 - RDX needs REV

| Item | Value |
|---|---|
| Name | IT-RDX-REV |
| Epics | EPIC-RDX-01 needs EPIC-REV-01 |
| Hand-overs | Workflow hand-over W18 to W13: A step of workflow W18 continues in workflow W13 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until RDX and REV are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Set-up in REV: walk the first steps of journey TC-REV01-001-W01 (Review and approve a structure) | The data the hand-over needs exists in REV for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in RDX: journey TC-RDX01-001-W01 (Redact sensitive data) | RDX asks REV for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W18 to W13 | Interface used as written: A step of workflow W18 continues in workflow W13. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in RDX | The result of REV is visible and usable in RDX; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | REV is down or slow | RDX shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in REV | Refused with the standard error; a security-log entry is written in REV. |

### TC-IT-REV-PUB-001 - REV needs PUB

| Item | Value |
|---|---|
| Name | IT-REV-PUB |
| Epics | EPIC-REV-01 needs EPIC-PUB-01 |
| Hand-overs | Workflow hand-over W13 to W14: A step of workflow W13 continues in workflow W14 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until REV and PUB are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Set-up in PUB: walk the first steps of journey TC-PUB01-001-W01 (Publish a document to readers) | The data the hand-over needs exists in PUB for tenant alpha. |
| 2 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Trigger in REV: journey TC-REV01-001-W01 (Review and approve a structure) | REV asks PUB for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W13 to W14 | Interface used as written: A step of workflow W13 continues in workflow W14. The answer arrives in the standard envelope. |
| 4 | A5 Content reviewer / publisher | Check in REV | The result of PUB is visible and usable in REV; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | PUB is down or slow | REV shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in PUB | Refused with the standard error; a security-log entry is written in PUB. |

### TC-IT-SRC-ING-001 - SRC needs ING

| Item | Value |
|---|---|
| Name | IT-SRC-ING |
| Epics | EPIC-SRC-01 needs EPIC-ING-01 |
| Hand-overs | Workflow hand-over W11 to W1: A step of workflow W11 continues in workflow W1 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until SRC and ING are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | Set-up in ING: walk the first steps of journey TC-ING01-001-W01 (Upload a document and follow its status) | The data the hand-over needs exists in ING for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in SRC: journey TC-SRC01-001-W01 (Search the documents) | SRC asks ING for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W11 to W1 | Interface used as written: A step of workflow W11 continues in workflow W1. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in SRC | The result of ING is visible and usable in SRC; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | ING is down or slow | SRC shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in ING | Refused with the standard error; a security-log entry is written in ING. |

### TC-IT-STR-REV-001 - STR needs REV

| Item | Value |
|---|---|
| Name | IT-STR-REV |
| Epics | EPIC-STR-01 needs EPIC-REV-01 |
| Hand-overs | Workflow hand-over W9 to W13: A step of workflow W9 continues in workflow W13 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until STR and REV are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Set-up in REV: walk the first steps of journey TC-REV01-001-W01 (Review and approve a structure) | The data the hand-over needs exists in REV for tenant alpha. |
| 2 | A1 Consuming application (system):  | Trigger in STR: journey TC-STR01-001-W01 (Build the structure of a document) | STR asks REV for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W9 to W13 | Interface used as written: A step of workflow W9 continues in workflow W13. The answer arrives in the standard envelope. |
| 4 | A1 Consuming application (system) | Check in STR | The result of REV is visible and usable in STR; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | REV is down or slow | STR shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in REV | Refused with the standard error; a security-log entry is written in REV. |

### TC-IT-TEN-DOC-001 - TEN needs DOC

| Item | Value |
|---|---|
| Name | IT-TEN-DOC |
| Epics | EPIC-TEN-01 needs EPIC-DOC-01 |
| Hand-overs | Workflow hand-over W23 to W5: A step of workflow W23 continues in workflow W5 |
| Contracts named | none named in the epic |
| Epic status | INTERNAL-CONFIRMED |
| Data | T1 + T2 + T3 + T5 (sample documents); fresh seed before the run and reset after |
| Evidence | Screenshot or response per step; video of the screen steps |
| Run status | Named skip until TEN and DOC are both built; owner: delivery lead |
| Standby plan | STANDBY-DEP row of the module checklist for this pair |

| Step | Role and demo account | Action | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Set-up in DOC: walk the first steps of journey TC-DOC01-002-W01 (Delete, restore and purge a document) | The data the hand-over needs exists in DOC for tenant alpha. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Trigger in TEN: journey TC-TEN01-002-W01 (Suspend or delete a tenant) | TEN asks DOC for what it needs. |
| 3 | System | Hand-over: Workflow hand-over W23 to W5 | Interface used as written: A step of workflow W23 continues in workflow W5. The answer arrives in the standard envelope. |
| 4 | A3 Platform administrator | Check in TEN | The result of DOC is visible and usable in TEN; an audit entry exists in both modules; nothing of tenant beta is visible. |

| Case | Condition | Expected |
|---|---|---|
| N1 | DOC is down or slow | TEN shows the standard message and its Coming soon or retry state; no stack or internal name; nothing is lost. |
| N2 | Wrong tenant | A tenant beta user cannot see or change tenant alpha records through the hand-over (set T2). |
| N3 | Role not allowed in DOC | Refused with the standard error; a security-log entry is written in DOC. |

## 3. Foundation journey (all modules and the platform foundation)

`TC-IT-ALL-PLT-001` covers the 26 dependencies on EPIC-PLT-00. It runs the security cases of each module (S23) after the foundation classes are built and checks the same guard, tenant filter, audit writer and outside-call client answer in every module. Modules: ADM, AIG, AUD, CMP, DEV, DOC, EXT, FBK, GEN, IDN, ING, INS, NOT, OCR, OPS, OPX, PIP, PUB, RCH, RDX, REV, SRC, STR, TEN, USG, VAL. Run status: named skip until EPIC-PLT-00 is built; owner: delivery lead.

## 4. Open points

1. Steps come from the hand-overs written in the epics and the first workflow journey of each module; exact calls are fixed when both modules are built.
2. The roles are the first role of the workflow used.
3. All journeys are Proposed; none has run.

## 5. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft from the dependency rows and the workflow references. |
