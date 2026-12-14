# LLD - EPIC-IDN-01 Sign-in, users, roles, keys and security settings

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-IDN-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-IDN-01 Sign-in, users, roles, keys and security settings |
| Module | M021 Identity, Access & Security |
| Stories | 15 (6 Frontend, 8 Backend, 1 Integration) |
| Contracts owned | 16 |
| Screens | LGN-01, PADM-07, PADM-08, PADM-09, TADM-07, TADM-08 |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 57 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps; 3 files edited 13 Dec 2026 for the session-end criteria |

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
| Back-end library `backend/libs/identity` | Domain | Exists from the structure scaffold (S14): extend | keep door and module; add services, repositories, errors |
| Front-end feature `frontend/src/features/access` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `FileInspector` - Check a file by content, size and type | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/file-inspector.ts` |
| `IdempotencyInterceptor` - Return the first result for a repeated request | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` |
| `OutboundClient` - Call an outside address with a timeout, an allow-list and no internal detail in errors | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/outbound-client.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| `TenantScopeFilter` - Add the caller's tenant to every read and write | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/tenant-scope.filter.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/identity/` | Domain | Exists (empty, scaffold) | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/identity`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract.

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
| US-IDN01-001 | none directly | none directly | Data comes through the contracts the screen uses |
| US-IDN01-002 | none directly | none directly | Data comes through the contracts the screen uses |
| US-IDN01-003 | none directly | none directly | Data comes through the contracts the screen uses |
| US-IDN01-004 | none directly | none directly | Data comes through the contracts the screen uses |
| US-IDN01-005 | none directly | none directly | Data comes through the contracts the screen uses |
| US-IDN01-006 | none directly | none directly | Data comes through the contracts the screen uses |
| US-IDN01-007 | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | Every row carries the tenant identifier; changes in one transaction |
| US-IDN01-008 | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | Every row carries the tenant identifier; changes in one transaction |
| US-IDN01-009 | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | Every row carries the tenant identifier; changes in one transaction |
| US-IDN01-010 | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | none | Every row carries the tenant identifier; changes in one transaction |
| US-IDN01-011 | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | Every row carries the tenant identifier; changes in one transaction |
| US-IDN01-012 | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | Every row carries the tenant identifier; changes in one transaction |
| US-IDN01-013 | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | Every row carries the tenant identifier; changes in one transaction |
| US-IDN01-014 | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | `users`, `roles`, `role_mappings`, `application_keys`, `sso_connections`, `security_settings` | Every row carries the tenant identifier; changes in one transaction |
| US-IDN01-015 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-IDN01-001 - LGN-01 screen (Frontend)

Contracts: owns none; uses none. Screens: LGN-01.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/access/components/LGN01Page/LGN01Page.tsx | `LGN01Page`: render(), render(), renderRefusal(), maskSecret(), showLockedState() | US-IDN01-001 | none (UI only) | ST-IDN01-001-FE-01 |
| frontend/src/features/access/hooks/useLGN01.ts | `useLGN01`: load(), submit(), reset() | US-IDN01-001 | none | ST-IDN01-001-FE-02 |
| frontend/src/features/access/services/lgn01.service.ts | `LGN01Service`: one method per contract used (none) | US-IDN01-001 | none | ST-IDN01-001-FE-03 |
| frontend/src/features/access/schemas/lgn01.schema.ts | `LGN01Schema`: comfort checks of the fields (the server decides) | US-IDN01-001 | - | ST-IDN01-001-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| LGN01Page.render | Draw the states of the HF page (HF-LGN-01-login.html states: Sign in, Sign-in failed, No access, Stronger sign-in needed, Session ended); show only what the role may see | useLGN01.load |
| LGN01Page.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useLGN01.submit | Check comfort rules, send once, disable the button until the answer, show the result | LGN01Service |

