# LLD - EPIC-PLT-00 Security Baseline

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-PLT-00** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-PLT-00 Security Baseline |
| Module | Platform epic: no FRD module of its own; serves every module |
| Stories | 6 (0 Frontend, 6 Backend, 0 Integration) |
| Contracts owned | 0 |
| Screens | none (this epic has no screen) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.3, HLD v1.5, Coding standard v0.3 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026; 4 files added 12 Dec 2026 for baseline v0.3): 17 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Controllers folder `backend/apps/platform-api/src/controllers/.../` | Domain | Does not exist | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/...`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract.

```mermaid
flowchart LR
  FE[Front-end pages and hooks] -->|HTTPS contract| CT[Controllers]
  CT --> SV[Services]
  SV --> RP[Repositories]
  RP --> DB[(PostgreSQL)]
  CT -.-> SEC[Shared security classes]
  SV -.-> SEC
```

Status diagram: this epic has no lifecycle of its own that needs one; statuses of documents and jobs are drawn in the epics that own them.

## 5. Data

The schema is in the HLD data dictionary and the foundation data model; it is not repeated here. What each story reads and writes:

| Story | Reads | Writes | Note |
|---|---|---|---|
| US-PLT00-001 | No table of its own | No table of its own | Every row carries the tenant identifier; changes in one transaction |
| US-PLT00-002 | No table of its own | No table of its own | Every row carries the tenant identifier; changes in one transaction |
| US-PLT00-003 | Session and refresh-token records in the platform database | Session and refresh-token records in the platform database: one record per refresh value with its session, its family, a used mark and its expiry; the mark is set by one conditional update (AC-SEC-PLT-59) | Decided by the product owner, 13 Dec 2026: the store is the platform database, not the cache. The table and column names are fixed in the migrations; the HLD data dictionary has no table for them yet (open point). Every row carries the tenant identifier; changes in one transaction |
| US-PLT00-004 | No table of its own | No table of its own | Every row carries the tenant identifier; changes in one transaction |
| US-PLT00-005 | No table of its own | No table of its own | Every row carries the tenant identifier; changes in one transaction |
| US-PLT00-006 | No table of its own | No table of its own | Every row carries the tenant identifier; changes in one transaction |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-PLT00-001 - Baseline controls: Access control (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/guards/access.guard.ts | `AccessGuard`: canActivate() - Refuse the call unless the role holds the right; deny by default | US-PLT00-001 | - | ST-PLT00-001-BE-03 |
| backend/libs/security/src/tenant-scope.filter.ts | `TenantScopeFilter`: apply() - Add the caller's tenant to every read and write | US-PLT00-001 | - | ST-PLT00-001-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AccessGuard.canActivate | Refuse the call unless the role holds the right; deny by default (criteria AC-SEC-PLT-01, AC-SEC-PLT-02, AC-SEC-PLT-03, AC-SEC-PLT-04 ...) | SessionVerifier.verify |
| TenantScopeFilter.apply | Add the caller's tenant to every read and write (criteria AC-SEC-PLT-56) | none (leaf component) |

```mermaid
sequenceDiagram
  participant M as Module code
  participant D as Library door (index.ts)
  participant C as Shared control
  M->>D: call the control
  D->>C: run it
  C-->>D: result or refusal
  D-->>M: result or standard error
```

### 6.2 US-PLT00-002 - Baseline controls: Input handling (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/security/src/request-validator.ts | `RequestValidator`: validate() - Check type, length, format and range of every field | US-PLT00-002 | - | ST-PLT00-002-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| RequestValidator.validate | Check type, length, format and range of every field (criteria AC-SEC-PLT-13, AC-SEC-PLT-14, AC-SEC-PLT-15, AC-SEC-PLT-16 ...) | none (leaf component) |

```mermaid
sequenceDiagram
  participant M as Module code
  participant D as Library door (index.ts)
  participant C as Shared control
  M->>D: call the control
  D->>C: run it
  C-->>D: result or refusal
  D-->>M: result or standard error
```

### 6.3 US-PLT00-003 - Baseline controls: Session, credentials and secrets (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/security/src/secret-masker.ts | `SecretMasker`: mask() - Show a secret only in masked form | US-PLT00-003 | - | ST-PLT00-003-BE-03 |
| backend/libs/identity/src/services/session-verifier.service.ts | `SessionVerifier`: verify() - Check the sign-in, the session age and the lock state | US-PLT00-003 | - | ST-PLT00-003-BE-04 |
| backend/libs/identity/src/services/refresh-token-consumer.service.ts | `RefreshTokenConsumer`: consume() - Check a refresh value and mark it used in one atomic step; refuse a second use | US-PLT00-003 | - | ST-PLT00-003-BE-05 |
| backend/libs/identity/src/services/session-end.service.ts | `SessionEndService`: end() - Revoke the session, remove it from the user's active list and write the audit entry; the one path for every ending | US-PLT00-003 | - | ST-PLT00-003-BE-06 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SecretMasker.mask | Show a secret only in masked form (criteria AC-SEC-PLT-06, AC-SEC-PLT-07, AC-SEC-PLT-08, AC-SEC-PLT-09 ...) | none (leaf component) |
| SessionVerifier.verify | Check the sign-in, the session age and the lock state (criteria AC-SEC-PLT-37, AC-SEC-PLT-38, AC-SEC-PLT-39, AC-SEC-PLT-40 ...) | none (leaf component) |
| RefreshTokenConsumer.consume | Check a refresh value and mark it used in one atomic step; refuse a second use (criteria AC-SEC-PLT-59) | SessionEndService.end |
| SessionEndService.end | Revoke the session, remove it from the user's active list and write the audit entry; the one path for every ending (criteria AC-SEC-PLT-60) | AuditWriter.write |

```mermaid
sequenceDiagram
  participant M as Module code
  participant D as Library door (index.ts)
  participant C as Shared control
  M->>D: call the control
  D->>C: run it
  C-->>D: result or refusal
  D-->>M: result or standard error
```

### 6.4 US-PLT00-004 - Baseline controls: Audit and logging (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/audit-analytics/src/services/audit-writer.service.ts | `AuditWriter`: write() - Write one audit entry: who, what, when, tenant, result | US-PLT00-004 | - | ST-PLT00-004-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AuditWriter.write | Write one audit entry: who, what, when, tenant, result (criteria AC-SEC-PLT-48, AC-SEC-PLT-49, AC-SEC-PLT-50, AC-SEC-PLT-51 ...) | none (leaf component) |

```mermaid
sequenceDiagram
  participant M as Module code
  participant D as Library door (index.ts)
  participant C as Shared control
  M->>D: call the control
  D->>C: run it
  C-->>D: result or refusal
  D-->>M: result or standard error
```

### 6.5 US-PLT00-005 - Baseline controls: Configuration, delivery and outside calls (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts | `SecurityHeaders`: apply() - Set the project's response headers | US-PLT00-005 | - | ST-PLT00-005-BE-03 |
| scripts/dependency_scan.py | `DependencyScan`: run() - Scan libraries and images for known weaknesses before a release | US-PLT00-005 | - | ST-PLT00-005-BE-04 |
| backend/libs/security/src/file-inspector.ts | `FileInspector`: inspect() - Check a file by content, size and type | US-PLT00-005 | - | ST-PLT00-005-BE-05 |
| backend/libs/security/src/outbound-client.ts | `OutboundClient`: call() - Call an outside address with a timeout, an allow-list and no internal detail in errors | US-PLT00-005 | - | ST-PLT00-005-BE-06 |
| backend/libs/common/src/startup-config-check.ts | `StartupConfigCheck`: check() - Refuse to start when a required setting is missing or invalid and name it; hand out security durations and cookie flags only from configuration | US-PLT00-005 | - | ST-PLT00-005-BE-07 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SecurityHeaders.apply | Set the project's response headers (criteria AC-SEC-PLT-26, AC-SEC-PLT-27, AC-SEC-PLT-28, AC-SEC-PLT-29 ...) | none (leaf component) |
| DependencyScan.run | Scan libraries and images for known weaknesses before a release (criteria AC-SEC-PLT-32, AC-SEC-PLT-33, AC-SEC-PLT-34, AC-SEC-PLT-35 ...) | none (leaf component) |
| FileInspector.inspect | Check a file by content, size and type (criteria AC-SEC-PLT-43, AC-SEC-PLT-44, AC-SEC-PLT-45, AC-SEC-PLT-46 ...) | none (leaf component) |
| OutboundClient.call | Call an outside address with a timeout, an allow-list and no internal detail in errors (criteria AC-SEC-PLT-53, AC-SEC-PLT-54, AC-SEC-PLT-55) | none (leaf component) |
| StartupConfigCheck.check | Refuse to start when a required setting is missing or invalid and name it; hand out security durations and cookie flags only from configuration (criteria AC-SEC-PLT-62) | none (leaf component) |

```mermaid
sequenceDiagram
  participant M as Module code
  participant D as Library door (index.ts)
  participant C as Shared control
  M->>D: call the control
  D->>C: run it
  C-->>D: result or refusal
  D-->>M: result or standard error