```mermaid
sequenceDiagram
  actor U as User of the console
  participant P as LGN01Page
  participant H as useLGN01
  participant A as LGN01Service
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.2 US-IDN01-002 - Users and Roles screen (Frontend)

Contracts: owns none; uses API-ACC-13, API-ACC-14, API-ACC-01, API-ACC-02, API-ACC-03. Screens: PADM-07.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | `UsersAndRolesPage`: render(), handleUsers(), handleRoles(), handleHostRoleMapping(), handleTenantPicker(), handleCustomRoleRights(), handleUnmappedRoles(), renderRefusal(), maskSecret(), showLockedState(), showSessionEndNotice() | US-IDN01-002 | API-ACC-13, API-ACC-14, API-ACC-01, API-ACC-02, API-ACC-03 | ST-IDN01-002-FE-01, ST-IDN01-002-FE-05 |
| frontend/src/features/access/hooks/useUsersAndRoles.ts | `useUsersAndRoles`: load(), submit(), reset() | US-IDN01-002 | API-ACC-13, API-ACC-14, API-ACC-01, API-ACC-02, API-ACC-03 | ST-IDN01-002-FE-02 |
| frontend/src/features/access/services/usersandroles.service.ts | `UsersAndRolesService`: one method per contract used (getHostRoleMap, setHostRoleMap, listUsers, getUser, setUserRoles) | US-IDN01-002 | API-ACC-13, API-ACC-14, API-ACC-01, API-ACC-02, API-ACC-03 | ST-IDN01-002-FE-03 |
| frontend/src/features/access/schemas/usersandroles.schema.ts | `UsersAndRolesSchema`: comfort checks of the fields (the server decides) | US-IDN01-002 | - | ST-IDN01-002-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| UsersAndRolesPage.render | Draw the states of the HF page (HF-PADM-07-users-and-roles.html states: Users, Platform (own staff), Roles, Edit a custom role, Host role mapping, Add a user); show only what the role may see | useUsersAndRoles.load |
| UsersAndRolesPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| UsersAndRolesPage.showSessionEndNotice | Show in the confirm dialog of Change role and Suspend access that the user's open sessions end immediately (AC-PADM-07-08) | useUsersAndRoles.submit |
| useUsersAndRoles.submit | Check comfort rules, send once, disable the button until the answer, show the result | UsersAndRolesService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as UsersAndRolesPage
  participant H as useUsersAndRoles
  participant A as UsersAndRolesService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.3 US-IDN01-003 - Sign-in and Application Keys screen (Frontend)

Contracts: owns none; uses API-ACC-08, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07. Screens: PADM-08.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | `SignInAndApplicationKeysPage`: render(), handleApplicationKeys(), handleSingleSignIn(), handleLastUsed(), handleApplicationName(), handleMethod(), handleAllowedOperationsAndExpiry(), renderRefusal(), maskSecret(), showLockedState() | US-IDN01-003 | API-ACC-08, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07 | ST-IDN01-003-FE-01 |
| frontend/src/features/access/hooks/useSignInAndApplicationKeys.ts | `useSignInAndApplicationKeys`: load(), submit(), reset() | US-IDN01-003 | API-ACC-08, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07 | ST-IDN01-003-FE-02 |
| frontend/src/features/access/services/signinandapplicationkeys.service.ts | `SignInAndApplicationKeysService`: one method per contract used (listPermissions, listRoles, createRole, updateRole, deleteRole) | US-IDN01-003 | API-ACC-08, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07 | ST-IDN01-003-FE-03 |
| frontend/src/features/access/schemas/signinandapplicationkeys.schema.ts | `SignInAndApplicationKeysSchema`: comfort checks of the fields (the server decides) | US-IDN01-003 | - | ST-IDN01-003-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SignInAndApplicationKeysPage.render | Draw the states of the HF page (HF-PADM-08-sign-in-and-application-keys.html states: Application keys, New key, Key created, Single sign-in, Cancel a key, Expired key); show only what the role may see | useSignInAndApplicationKeys.load |
| SignInAndApplicationKeysPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useSignInAndApplicationKeys.submit | Check comfort rules, send once, disable the button until the answer, show the result | SignInAndApplicationKeysService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as SignInAndApplicationKeysPage
  participant H as useSignInAndApplicationKeys
  participant A as SignInAndApplicationKeysService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.4 US-IDN01-004 - Security Settings screen (Frontend)

Contracts: owns none; uses API-ACC-15, API-ACC-16. Screens: PADM-09.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/access/components/SecuritySettingsPage/SecuritySettingsPage.tsx | `SecuritySettingsPage`: render(), handleEncryption(), handleLinkLifetimes(), handleLinkRules(), handleNetworkAllowList(), handleLockOutWarning(), renderRefusal(), maskSecret(), showLockedState() | US-IDN01-004 | API-ACC-15, API-ACC-16 | ST-IDN01-004-FE-01 |
| frontend/src/features/access/hooks/useSecuritySettings.ts | `useSecuritySettings`: load(), submit(), reset() | US-IDN01-004 | API-ACC-15, API-ACC-16 | ST-IDN01-004-FE-02 |
| frontend/src/features/access/services/securitysettings.service.ts | `SecuritySettingsService`: one method per contract used (getSecuritySettings, updateSecuritySettings) | US-IDN01-004 | API-ACC-15, API-ACC-16 | ST-IDN01-004-FE-03 |
| frontend/src/features/access/schemas/securitysettings.schema.ts | `SecuritySettingsSchema`: comfort checks of the fields (the server decides) | US-IDN01-004 | - | ST-IDN01-004-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SecuritySettingsPage.render | Draw the states of the HF page (HF-PADM-09-security-settings.html states: Settings, Lock-out warning, Rotation in progress, Blocked attempts); show only what the role may see | useSecuritySettings.load |
| SecuritySettingsPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useSecuritySettings.submit | Check comfort rules, send once, disable the button until the answer, show the result | SecuritySettingsService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as SecuritySettingsPage
  participant H as useSecuritySettings
  participant A as SecuritySettingsService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.5 US-IDN01-005 - Users and Roles screen (Frontend)

Contracts: owns none; uses API-ACC-13, API-ACC-14, API-ACC-01, API-ACC-02, API-ACC-03. Screens: TADM-07.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | `UsersAndRolesPage`: render(), handleUsers(), handleRoles(), handleHostRoleMapping(), handleTenantPicker(), handleCustomRoleRights(), handleUnmappedRoles(), renderRefusal(), maskSecret(), showLockedState(), showSessionEndNotice() | US-IDN01-005 | API-ACC-13, API-ACC-14, API-ACC-01, API-ACC-02, API-ACC-03 | ST-IDN01-005-FE-01, ST-IDN01-005-FE-05 |
| frontend/src/features/access/hooks/useUsersAndRoles.ts | `useUsersAndRoles`: load(), submit(), reset() | US-IDN01-005 | API-ACC-13, API-ACC-14, API-ACC-01, API-ACC-02, API-ACC-03 | ST-IDN01-005-FE-02 |
| frontend/src/features/access/services/usersandroles.service.ts | `UsersAndRolesService`: one method per contract used (getHostRoleMap, setHostRoleMap, listUsers, getUser, setUserRoles) | US-IDN01-005 | API-ACC-13, API-ACC-14, API-ACC-01, API-ACC-02, API-ACC-03 | ST-IDN01-005-FE-03 |
| frontend/src/features/access/schemas/usersandroles.schema.ts | `UsersAndRolesSchema`: comfort checks of the fields (the server decides) | US-IDN01-005 | - | ST-IDN01-005-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| UsersAndRolesPage.render | Draw the states of the HF page (HF-TADM-07-users-and-roles.html states: Users, Roles, Edit a custom role, Host role mapping, Add a user, Change a role); show only what the role may see | useUsersAndRoles.load |
| UsersAndRolesPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| UsersAndRolesPage.showSessionEndNotice | Show in the confirm dialog of Change role and Suspend access that the user's open sessions end immediately (AC-TADM-07-05) | useUsersAndRoles.submit |
| useUsersAndRoles.submit | Check comfort rules, send once, disable the button until the answer, show the result | UsersAndRolesService |

```mermaid
sequenceDiagram
  actor U as Tenant administrator
  participant P as UsersAndRolesPage
  participant H as useUsersAndRoles
  participant A as UsersAndRolesService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.6 US-IDN01-006 - Sign-in and Application Keys screen (Frontend)

Contracts: owns none; uses API-ACC-08, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07. Screens: TADM-08.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | `SignInAndApplicationKeysPage`: render(), handleApplicationKeys(), handleSingleSignIn(), handleLastUsed(), handleApplicationName(), handleMethod(), handleAllowedOperationsAndExpiry(), renderRefusal(), maskSecret(), showLockedState() | US-IDN01-006 | API-ACC-08, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07 | ST-IDN01-006-FE-01 |
| frontend/src/features/access/hooks/useSignInAndApplicationKeys.ts | `useSignInAndApplicationKeys`: load(), submit(), reset() | US-IDN01-006 | API-ACC-08, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07 | ST-IDN01-006-FE-02 |
| frontend/src/features/access/services/signinandapplicationkeys.service.ts | `SignInAndApplicationKeysService`: one method per contract used (listPermissions, listRoles, createRole, updateRole, deleteRole) | US-IDN01-006 | API-ACC-08, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07 | ST-IDN01-006-FE-03 |
| frontend/src/features/access/schemas/signinandapplicationkeys.schema.ts | `SignInAndApplicationKeysSchema`: comfort checks of the fields (the server decides) | US-IDN01-006 | - | ST-IDN01-006-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SignInAndApplicationKeysPage.render | Draw the states of the HF page (HF-TADM-08-sign-in-and-application-keys.html states: Application keys, New key, Key created, Single sign-in, Cancel a key, Expired key); show only what the role may see | useSignInAndApplicationKeys.load |
| SignInAndApplicationKeysPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useSignInAndApplicationKeys.submit | Check comfort rules, send once, disable the button until the answer, show the result | SignInAndApplicationKeysService |

```mermaid
sequenceDiagram
  actor U as Tenant administrator
  participant P as SignInAndApplicationKeysPage
  participant H as useSignInAndApplicationKeys
  participant A as SignInAndApplicationKeysService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.7 US-IDN01-007 - Application authentication: server rules (Backend)

Contracts: owns API-ACC-17; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/identity/application-authentication.controller.ts | `ApplicationAuthenticationController`: exchangeCredentials() | US-IDN01-007 | API-ACC-17 | ST-IDN01-007-BE-01 |
| backend/libs/identity/src/services/application-authentication.service.ts | `ApplicationAuthenticationService`: exchangeCredentials() | US-IDN01-007 | API-ACC-17 | ST-IDN01-007-BE-02 |
| backend/libs/identity/src/repositories/application-authentication/contract.ts, database.ts, index.ts | `ApplicationAuthenticationRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-IDN01-007 | - | ST-IDN01-007-BE-03 |
| backend/apps/platform-api/src/dtos/identity/application-authentication.dto.ts | `ApplicationAuthenticationDto`: one request and one response shape per contract | US-IDN01-007 | API-ACC-17 | ST-IDN01-007-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ApplicationAuthenticationService.exchangeCredentials | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ApplicationAuthenticationRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ApplicationAuthenticationController
  participant G as AccessGuard
  participant S as ApplicationAuthenticationService
  participant R as ApplicationAuthenticationRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/access/token
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: exchangeCredentials
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.8 US-IDN01-008 - User identity federation: server rules (Backend)

Contracts: owns API-ACC-18, API-ACC-15, API-ACC-16; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/identity/user-identity-federation.controller.ts | `UserIdentityFederationController`: getCurrentIdentity(), getSecuritySettings(), updateSecuritySettings() | US-IDN01-008 | API-ACC-18, API-ACC-15, API-ACC-16 | ST-IDN01-008-BE-01 |
| backend/libs/identity/src/services/user-identity-federation.service.ts | `UserIdentityFederationService`: getCurrentIdentity(), getSecuritySettings(), updateSecuritySettings() | US-IDN01-008 | API-ACC-18, API-ACC-15, API-ACC-16 | ST-IDN01-008-BE-02 |
| backend/libs/identity/src/repositories/user-identity-federation/contract.ts, database.ts, index.ts | `UserIdentityFederationRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-IDN01-008 | - | ST-IDN01-008-BE-03 |
| backend/apps/platform-api/src/dtos/identity/user-identity-federation.dto.ts | `UserIdentityFederationDto`: one request and one response shape per contract | US-IDN01-008 | API-ACC-18, API-ACC-15, API-ACC-16 | ST-IDN01-008-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| UserIdentityFederationService.getCurrentIdentity | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, UserIdentityFederationRepository.list |
| UserIdentityFederationService.getSecuritySettings | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, UserIdentityFederationRepository.list |
| UserIdentityFederationService.updateSecuritySettings | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, UserIdentityFederationRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as UserIdentityFederationController
  participant G as AccessGuard
  participant S as UserIdentityFederationService
  participant R as UserIdentityFederationRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/access/me
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getCurrentIdentity
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.9 US-IDN01-009 - Role-based access control: server rules (Backend)

Contracts: owns API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07, API-ACC-01, API-ACC-02, API-ACC-03; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/identity/role-based-access-control.controller.ts | `RoleBasedAccessControlController`: listRoles(), createRole(), updateRole(), deleteRole(), listUsers(), getUser(), setUserRoles() | US-IDN01-009 | API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07, API-ACC-01, API-ACC-02, API-ACC-03 | ST-IDN01-009-BE-01 |
| backend/libs/identity/src/services/role-based-access-control.service.ts | `RoleBasedAccessControlService`: listRoles(), createRole(), updateRole(), deleteRole(), listUsers(), getUser(), setUserRoles() | US-IDN01-009 | API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07, API-ACC-01, API-ACC-02, API-ACC-03 | ST-IDN01-009-BE-02, ST-IDN01-009-BE-05 |
| backend/libs/identity/src/repositories/role-based-access-control/contract.ts, database.ts, index.ts | `RoleBasedAccessControlRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-IDN01-009 | - | ST-IDN01-009-BE-03 |
| backend/apps/platform-api/src/dtos/identity/role-based-access-control.dto.ts | `RoleBasedAccessControlDto`: one request and one response shape per contract | US-IDN01-009 | API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07, API-ACC-01, API-ACC-02, API-ACC-03 | ST-IDN01-009-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| RoleBasedAccessControlService.listRoles | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, RoleBasedAccessControlRepository.list |
| RoleBasedAccessControlService.createRole | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, RoleBasedAccessControlRepository.save, AuditWriter.write |
| RoleBasedAccessControlService.updateRole | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, RoleBasedAccessControlRepository.save, AuditWriter.write |
| RoleBasedAccessControlService.deleteRole | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry; after the commit, end the user's open sessions through SessionEndService.end, published by AfterCommitPublisher.publish (AC-SEC-IDN-05) | AccessGuard.canActivate, RequestValidator.validate, RoleBasedAccessControlRepository.save, AuditWriter.write, SessionEndService.end, AfterCommitPublisher.publish |
| RoleBasedAccessControlService.listUsers | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, RoleBasedAccessControlRepository.list |
| RoleBasedAccessControlService.getUser | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, RoleBasedAccessControlRepository.list |
| RoleBasedAccessControlService.setUserRoles | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry; after the commit, end the user's open sessions through SessionEndService.end, published by AfterCommitPublisher.publish (AC-SEC-IDN-05) | AccessGuard.canActivate, RequestValidator.validate, RoleBasedAccessControlRepository.save, AuditWriter.write, SessionEndService.end, AfterCommitPublisher.publish |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as RoleBasedAccessControlController
  participant G as AccessGuard
  participant S as RoleBasedAccessControlService
  participant R as RoleBasedAccessControlRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/access/roles
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listRoles
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.10 US-IDN01-010 - Fine-grained permissions: server rules (Backend)