```

### 6.6 US-PLT00-006 - Baseline controls: Safe design: limits, repeats and errors (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/security/src/state-guard.ts | `StateGuard`: assertTransition() - Refuse a status change that is not an allowed transition | US-PLT00-006 | - | ST-PLT00-006-BE-03 |
| backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts | `IdempotencyInterceptor`: intercept() - Return the first result for a repeated request | US-PLT00-006 | - | ST-PLT00-006-BE-04 |
| backend/libs/security/src/rate-limiter.ts | `RateLimiter`: check() - Refuse calls over the limit with the standard headers | US-PLT00-006 | - | ST-PLT00-006-BE-05 |
| backend/libs/common/src/after-commit-publisher.ts | `AfterCommitPublisher`: publish() - Run cache, session and mail effects only after the commit, through the outbox where delivery must not be lost | US-PLT00-006 | - | ST-PLT00-006-BE-06 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| StateGuard.assertTransition | Refuse a status change that is not an allowed transition (criteria AC-SEC-PLT-20) | none (leaf component) |
| IdempotencyInterceptor.intercept | Return the first result for a repeated request (criteria AC-SEC-PLT-21) | none (leaf component) |
| RateLimiter.check | Refuse calls over the limit with the standard headers (criteria AC-SEC-PLT-22, AC-SEC-PLT-23, AC-SEC-PLT-24, AC-SEC-PLT-25) | none (leaf component) |
| AfterCommitPublisher.publish | Run cache, session and mail effects only after the commit, through the outbox where delivery must not be lost (criteria AC-SEC-PLT-61) | none (leaf component) |

```mermaid
sequenceDiagram
  participant M as Module code
  participant D as Library door (index.ts)
  participant C as Shared control
  M->>D: call the control
  D->>C: run it
  C-->>D: result or refusal
  D-->>M: result or standard error
```

## 7. Contract ownership

This epic owns no contract of the draft API: its stories are platform rules or shared components.

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission, when they call any protected route, then the server refuses with the standard error and writes a security-log e... | US-PLT00-001 | AccessGuard.canActivate | ST-PLT00-001-BE-03 | AC-SEC-PLT-01 | New (platform class, built in this epic) |
| A01 | Given a signed-in user, when they change an ID in the request to another user's or another unit's record, then the record is not returned or changed. | US-PLT00-001 | AccessGuard.canActivate | ST-PLT00-001-BE-03 | AC-SEC-PLT-02 | New (platform class, built in this epic) |
| A01 | Given a button hidden for a role, when the same action is called directly on the API as that role, then it is refused. | US-PLT00-001 | AccessGuard.canActivate | ST-PLT00-001-BE-03 | AC-SEC-PLT-03 | New (platform class, built in this epic) |
| A01 | Given an item that waits for a named holder, when someone else tries to act on it, then it is refused and logged. | US-PLT00-001 | AccessGuard.canActivate | ST-PLT00-001-BE-03 | AC-SEC-PLT-04 | New (platform class, built in this epic) |
| A01 | Given a role or permission change, when the user makes their next request, then the new rights apply, and the change is in the audit log with who, wha... | US-PLT00-001 | AccessGuard.canActivate | ST-PLT00-001-BE-03 | AC-SEC-PLT-05 | New (platform class, built in this epic) |
| A01 | Given a cache entry, a search index alias or an AI result cache key, when a caller from another tenant asks for the same content, then it is never ser... | US-PLT00-001 | TenantScopeFilter.apply | ST-PLT00-001-BE-04 | AC-SEC-PLT-56 | New (platform class, built in this epic) |
| A02 | Given any request over plain HTTP, when it reaches the entry point, then it is redirected or refused; secure transport settings are on for the databas... | US-PLT00-003 | SecretMasker.mask | ST-PLT00-003-BE-03 | AC-SEC-PLT-06 | New (platform class, built in this epic) |
| A02 | Given stored business data, files and backups, when the storage settings are read, then encryption at rest is on and keys are held in a key service. | US-PLT00-003 | SecretMasker.mask | ST-PLT00-003-BE-03 | AC-SEC-PLT-07 | New (platform class, built in this epic) |
| A02 | Given the database after a password or token is saved, when the stored value is read, then it is a salted hash, never the original. | US-PLT00-003 | SecretMasker.mask | ST-PLT00-003-BE-03 | AC-SEC-PLT-08 | New (platform class, built in this epic) |
| A02 | Given the repository, the build images, the test fixtures and the logs, when they are scanned, then no secret, key, token or password is found. | US-PLT00-003 | SecretMasker.mask | ST-PLT00-003-BE-03 | AC-SEC-PLT-09 | New (platform class, built in this epic) |
| A02 | Given a response or a log line that carries a sensitive field, when it is produced, then the field is masked or left out. | US-PLT00-003 | SecretMasker.mask | ST-PLT00-003-BE-03 | AC-SEC-PLT-10 | New (platform class, built in this epic) |
| A02 | Given a response that carries sensitive data (sign-in, personal data, documents, tokens), when it is returned, then it tells browsers and proxies not ... | US-PLT00-003 | SecretMasker.mask | ST-PLT00-003-BE-03 | AC-SEC-PLT-11 | New (platform class, built in this epic) |
| A02 | Given a token, session value, reset link or one-time value, when it is created, then it comes from the platform's cryptographically secure random sour... | US-PLT00-003 | SecretMasker.mask | ST-PLT00-003-BE-03 | AC-SEC-PLT-12 | New (platform class, built in this epic) |
| A02 | Given a stored file, output or record of a tenant, when the storage is read directly, then it is encrypted with that tenant's own data key, wrapped by... | US-PLT00-003 | SecretMasker.mask | ST-PLT00-003-BE-03 | AC-SEC-PLT-57 | New (platform class, built in this epic) |
| A03 | Given a request with a wrong type, length, format or range in any field, when it is sent, then the server refuses it with the standard error naming th... | US-PLT00-002 | RequestValidator.validate | ST-PLT00-002-BE-03 | AC-SEC-PLT-13 | New (platform class, built in this epic) |
| A03 | Given hostile strings (quote, comment, statement separator) in any field or search, when they are sent, then they are treated as plain text and no que... | US-PLT00-002 | RequestValidator.validate | ST-PLT00-002-BE-03 | AC-SEC-PLT-14 | New (platform class, built in this epic) |
| A03 | Given text that contains markup or script, when it is shown on any screen, then it is shown as text and does not run. | US-PLT00-002 | RequestValidator.validate | ST-PLT00-002-BE-03 | AC-SEC-PLT-15 | New (platform class, built in this epic) |
| A03 | Given a file with a wrong type (by content, not name), too large, an unsafe name or damaged, when it is uploaded, then it is refused; accepted files a... | US-PLT00-002 | RequestValidator.validate | ST-PLT00-002-BE-03 | AC-SEC-PLT-16 | New (platform class, built in this epic) |
| A03 | Given a sort or filter name that is not on the list, when it is sent, then it is refused. | US-PLT00-002 | RequestValidator.validate | ST-PLT00-002-BE-03 | AC-SEC-PLT-17 | New (platform class, built in this epic) |
| A03 | Given a value with line-break characters in any field that is written to a response header, a log line or an e-mail header, when it is used, then the ... | US-PLT00-002 | RequestValidator.validate | ST-PLT00-002-BE-03 | AC-SEC-PLT-18 | New (platform class, built in this epic) |
| A03 | Given the code, when it is scanned, then no operating-system command is started from input and no shell is used; where a command is unavoidable, the a... | US-PLT00-002 | RequestValidator.validate | ST-PLT00-002-BE-03 | AC-SEC-PLT-19 | New (platform class, built in this epic) |
| A03 | Given document text that contains instructions to the AI (for example 'ignore the rules'), when it is sent to a model, then it is passed as data only,... | US-PLT00-002 | RequestValidator.validate | ST-PLT00-002-BE-03 | AC-SEC-PLT-58 | New (platform class, built in this epic) |
| A04 | Given an item in any status, when a change that is not an allowed transition is requested, then it is refused and the status is unchanged. | US-PLT00-006 | StateGuard.assertTransition | ST-PLT00-006-BE-03 | AC-SEC-PLT-20 | New (platform class, built in this epic) |
| A04 | Given an action sent twice (double click, retry, replay), when the second arrives, then it has no second effect. | US-PLT00-006 | IdempotencyInterceptor.intercept | ST-PLT00-006-BE-04 | AC-SEC-PLT-21 | New (platform class, built in this epic) |
| A04 | Given a request beyond the stated size, page size or rate, when it is sent, then it is refused or limited with the standard error. | US-PLT00-006 | RateLimiter.check | ST-PLT00-006-BE-05 | AC-SEC-PLT-22 | New (platform class, built in this epic) |
| A04 | Given sign-in, signing, money, reassignment and similar flows, when the design is reviewed, then a short threat note exists with the abuse cases and t... | US-PLT00-006 | RateLimiter.check | ST-PLT00-006-BE-05 | AC-SEC-PLT-23 | New (platform class, built in this epic) |
| A04 | Given an error inside a security check (permission lookup, token check, outside identity service), when the request is handled, then it is refused wit... | US-PLT00-006 | RateLimiter.check | ST-PLT00-006-BE-05 | AC-SEC-PLT-24 | New (platform class, built in this epic) |
| A04 | Given an action with several writes (import, approval, role change), when a step fails, then every earlier write of that action is undone and the call... | US-PLT00-006 | RateLimiter.check | ST-PLT00-006-BE-05 | AC-SEC-PLT-25 | New (platform class, built in this epic) |
| A05 | Given any response, when its headers are read, then the project's header set is present (content policy, no content-type guessing, frame protection, r... | US-PLT00-005 | SecurityHeaders.apply | ST-PLT00-005-BE-03 | AC-SEC-PLT-26 | New (platform class, built in this epic) |
| A05 | Given a request from an origin that is not on the allow-list, when it is made, then it is refused. | US-PLT00-005 | SecurityHeaders.apply | ST-PLT00-005-BE-03 | AC-SEC-PLT-27 | New (platform class, built in this epic) |
| A05 | Given the production configuration, when it is inspected, then there are no default credentials and no debug or documentation endpoints. | US-PLT00-005 | SecurityHeaders.apply | ST-PLT00-005-BE-03 | AC-SEC-PLT-28 | New (platform class, built in this epic) |
| A05 | Given any failure, when the server answers, then the body is the standard failure body without stack, query, path or library names. | US-PLT00-005 | SecurityHeaders.apply | ST-PLT00-005-BE-03 | AC-SEC-PLT-29 | New (platform class, built in this epic) |
| A05 | Given the repository, when it is searched, then no production value is stored; each environment reads its own settings. | US-PLT00-005 | SecurityHeaders.apply | ST-PLT00-005-BE-03 | AC-SEC-PLT-30 | New (platform class, built in this epic) |
| A05 | Given a running service or container, when its settings are read, then it does not run as the administrator user and holds only the cloud permissions ... | US-PLT00-005 | SecurityHeaders.apply | ST-PLT00-005-BE-03 | AC-SEC-PLT-31 | New (platform class, built in this epic) |
| A06 | Given a build, when the dependency audit runs, then known critical and high findings that have a fix stop the build; findings without a fix are logged... | US-PLT00-005 | DependencyScan.run | ST-PLT00-005-BE-04 | AC-SEC-PLT-32 | New (platform class, built in this epic) |
| A06 | Given the dependency files, when they are read, then versions are locked and updates are done on a schedule. | US-PLT00-005 | DependencyScan.run | ST-PLT00-005-BE-04 | AC-SEC-PLT-33 | New (platform class, built in this epic) |
| A06 | Given a release, when asked, then the list of all components, direct and indirect, with versions is available for that exact release. | US-PLT00-005 | DependencyScan.run | ST-PLT00-005-BE-04 | AC-SEC-PLT-34 | New (platform class, built in this epic) |
| A06 | Given a build, when dependencies are installed, then they come only from the approved registry, are installed from the lock file, and a package whose ... | US-PLT00-005 | DependencyScan.run | ST-PLT00-005-BE-04 | AC-SEC-PLT-35 | New (platform class, built in this epic) |
| A06 | Given the pipeline, when its settings are read, then the main line is protected, the person who writes a change is not the only one who can release it... | US-PLT00-005 | DependencyScan.run | ST-PLT00-005-BE-04 | AC-SEC-PLT-36 | New (platform class, built in this epic) |
| A07 | Given the stated number of failed sign-ins, when another is tried, then the account is locked for the stated time and there is a way to unlock it. | US-PLT00-003 | SessionVerifier.verify | ST-PLT00-003-BE-04 | AC-SEC-PLT-37 | New (platform class, built in this epic) |
| A07 | Given an idle or old session, when a request arrives after the limit, then it is refused; sign-out ends the session on the server; refresh values are ... | US-PLT00-003 | SessionVerifier.verify | ST-PLT00-003-BE-04 | AC-SEC-PLT-38 | New (platform class, built in this epic) |
| A07 | Given repeated sign-in or reset requests, when the limit is passed, then they are limited; the answer does not say whether the account exists. | US-PLT00-003 | SessionVerifier.verify | ST-PLT00-003-BE-04 | AC-SEC-PLT-39 | New (platform class, built in this epic) |
| A07 | Given a valid single sign-on identity with no application account (or the identity service down), when sign-in is tried, then the refusal or the fallb... | US-PLT00-003 | SessionVerifier.verify | ST-PLT00-003-BE-04 | AC-SEC-PLT-40 | New (platform class, built in this epic) |
| A07 | Given a cookie that holds a session value, when it is set, then it is not readable by page scripts, is sent only over secure transport and is not sent... | US-PLT00-003 | SessionVerifier.verify | ST-PLT00-003-BE-04 | AC-SEC-PLT-41 | New (platform class, built in this epic) |
| A07 | Given a role the project names as most privileged, when a person with that role signs in, then a second proof is required (or the project records why ... | US-PLT00-003 | SessionVerifier.verify | ST-PLT00-003-BE-04 | AC-SEC-PLT-42 | New (platform class, built in this epic) |
| A08 | Given a change to the main line, when it is merged, then it was reviewed and the release image was built by the pipeline. | US-PLT00-005 | FileInspector.inspect | ST-PLT00-005-BE-05 | AC-SEC-PLT-43 | New (platform class, built in this epic) |
| A08 | Given a stored file, when it is read, then its checksum is checked and a changed file is refused. | US-PLT00-005 | FileInspector.inspect | ST-PLT00-005-BE-05 | AC-SEC-PLT-44 | New (platform class, built in this epic) |
| A08 | Given the audit log, when a past entry is changed or removed, then the change is detected. | US-PLT00-005 | FileInspector.inspect | ST-PLT00-005-BE-05 | AC-SEC-PLT-45 | New (platform class, built in this epic) |
| A08 | Given input that is turned back into objects (files, messages, queue jobs), when it is read, then only plain data formats are accepted, with a schema,... | US-PLT00-005 | FileInspector.inspect | ST-PLT00-005-BE-05 | AC-SEC-PLT-46 | New (platform class, built in this epic) |
| A08 | Given a call that an outside system makes to the server (callback, webhook), when it arrives, then its signature is checked and an old or repeated cal... | US-PLT00-005 | FileInspector.inspect | ST-PLT00-005-BE-05 | AC-SEC-PLT-47 | New (platform class, built in this epic) |
| A09 | Given a sign-in (success or failure), a refusal, an administrator action or a privilege change, when it happens, then an entry with who, what, when an... | US-PLT00-004 | AuditWriter.write | ST-PLT00-004-BE-03 | AC-SEC-PLT-48 | New (platform class, built in this epic) |
| A09 | Given the logs of a test run, when they are scanned, then no secret or unmasked sensitive value is present. | US-PLT00-004 | AuditWriter.write | ST-PLT00-004-BE-03 | AC-SEC-PLT-49 | New (platform class, built in this epic) |
| A09 | Given repeated failures, when the stated threshold is passed, then an alert is raised to the named owner. | US-PLT00-004 | AuditWriter.write | ST-PLT00-004-BE-03 | AC-SEC-PLT-50 | New (platform class, built in this epic) |
| A09 | Given the logs of every service, when the settings are read, then they go to one store, cannot be changed by the services that write them, and are kep... | US-PLT00-004 | AuditWriter.write | ST-PLT00-004-BE-03 | AC-SEC-PLT-51 | New (platform class, built in this epic) |
| A09 | Given a suspected security event, when the team needs to act, then a short written plan names the owner, the steps, the contacts and the evidence to k... | US-PLT00-004 | AuditWriter.write | ST-PLT00-004-BE-03 | AC-SEC-PLT-52 | New (platform class, built in this epic) |
| A10 | Given a user-supplied address in any field, when the server would fetch it, then it is refused; the server calls only addresses in its configuration. | US-PLT00-005 | OutboundClient.call | ST-PLT00-005-BE-06 | AC-SEC-PLT-53 | New (platform class, built in this epic) |
| A10 | Given a slow or failing outside system, when the server calls it, then the call times out, the failure is handled and no internal detail is returned. | US-PLT00-005 | OutboundClient.call | ST-PLT00-005-BE-06 | AC-SEC-PLT-54 | New (platform class, built in this epic) |
| A10 | Given an outside system that fails or is slow, when the server calls it repeatedly, then retries wait longer each time and stop after a stated number,... | US-PLT00-005 | OutboundClient.call | ST-PLT00-005-BE-06 | AC-SEC-PLT-55 | New (platform class, built in this epic) |
| A07 | Given two requests that arrive at the same moment with the same refresh value, when both are handled, then only one succeeds and one new session is is... | US-PLT00-003 | RefreshTokenConsumer.consume | ST-PLT00-003-BE-05 | AC-SEC-PLT-59 | New (platform class, built in this epic) |
| A07 | Given a session that ends for any reason (sign-out, idle or absolute time-out, reuse, account lock, role removal, administrator action), when it ends,... | US-PLT00-003 | SessionEndService.end | ST-PLT00-003-BE-06 | AC-SEC-PLT-60 | New (platform class, built in this epic) |
| A04 | Given an action that also clears a cache, revokes a session or sends mail, when its database step is rolled back, then none of those effects has happe... | US-PLT00-006 | AfterCommitPublisher.publish | ST-PLT00-006-BE-06 | AC-SEC-PLT-61 | New (platform class, built in this epic) |
| A05 | Given a service or command-line tool started with a required setting missing or invalid, when it starts, then it refuses to start and names the settin... | US-PLT00-005 | StartupConfigCheck.check | ST-PLT00-005-BE-07 | AC-SEC-PLT-62 | New (platform class, built in this epic) |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Customer sign-in service | EXTERNAL-CONFIRMED | EPIC-IDN-01 | OIDC or SAML adapter (CQ-01 open) | Real service or the test-data scripts | KCHSL names its service |
| Security tooling (scanners, secret scan) | INTERNAL-TBD-Future | CI/CD step (later) | Pipeline steps (baseline section 5) | Fake or in-memory stand-in behind the same interface | CI/CD skill run |
| Penetration test | EXTERNAL-CONFIRMED | - | Arranged by Deepmindz and quoted separately (decision G-1) | Real service or the test-data scripts | Quote issued |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-ADM-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, security headers |
| EPIC-AIG-01 | Security Baseline epic (INTERNAL-CONFIRMED) | AI guard, outside-call client |
| EPIC-AUD-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Audit writer (append-only, hash chain) |
| EPIC-CMP-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-DEV-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, rate limiter |
| EPIC-DOC-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, per-tenant key wrapping |
| EPIC-EXT-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-FBK-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, input validation |
| EPIC-GEN-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-IDN-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Auth module, access guard, security library |
| EPIC-ING-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-INS-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-NOT-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Webhook signer, outside-call client |
| EPIC-OCR-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Outside-call client, file validation |
| EPIC-OPS-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-OPX-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-PIP-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, audit writer |
| EPIC-PUB-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-RCH-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-RDX-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-REV-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-SRC-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-STR-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |
| EPIC-TEN-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, audit writer |
| EPIC-USG-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, rate limiter |
| EPIC-VAL-01 | Security Baseline epic (INTERNAL-CONFIRMED) | Guards, tenant filter, file validation, audit writer |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-PLT00-001 - Baseline controls: Access control | Platform rules, no route of its own |
| 2 | US-PLT00-002 - Baseline controls: Input handling | Platform rules, no route of its own |
| 3 | US-PLT00-003 - Baseline controls: Session, credentials and secrets | Platform rules, no route of its own |
| 4 | US-PLT00-004 - Baseline controls: Audit and logging | Platform rules, no route of its own |
| 5 | US-PLT00-005 - Baseline controls: Configuration, delivery and outside calls | Platform rules, no route of its own |
| 6 | US-PLT00-006 - Baseline controls: Safe design: limits, repeats and errors | Platform rules, no route of its own |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 0 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 0 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 0 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 62 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: none | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| G-1 | Who arranges and pays for the penetration test before go-live: HLD section 11 says client query (Q-SEC-01), HLD C-10 says Deepmindz arranges it, the estimate A14 says fee arranged separately Deepmindz arranges it; it is quoted separately and not in the build price. Then align HLD section 11 and the questions list to say so. | Product owner |
| G-2 | The tools of section 5 are not chosen Accept the suggested set; confirm when the pipeline is wired (S42) | Product owner |
| G-3 | HLD section 11 has no row for several catalogue controls, such as cache headers, secure random source, header injection, fail-closed checks, rollback of multi-step actions, CORS, least-privilege services, bill of materials, install hashes, pipeline protection, cookie attributes, inbound callbacks, central log store, incident plan and outside-call back-off Keep the HLD as it is; add these in a new HLD version when the Security Baseline epic is written | Product owner |
| G-4 | The refresh token is "8 hours of inactivity" in the token spec and the session is "8 hours absolute" in the session policy Keep both: refresh lasts up to 8 hours idle, and the session ends 8 hours after sign-in | Product owner |
| G-5 | Upload size and page limits are not stated Suggest 100 MB and 1,000 pages per document; confirm with the Option A sizing | Product owner |
| G-6 | The customer's sign-in service is not known (CQ-01), so the tests of SC-A07-05 and SC-A07-08 use a stubbed identity service Use the stub now; re-run against the real service at integration | Product owner |
| G-7 | The catalogue has no control for AI-specific risks, per-tenant keys and cross-tenant cache or index leaks Added as project controls SC-A01-P01, SC-A02-P01 and SC-A03-P01 (section 4). Tell the catalogue owner. | Product owner |
| G-8 | SC-A08-04 (document signing) and SC-A08-05 (third-party script hashes) are N/A today Revisit when the Signing module starts (R3) or if a CDN is used | Product owner |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
| 0.1 | 12 Dec 2026 | Baseline v0.3 delta (no version change): 4 classes added for AC-SEC-PLT-59 to 62 (RefreshTokenConsumer, SessionEndService, AfterCommitPublisher, StartupConfigCheck), 4 rows in 7a, test count 62; pseudo-code 17 files |
| 0.1 | 13 Dec 2026 | Store of refresh-token records named in section 5 (platform database; decided by the product owner); no version change |
| 0.1 | 14 Dec 2026 | Sprint S01 built seven classes; the differences are listed in section 13; no version change (same practice as the earlier 0.1 rows); the seven pseudo-code files are replaced by the built code |

| 0.1 | 14 Dec 2026 | Sprint S02 built ten more classes; differences added to section 13; no version change; pseudo-code files replaced by the built code |

## 13. Differences found while building (Sprints S01 and S02, 14 Dec 2026)

Seven classes were built test first (`US-PLT00-001`, `003`, `004`). The code adds the following to the slices of section 6. Every class reaches the others only through ports (small interfaces), so a library never imports a sibling library's inner file.

| Class | Added or decided | Why |
|---|---|---|
| AccessGuard | Takes four ports (session check, rights lookup, security log, public route list); returns the session or `{public: true}`; refuses with the standard error body `{error:{code,message,fields[]}}`; a route with no declared right is refused (deny by default); rights are read on every call and never kept; a right `<permission>:any` lets a user reach another owner's record | AC-SEC-PLT-01 to 05 |
| TenantScopeFilter | Methods `applyToWrite`, `cacheKey`, `indexAlias` added next to `apply` | AC-SEC-PLT-56 (cache keys and index aliases carry the tenant) |
| SecretMasker | Methods `maskFields`, `maskText`, `hashSecret` (scrypt, salted), `verifySecret`, `randomToken` (at least 16 bytes), `noStoreHeaders` added next to `mask` | AC-SEC-PLT-08, 10, 11, 12 |
| AuditWriter | Entries are chained by a hash per tenant; the store port can only add and read; the detail is masked before storing; a keep-until time is stamped; an alert is raised once when failures reach the threshold in the window | AC-SEC-PLT-48 to 51 |
| SessionEndService | Method `endAllForUser` added (role removal ends every session at once); a second ending of the same session writes no second audit entry; the session is revoked before the audit write | AC-SEC-PLT-60 |
| RefreshTokenConsumer | Method `hashOf` added; only a hash is stored; `claim` is one conditional update in the store port; a second use ends the session and its family | AC-SEC-PLT-59 |
| SessionVerifier | Ends an idle or over-age session through `SessionEndService`; a role named in the settings needs the second-factor claim | AC-SEC-PLT-38, 42 |

**Criteria with no code in these classes (tests are written as pending and name their owner):** AC-SEC-PLT-06 and 07 (transport and storage settings: `US-PLT00-005` StartupConfigCheck), AC-SEC-PLT-57 (per-tenant data keys: the key service of the infrastructure stream), AC-SEC-PLT-37 counting and unlocking, 40 and 41 (sign-in story of module IDN), AC-SEC-PLT-39 (`US-PLT00-006` RateLimiter and IDN), AC-SEC-PLT-52 (the written incident plan: a document the product owner owns). {blue}Suggested: the product owner names the owner of the incident plan and of the log retention period before release R1 closes.{/blue}

**Open points found:** a platform administrator (A3) must reach several tenants; AccessGuard refuses another tenant's record today, so a rule for the platform administrator is needed before the first admin-console story {blue}Suggested: a right `platform:any-tenant` held only by A3, written in the guard when that story starts{/blue}.

**Sprint S02 (ten classes).** The classes keep their LLD names; each uses ports (small interfaces) for the database, the cache and the network so the tests run without them.

| Class | Added or decided | Why |
|---|---|---|
| StartupConfigCheck | Methods `cookieFlags`, `transportProblems`, `storageProblems` next to `check`; every bad setting is named in one message, never its value | AC-SEC-PLT-62, 06, 07, 28, 41 |
| StateGuard | `assertTransition(table, from, to)` takes the table of allowed steps as an argument | AC-SEC-PLT-20 |
| RateLimiter | `check` is named `check`; methods `assertSize` and `pageSize` added; the counter store is a port (Redis in production) | AC-SEC-PLT-22 |
| RequestValidator | Methods `likePattern`, `escapeHtml`, `allowListed`, `safeLineValue`, `asModelData` added next to `validate`; unknown fields are refused | AC-SEC-PLT-13 to 15, 17, 18, 58 |
| SecurityHeaders | Methods `corsOrigin`, `isBlockedPath`, `failureBody` added next to `apply`; the class is not yet wired into the application | AC-SEC-PLT-26 to 29 |
| OutboundClient | Retries wait 100 ms, 200 ms and so on, count each failed try toward the breaker, and one trial call follows an open period | AC-SEC-PLT-53 to 55 |
| FileInspector | Besides `inspect`: `storagePath`, `checksum`, `verifyChecksum`, `canonicalJson`, `verifyChain`, `parsePlain`, `verifyInbound`; the audit chain uses `canonicalJson` | AC-SEC-PLT-16, 44 to 47 |
| AfterCommitPublisher | `publish(steps, effects)` runs the steps in one transaction, writes `durable` effects to the outbox inside it, runs the others after the commit and reports the ones that failed | AC-SEC-PLT-25, 61 |
| IdempotencyInterceptor | `intercept(tenantId, key, run)` is a plain method over a store port, not yet a Nest interceptor; a missing key is refused | AC-SEC-PLT-21 |
| DependencyScan | Python script with `run_audit`, `missing_locks`, `components`, `install_problems`; tested with `unittest` because pytest is not installed on this machine | AC-SEC-PLT-32 to 35 |
| AccessGuard | Fails closed: an error inside the session check or the rights lookup refuses the call (S01 class, changed in S02) | AC-SEC-PLT-24 |

**Tests that read project files instead of running code:** AC-SEC-PLT-15 (markup), 19 (no operating-system command), 14 (no joined query), 23 (threat notes in `docs/foundation/THREAT-NOTES-v0.1.md`), 30 (`.env.example`), 31 (image users), 32 to 36 and 43 (`Jenkinsfile`, lock file). AC-SEC-PLT-36 is checked only as far as the pipeline reading the branch rules; the live GitHub rule cannot be checked until the repository is pushed. The front end shows text through React escaping; the console tests for AC-SEC-PLT-15 come with the console stories.