Contracts: owns API-ACC-08; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/identity/fine-grained-permissions.controller.ts | `FineGrainedPermissionsController`: listPermissions() | US-IDN01-010 | API-ACC-08 | ST-IDN01-010-BE-01 |
| backend/libs/identity/src/services/fine-grained-permissions.service.ts | `FineGrainedPermissionsService`: listPermissions() | US-IDN01-010 | API-ACC-08 | ST-IDN01-010-BE-02 |
| backend/libs/identity/src/repositories/fine-grained-permissions/contract.ts, database.ts, index.ts | `FineGrainedPermissionsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-IDN01-010 | - | ST-IDN01-010-BE-03 |
| backend/apps/platform-api/src/dtos/identity/fine-grained-permissions.dto.ts | `FineGrainedPermissionsDto`: one request and one response shape per contract | US-IDN01-010 | API-ACC-08 | ST-IDN01-010-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| FineGrainedPermissionsService.listPermissions | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, FineGrainedPermissionsRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as FineGrainedPermissionsController
  participant G as AccessGuard
  participant S as FineGrainedPermissionsService
  participant R as FineGrainedPermissionsRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/access/permissions
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listPermissions
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.11 US-IDN01-011 - Map host roles: server rules (Backend)

Contracts: owns API-ACC-13, API-ACC-14; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/identity/map-host-roles.controller.ts | `MapHostRolesController`: getHostRoleMap(), setHostRoleMap() | US-IDN01-011 | API-ACC-13, API-ACC-14 | ST-IDN01-011-BE-01 |
| backend/libs/identity/src/services/map-host-roles.service.ts | `MapHostRolesService`: getHostRoleMap(), setHostRoleMap() | US-IDN01-011 | API-ACC-13, API-ACC-14 | ST-IDN01-011-BE-02 |
| backend/libs/identity/src/repositories/map-host-roles/contract.ts, database.ts, index.ts | `MapHostRolesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-IDN01-011 | - | ST-IDN01-011-BE-03 |
| backend/apps/platform-api/src/dtos/identity/map-host-roles.dto.ts | `MapHostRolesDto`: one request and one response shape per contract | US-IDN01-011 | API-ACC-13, API-ACC-14 | ST-IDN01-011-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| MapHostRolesService.getHostRoleMap | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, MapHostRolesRepository.list |
| MapHostRolesService.setHostRoleMap | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, MapHostRolesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as MapHostRolesController
  participant G as AccessGuard
  participant S as MapHostRolesService
  participant R as MapHostRolesRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/access/host-role-map
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getHostRoleMap
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.12 US-IDN01-012 - Encryption: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/identity/src/services/encryption.rules.ts | `EncryptionRules`: one method per requirement of the story (see the steps table) | US-IDN01-012 | - | ST-IDN01-012-BE-01 |
| backend/libs/identity/src/policies/encryption.policy.ts | `EncryptionPolicy`: the decision of each rule, no I/O | US-IDN01-012 | - | ST-IDN01-012-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| EncryptionRules.checkFR164_1 | Apply requirement FR-164.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EncryptionRules.checkFR164_2 | Apply requirement FR-164.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EncryptionRules.checkFR164_3 | Apply requirement FR-164.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EncryptionRules.checkFR164_4 | Apply requirement FR-164.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as EncryptionRules
  participant P as EncryptionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.13 US-IDN01-013 - Secure links: server rules (Backend)

Contracts: owns API-DOC-34, API-DOC-35; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/identity/secure-links.controller.ts | `SecureLinksController`: createSignedLink(), downloadByLink() | US-IDN01-013 | API-DOC-34, API-DOC-35 | ST-IDN01-013-BE-01 |
| backend/libs/identity/src/services/secure-links.service.ts | `SecureLinksService`: createSignedLink(), downloadByLink() | US-IDN01-013 | API-DOC-34, API-DOC-35 | ST-IDN01-013-BE-02 |
| backend/libs/identity/src/repositories/secure-links/contract.ts, database.ts, index.ts | `SecureLinksRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-IDN01-013 | - | ST-IDN01-013-BE-03 |
| backend/apps/platform-api/src/dtos/identity/secure-links.dto.ts | `SecureLinksDto`: one request and one response shape per contract | US-IDN01-013 | API-DOC-34, API-DOC-35 | ST-IDN01-013-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SecureLinksService.createSignedLink | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, SecureLinksRepository.save, AuditWriter.write |
| SecureLinksService.downloadByLink | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, SecureLinksRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as SecureLinksController
  participant G as AccessGuard
  participant S as SecureLinksService
  participant R as SecureLinksRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/links
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: createSignedLink
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.14 US-IDN01-014 - IP allow-listing & network controls: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/identity/src/services/ip-allow-listing-network-controls.rules.ts | `IPAllowListingNetworkControlsRules`: one method per requirement of the story (see the steps table) | US-IDN01-014 | - | ST-IDN01-014-BE-01 |
| backend/libs/identity/src/policies/ip-allow-listing-network-controls.policy.ts | `IPAllowListingNetworkControlsPolicy`: the decision of each rule, no I/O | US-IDN01-014 | - | ST-IDN01-014-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| IPAllowListingNetworkControlsRules.checkFR166_1 | Apply requirement FR-166.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| IPAllowListingNetworkControlsRules.checkFR166_2 | Apply requirement FR-166.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| IPAllowListingNetworkControlsRules.checkFR166_3 | Apply requirement FR-166.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| IPAllowListingNetworkControlsRules.checkFR166_4 | Apply requirement FR-166.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as IPAllowListingNetworkControlsRules
  participant P as IPAllowListingNetworkControlsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.15 US-IDN01-015 - Check access, input limits and audit of sign-in, users, roles, keys and security settings end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/idn/test_security.py | `IdentitySecurityPack`: runs the security cases against every operation of the epic | US-IDN01-015 | all of the epic | ST-IDN01-015-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| IdentitySecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-ACC-13 | getHostRoleMap | GET /api/v1/access/host-role-map | US-IDN01-011 | US-IDN01-002, US-IDN01-005 |
| API-ACC-14 | setHostRoleMap | PUT /api/v1/access/host-role-map | US-IDN01-011 | US-IDN01-002, US-IDN01-005 |
| API-ACC-18 | getCurrentIdentity | GET /api/v1/access/me | US-IDN01-008 | consuming applications and SDK |
| API-ACC-08 | listPermissions | GET /api/v1/access/permissions | US-IDN01-010 | US-IDN01-003, US-IDN01-006 |
| API-ACC-04 | listRoles | GET /api/v1/access/roles | US-IDN01-009 | US-IDN01-003, US-IDN01-006 |
| API-ACC-05 | createRole | POST /api/v1/access/roles | US-IDN01-009 | US-IDN01-003, US-IDN01-006 |
| API-ACC-06 | updateRole | PUT /api/v1/access/roles/{role_id} | US-IDN01-009 | US-IDN01-003, US-IDN01-006 |
| API-ACC-07 | deleteRole | DELETE /api/v1/access/roles/{role_id} | US-IDN01-009 | US-IDN01-003, US-IDN01-006 |
| API-ACC-15 | getSecuritySettings | GET /api/v1/access/security-settings | US-IDN01-008 | US-IDN01-004 |
| API-ACC-16 | updateSecuritySettings | PUT /api/v1/access/security-settings | US-IDN01-008 | US-IDN01-004 |
| API-ACC-17 | exchangeCredentials | POST /api/v1/access/token | US-IDN01-007 | consuming applications and SDK |
| API-ACC-01 | listUsers | GET /api/v1/access/users | US-IDN01-009 | US-IDN01-002, US-IDN01-005 |
| API-ACC-02 | getUser | GET /api/v1/access/users/{user_id} | US-IDN01-009 | US-IDN01-002, US-IDN01-005 |
| API-ACC-03 | setUserRoles | PUT /api/v1/access/users/{user_id}/roles | US-IDN01-009 | US-IDN01-002, US-IDN01-005 |
| API-DOC-34 | createSignedLink | POST /api/v1/documents/{document_id}/links | US-IDN01-013 | consuming applications and SDK |
| API-DOC-35 | downloadByLink | GET /api/v1/links/{link_token} | US-IDN01-013 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-IDN01-010 · API-ACC-08 | AccessGuard.canActivate | ST-IDN01-010-BE-01 | AC-SEC-IDN-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (A3 Platform administrator, A4 Tenant administrator, A1 Consuming applicati... | US-IDN01-007 · API-ACC-17 | AccessGuard.canActivate | ST-IDN01-007-BE-01 | AC-SEC-LGN-01-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-IDN01-007 · API-ACC-17 | TenantScopeFilter.apply | ST-IDN01-007-BE-01 | AC-SEC-LGN-01-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ope... | US-IDN01-009 · API-ACC-04, API-ACC-05 | AccessGuard.canActivate | ST-IDN01-009-BE-01 | AC-SEC-PADM-07-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-IDN01-009 · API-ACC-04, API-ACC-05 | TenantScopeFilter.apply | ST-IDN01-009-BE-01 | AC-SEC-PADM-07-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ope... | US-IDN01-008 · API-ACC-18, API-ACC-15 | AccessGuard.canActivate | ST-IDN01-008-BE-01 | AC-SEC-PADM-08-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-IDN01-008 · API-ACC-18, API-ACC-15 | TenantScopeFilter.apply | ST-IDN01-008-BE-01 | AC-SEC-PADM-08-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-IDN01-012 | AccessGuard.canActivate | ST-IDN01-012-BE-01 | AC-SEC-PADM-09-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-IDN01-012 | TenantScopeFilter.apply | ST-IDN01-012-BE-01 | AC-SEC-PADM-09-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ope... | US-IDN01-009 · API-ACC-04, API-ACC-05 | AccessGuard.canActivate | ST-IDN01-009-BE-01 | AC-SEC-TADM-07-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-IDN01-009 · API-ACC-04, API-ACC-05 | TenantScopeFilter.apply | ST-IDN01-009-BE-01 | AC-SEC-TADM-07-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ope... | US-IDN01-008 · API-ACC-18, API-ACC-15 | AccessGuard.canActivate | ST-IDN01-008-BE-01 | AC-SEC-TADM-08-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-IDN01-008 · API-ACC-18, API-ACC-15 | TenantScopeFilter.apply | ST-IDN01-008-BE-01 | AC-SEC-TADM-08-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A02 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is ... | US-IDN01-003 | SignInAndApplicationKeysPage.maskSecret | ST-IDN01-003-FE-01 | AC-SEC-PADM-08-06 | New (screen-specific) |
| A02 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is ... | US-IDN01-004 | SecuritySettingsPage.maskSecret | ST-IDN01-004-FE-01 | AC-SEC-PADM-09-06 | New (screen-specific) |
| A02 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is ... | US-IDN01-006 | SignInAndApplicationKeysPage.maskSecret | ST-IDN01-006-FE-01 | AC-SEC-TADM-08-06 | New (screen-specific) |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-IDN01-010 · API-ACC-08 | RequestValidator.validate | ST-IDN01-010-BE-02 | AC-SEC-IDN-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-IDN01-009 · API-ACC-04, API-ACC-05 | RequestValidator.validate | ST-IDN01-009-BE-02 | AC-SEC-PADM-07-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-IDN01-008 · API-ACC-18, API-ACC-15 | RequestValidator.validate | ST-IDN01-008-BE-02 | AC-SEC-PADM-08-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-IDN01-012 | RequestValidator.validate | ST-IDN01-012-BE-01 | AC-SEC-PADM-09-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-IDN01-009 · API-ACC-04, API-ACC-05 | RequestValidator.validate | ST-IDN01-009-BE-02 | AC-SEC-TADM-07-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-IDN01-008 · API-ACC-18, API-ACC-15 | RequestValidator.validate | ST-IDN01-008-BE-02 | AC-SEC-TADM-08-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-IDN01-010 · API-ACC-08 | RateLimiter.check | ST-IDN01-010-BE-02 | AC-SEC-IDN-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-IDN01-009 · API-ACC-04, API-ACC-05 | IdempotencyInterceptor.intercept | ST-IDN01-009-BE-02 | AC-SEC-PADM-07-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-IDN01-008 · API-ACC-18, API-ACC-15 | IdempotencyInterceptor.intercept | ST-IDN01-008-BE-02 | AC-SEC-PADM-08-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-IDN01-012 | IdempotencyInterceptor.intercept | ST-IDN01-012-BE-01 | AC-SEC-PADM-09-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-IDN01-009 · API-ACC-04, API-ACC-05 | IdempotencyInterceptor.intercept | ST-IDN01-009-BE-02 | AC-SEC-TADM-07-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-IDN01-008 · API-ACC-18, API-ACC-15 | IdempotencyInterceptor.intercept | ST-IDN01-008-BE-02 | AC-SEC-TADM-08-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, and... | US-IDN01-002 | UsersAndRolesPage.showLockedState | ST-IDN01-002-FE-01 | AC-SEC-PADM-07-06 | New (screen-specific) |
| A07 | Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, and... | US-IDN01-003 | SignInAndApplicationKeysPage.showLockedState | ST-IDN01-003-FE-01 | AC-SEC-PADM-08-08 | New (screen-specific) |
| A07 | Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, and... | US-IDN01-004 | SecuritySettingsPage.showLockedState | ST-IDN01-004-FE-01 | AC-SEC-PADM-09-08 | New (screen-specific) |
| A07 | Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, and... | US-IDN01-005 | UsersAndRolesPage.showLockedState | ST-IDN01-005-FE-01 | AC-SEC-TADM-07-06 | New (screen-specific) |
| A07 | Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, and... | US-IDN01-006 | SignInAndApplicationKeysPage.showLockedState | ST-IDN01-006-FE-01 | AC-SEC-TADM-08-08 | New (screen-specific) |
| A07 | Given a role removed from a user, a changed role set or a suspended access, when the change is saved, then every open session of the user ends at once through the shared session-end function and an audit entry is written. | US-IDN01-009 · API-ACC-03 | RoleBasedAccessControlService.setUserRoles | ST-IDN01-009-BE-05 | AC-SEC-IDN-05 | Reuse (SessionEndService.end of EPIC-PLT-00, AC-SEC-PLT-60) |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-IDN01-012 | FileInspector.inspect | ST-IDN01-012-BE-01 | AC-SEC-PADM-09-07 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-IDN01-010 · API-ACC-08 | AuditWriter.write | ST-IDN01-010-BE-02 | AC-SEC-IDN-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-IDN01-009 · API-ACC-04, API-ACC-05 | AuditWriter.write | ST-IDN01-009-BE-02 | AC-SEC-PADM-07-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-IDN01-008 · API-ACC-18, API-ACC-15 | AuditWriter.write | ST-IDN01-008-BE-02 | AC-SEC-PADM-08-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-IDN01-012 | AuditWriter.write | ST-IDN01-012-BE-01 | AC-SEC-PADM-09-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-IDN01-009 · API-ACC-04, API-ACC-05 | AuditWriter.write | ST-IDN01-009-BE-02 | AC-SEC-TADM-07-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-IDN01-008 · API-ACC-18, API-ACC-15 | AuditWriter.write | ST-IDN01-008-BE-02 | AC-SEC-TADM-08-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showin... | US-IDN01-008 · API-ACC-18, API-ACC-15 | OutboundClient.call | ST-IDN01-008-BE-02 | AC-SEC-PADM-08-07 | Reuse OutboundClient (LLD of EPIC-PLT-00) |
| A10 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showin... | US-IDN01-008 · API-ACC-18, API-ACC-15 | OutboundClient.call | ST-IDN01-008-BE-02 | AC-SEC-TADM-08-07 | Reuse OutboundClient (LLD of EPIC-PLT-00) |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Auth module, access guard, security library | Built before this epic in the build order | Baseline merged in sprint 1 |
| Shared session-end function | INTERNAL-CONFIRMED | EPIC-PLT-00 | SessionEndService.end (AC-SEC-PLT-60), called after the commit through AfterCommitPublisher.publish (AC-SEC-PLT-61) | Built before this epic in the build order | Baseline merged in sprint 1 |
| Tenant management | INTERNAL-CONFIRMED | EPIC-TEN-01 | getCurrentTenant (API-TEN-09) | Built before this epic in the build order | Tenants epic merged |
| Organisation sign-in service (OIDC or SAML) | EXTERNAL-CONFIRMED | - | OIDC and SAML federation; which service is open (CQ-01) | Real service or the test-data scripts | KCHSL names its service |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-DEV-01 | Identity (application keys and OAuth clients) (INTERNAL-CONFIRMED) | createApplicationKey (API-ACC-10) |
| EPIC-PLT-00 | Customer sign-in service (EXTERNAL-CONFIRMED) | OIDC or SAML adapter (CQ-01 open) |
| EPIC-TEN-01 | Customer sign-in service (first administrator invited by e-mail) (EXTERNAL-CONFIRMED) | Identity adapter; CQ-01 open |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-IDN01-007 - Application authentication: server rules | Owns the contracts the screens use |
| 2 | US-IDN01-008 - User identity federation: server rules | Owns the contracts the screens use |
| 3 | US-IDN01-009 - Role-based access control: server rules | Owns the contracts the screens use |
| 4 | US-IDN01-010 - Fine-grained permissions: server rules | Owns the contracts the screens use |
| 5 | US-IDN01-011 - Map host roles: server rules | Owns the contracts the screens use |
| 6 | US-IDN01-012 - Encryption: platform rules | Platform rules, no route of its own |
| 7 | US-IDN01-013 - Secure links: server rules | Owns the contracts the screens use |
| 8 | US-IDN01-014 - IP allow-listing & network controls: platform rules | Platform rules, no route of its own |
| 9 | US-IDN01-001 - LGN-01 screen | Uses the contracts built before |
| 10 | US-IDN01-002 - Users and Roles screen | Uses the contracts built before |
| 11 | US-IDN01-003 - Sign-in and Application Keys screen | Uses the contracts built before |
| 12 | US-IDN01-004 - Security Settings screen | Uses the contracts built before |
| 13 | US-IDN01-005 - Users and Roles screen | Uses the contracts built before |
| 14 | US-IDN01-006 - Sign-in and Application Keys screen | Uses the contracts built before |
| 15 | US-IDN01-015 - Check access, input limits and audit of sign-in, users, roles, keys and security settings end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 53 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 23 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 30 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 38 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 67 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 47 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W24, W25 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| PADM-07 Roles | What are the exact rights of each standard role? (CQ-03) | Customer (KCHSL) |
| PADM-07 | The rights of each standard role are not yet agreed (CQ-03). | Product owner and KCHSL |
| PADM-07 | Not drawn: Fine-grained permissions are drawn with the Documents screen | Product owner |
| PADM-08 Method | Which method is used first, and how long should a key live? (CQ-06) | Customer (KCHSL) |
| PADM-08 | The first application sign-in method is not decided. | Product owner and KCHSL |
| PADM-08 | Not drawn: Rotating a key | Product owner |
| PADM-09 Link lifetimes | What are the default and longest link lifetimes? (CQ-07) | Customer (KCHSL) |
| PADM-09 | Link lifetimes are not agreed. | Product owner and KCHSL |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
| 0.1 | 13 Dec 2026 | Session-end change (no version change): AC-SEC-IDN-05, AC-PADM-07-08 and AC-TADM-07-05 added; sub-tasks ST-IDN01-009-BE-05, ST-IDN01-002-FE-05 and ST-IDN01-005-FE-05; method rows of 6.9 and 6.2 and 6.5 changed; one row in 7a and one in section 8; no file added to the pseudo-code |

## 13. Differences found while building (Release R7, Sprint S12; 14 Dec 2026)

Story US-IDN01-007 (application authentication, server rules) was built. The pseudo-code files of its controller, DTO and repository were replaced by the built code (before-copies in `archive/`). The code differs from the slices of section 6 as follows.

| Where | Added or decided | Why |
|---|---|---|
| Table `application_keys` (Sprint S12) | New migration `application_keys`: `key_id` (public identifier, unique), `name`, `secret_hash` (a check forces the `scrypt$...` form), `allowed_operations` (empty means no narrowing), `expires_at`, `revoked_at`, `last_used_at`, who and when. The HLD data dictionary names the table; the columns follow the rules of the story | The token call must read keys; US-IDN01-009 makes and revokes them |
| `application-authentication-rules.ts` | New: field rules of the body (`grant_type`, `client_id`, `client_secret`, `scope`), `hashSecret` and `secretMatches` (scrypt, salted, constant-time compare, a broken stored value never matches), `requestedScopes` | The rules are shared by service and DTO without importing from the application layer |
| ApplicationAuthenticationService | `exchangeCredentials(input)`: validate, find the key, compare the secret (a dummy hash is used for an unknown key so both refusals take the same work), then name revoked, expired, stopped tenant and scope refusals; issue the token; audit; note the use. Ports: `ApplicationKeysRepository`, `TenantStatusPort`, `TokenIssuerPort`, an audit port and an injected clock | Wrong secret and unknown key must look the same to a stranger; reasons are named only after the secret is proved |
| Controller and route | Public: no guard, because key and secret in the body are the proof of identity. `POST /api/v1/access/token`, 200 with `access_token`, `token_type`, `expires_in` (900), `scope`; answers already carry `Cache-Control: no-store`. The `Idempotency-Key` header is not applied | A repeat must issue a new token, not replay one |
| Test mode | `TestModeApplicationKeys`: `test-client-<tenant id>` (suffix `.expired`, `.revoked` or `.scoped`) is a working key; the secret is `TEST_MODE_CLIENT_SECRET`, made fresh by the test run; only built when the environment is `test`. The token issuer is an in-memory stand-in | Keys cannot be made through the API until US-IDN01-009 |
| Errors | New codes: `INVALID_CREDENTIALS` (401), `KEY_REVOKED` (401), `KEY_EXPIRED` (401), `TENANT_UNAVAILABLE` (403), `SCOPE_NOT_ALLOWED` (403, field `scope`) | Standard error answers of the contract |
| Not built here | Making, listing and revoking keys (US-IDN01-009); real token signing and the guard check of a token; signed requests; rate limit and lock after repeated failures | Later stories |

### 13.2 Release R7, Sprint S13; 14 Dec 2026

Story US-IDN01-009 (role-based access control, server rules; API-ACC-01 to 07) was built. Eight pseudo-code files were replaced by the built code (before-copies in `archive/`). Correction to the Sprint S12 note above: making, listing, rotating and revoking application keys (API-ACC-09 to 12) are owned by epic DEV-01, not by US-IDN01-009.

| Where | Added or decided | Why |
|---|---|---|
| Tables (Sprint S13) | New migration `users_roles`: `users` (email unique per tenant, ignoring case), `roles` (tenant optional, `standard`, `scope` platform or tenant, `rights` list; name unique per owner), `user_roles` (join table, removed with the user or role). Seeds six standard roles with fixed ids (Platform Admin, Tenant Admin, Reviewer, Publisher, Viewer, Contributor) | The data dictionary names `users` and `roles`; a join table lets the database keep links true instead of a JSON list of role ids |
| `rbac-rules.ts` | Catalogue of 15 `resource:action` rights, the standard roles, field rules, list checks (`listProblems`), `rightsAbove` | Shared by service and DTO; the catalogue and the standard roles' rights are suggestions pending CQ-03 |
| RoleBasedAccessControlService and RbacContext | list, make, change and delete roles; list and read users; set a user's roles. Nobody gives rights they do not hold; a platform-scope role is never assignable by a tenant administrator; a tenant keeps one active Tenant Admin; standard roles are fixed; sessions of holders are ended after the commit through `UserSessionsPort`; change and audit row in one transaction; refusals audited with field names only | AC-IDN-07 and the story's safeguards |
| Controller and routes | `GET/POST /api/v1/access/roles`, `PUT/DELETE /api/v1/access/roles/{role_id}`, `GET /api/v1/access/users`, `GET /api/v1/access/users/{user_id}`, `PUT /api/v1/access/users/{user_id}/roles`; rights `access:read` and `access:manage`; 201 on create, 204 on delete | Contract API-ACC-01 to 07 |
| Test mode | `TestModeUsers` seeds three users per tenant (admin, reviewer, viewer @tenant.test) on the first users list; the session port is an in-memory stand-in; A4 test sessions carry the two access rights, A3 none | Users are made by the federation story, not here |
| Errors | New codes: `ROLE_NOT_FOUND` (404), `USER_NOT_FOUND` (404), `STANDARD_ROLE_FIXED` (422) | Standard error answers of the contract |
| Not built here | Making users; real session ending; 429; the permissions list (US-IDN01-010); screens | Later stories |

### 13.3 Release R8, Sprint S14; 14 Dec 2026

Story US-IDN01-010 (fine-grained permissions, server rules; API-ACC-08) was built. The pseudo-code files of its controller, DTO and service were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| `held-rights.ts` | New: `heldRightsOf(repo, tenantId, userId)`, the rights of the roles on the caller's user record, or the Tenant Admin rights for a session without one. The S13 service now calls it | One answer for "what may this person give" in both services |
| FineGrainedPermissionsService | `listPermissions(caller)`: all 15 rights with resource, action, the standard tenant roles that carry each, and `canGive` (the caller holds it). Own-tenant call; a platform administrator gets 403 `FORBIDDEN`, recorded | Contract API-ACC-08; AC-IDN-07 and AC-IDN-12 |
| Controller and route | `GET /api/v1/access/permissions`, right `access:read`; answer fields `right`, `resource`, `action`, `standard_roles`, `can_give` | The contract names no answer fields |
| Not built here | Permissions on collections, documents, versions and sections, narrowing and widening, search and export respecting them (AC-IDN-09 to 11); "who can reach this item and why" for items | No documents exist until the document module |

### 13.4 Release R8, Sprint S15; 14 Dec 2026

Story US-IDN01-011 (map host roles, server rules; API-ACC-13, API-ACC-14) was built. Seven pseudo-code files are new (controller, DTO, service, rules and the three repository files).

| Where | Added or decided | Why |
|---|---|---|
| Table `host_role_mappings` (Sprint S15) | New migration: `tenant_id`, `host_role` (1 to 80 characters), `role_id` (removed with the role), who and when; key is the three together; a second unique index treats host roles that differ only in letter case as one | The HLD data dictionary names `role_mappings`; the columns are ours |
| `host-role-map-rules.ts` | Entry check (`host_role`, `role_ids` 1 to 5 distinct ids, no other field), 50 entries at most, repeat check ignoring case, `resolveHostRoles` (an unmapped host role gives nothing and is returned for recording) | Shared by service and sign-in story |
| HostRoleMapService | `getMap`, `setMap` (whole map replaced in one transaction; roles must exist for the tenant, be tenant-level and carry no right the caller lacks; unchanged map writes no audit row; idempotent by key), `resolve(tenant, user, hostRoles)` for the sign-in story (audits `host_role.unmapped`) | AC-IDN-13, 14, AC-IDN-07 |
| Controller and routes | `GET` and `PUT /api/v1/access/host-role-map`, rights `access:read` and `access:manage`; body and answer `{entries: [{host_role, role_ids}]}` | Contract API-ACC-13, 14 (the contract names no body fields) |
| Not built here | Use of `resolve` at sign-in (federation story); 429 | Later stories |

### 13.5 Release R9, Sprint S16; 14 Dec 2026

Story US-IDN01-008 (user identity federation, server rules; API-ACC-15, 16, 18) was built. Ten pseudo-code files are new or replaced.

| Where | Added or decided | Why |
|---|---|---|
| Table `security_settings` | New migration: one row per tenant: `sso_method` (none or oidc), `issuer`, `audience`, `jwks_uri`, `access_token_minutes` (5 to 60), `session_max_hours` (1 to 24), who and when; checks refuse a sign-in switched on without issuer, audience and key address | The HLD data dictionary names the table; the columns are ours |
| `security-settings-rules.ts` | Field rules (only fields sent change), `addressProblem` (https, public host, no password, port or fragment), `consistencyProblems`, defaults | Safe outside addresses (AC-SEC-PADM-08-07) |
| `identity-token-rules.ts` and IdentityTokenService | `accept(tenant, token)`: RS256 only, key from the tenant's key address through a port, signature, issuer, audience, subject, expiry and not-before with 60 seconds of slack and an injected clock; one audit row per attempt (`sign_in`, method, reason code, never the token); answer `INVALID_IDENTITY_TOKEN` | Story rule: accept a token only if correctly signed, not expired and issued for the right tenant; record each sign-in |
| SecuritySettingsService, CurrentUserService | Settings read and change (audited, idempotent, one transaction, platform administrator refused); `whoAmI` (own roles and rights; no record means Tenant Admin; platform administrator has no tenant roles) | Contract API-ACC-15, 16, 18 |
| Controller and routes | `GET /api/v1/access/me` (`session:read`), `GET` and `PUT /api/v1/access/security-settings` (`access:read`, `access:manage`) | The contract names no body fields |
| Not built here | Real key fetch, SAML, the route that opens a session from a token, 429 | Later stories and CQ-01 |

### 13.6 Release R9, Sprint S17; 14 Dec 2026

Story US-IDN01-012 (encryption, platform rules) was built. The skeleton `encryption.rules.ts` was replaced by the built code (before-copy in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| `encryption.rules.ts` | `SecretKey`, `KeyRing`, `DataEncryptor` (AES-256-GCM, label bound as authenticated data, `pdfenc1` format, one plain failure), `isSecureTransport` (test mode allowed; otherwise encrypted or reported https) | AC-IDN-15, 16, 17 |
| Not built here | Real key store and schedule, calls from the storing modules, TLS at the front door | Deployment and later modules |

### 13.7 Release R10, Sprint S18; 14 Dec 2026

Story US-IDN01-014 (IP allow-listing and network controls, platform rules) was built. The skeleton `ip-allow-listing-network-controls.rules.ts` was replaced by the built code (before-copy in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Column `security_settings.allowed_networks` | New migration: a JSON list of networks, 50 at most, empty means no restriction | Stored with the other sign-in settings; the table was built in Sprint S16 |
| `ip-allow-listing-network-controls.rules.ts` | Reads `1.2.3.4`, `10.0.0.0/8`, `2001:db8::/32` (a range must start at its first address), `addressAllowed` (both families kept apart, mapped addresses read as IPv4, empty list allows all, unreadable address refused when a list exists), `wouldBlockAddress` | AC-IDN-21, 22 |
| NetworkAccessService and NetworkAwareGuard | The gate after the sign-in proof for tenant people; a platform administrator is not limited; fails closed when the list cannot be read; audits `network.refused` with address and person; request address held by `request-context.ts` | AC-IDN-21, 23 |
| SecuritySettingsService | `allowed_networks` (each entry checked, 50 at most) and `confirm_lockout`; a list excluding the caller's own address is refused with 422 on `allowed_networks` unless confirmed | AC-IDN-22 |
| Errors | New code `NETWORK_NOT_ALLOWED` (403) | Standard error answer |
| Not built here | Forwarded address behind a proxy, lock-out recovery tool | Deployment |

### 13.8 Release R10, Sprint S19; 14 Dec 2026

Story US-IDN01-013 (secure links, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Table `secure_links` | New migration: tenant, document, purpose, end time, cancelled time, use count, creator | AC-IDN-18, 20 |
| `secure-link-rules.ts` | Link form `v1.<key id>.<payload>.<signature>`, signed with HMAC-SHA-256 by a key of the key ring; the payload holds link, tenant, document, purpose and end time; any change, unknown key or wrong content reads as ALTERED | AC-IDN-19, AC-SEC-IDN-01 |
| SecureLinksService | Making checks the document exists for the caller's tenant, ends the link after 15 minutes unless asked (1 to 1440), is idempotent and audited first; opening checks form, then the stored record (tenant kept), then cancelled, then end time, counts the use and audits it | AC-IDN-18 to 20 |
| Routes and errors | `POST /documents/{id}/links` needs `links:create`; `GET /links/{token}` is public; LINK_ALTERED 404, LINK_EXPIRED 410, LINK_CANCELLED 410 | API-DOC-34, 35 |
| Not built here | Cancel route, real document lookup, key storage | Contract and later modules |

### 13.9 Release R11, Sprint S20; 14 Dec 2026

Story US-IDN01-015 (the epic security pack) was built as tests only. The skeleton `tests/security/idn/test_idn_security.py` in the pseudo-code mirror is kept as the design; the built pack is in the repository `tests/` folder.

| Where | Added or decided | Why |
|---|---|---|
| `tests/security/idn/test_idn_security.py` | One parametrised sweep over 14 operations for each caller type plus input, size and error-shape cases and one journey | AC-SEC-IDN-01 to 04 |
| Skipped cases | 429 and audit read-back, each with a named owner | Pending since the TEN pack |
| Not built here | Key endpoints API-ACC-09 to 12 | Epic DEV-01 |
