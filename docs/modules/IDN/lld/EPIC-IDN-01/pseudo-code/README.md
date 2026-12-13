# Pseudo-code of EPIC-IDN-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| frontend/src/features/access/components/LGN01Page/LGN01Page.tsx | LGN01Page | US-IDN01-001 | ST-IDN01-001-FE-01 |
| frontend/src/features/access/hooks/useLGN01.ts | useLGN01 | US-IDN01-001 | ST-IDN01-001-FE-02 |
| frontend/src/features/access/services/lgn01.service.ts | LGN01Service | US-IDN01-001 | ST-IDN01-001-FE-03 |
| frontend/src/features/access/schemas/lgn01.schema.ts | LGN01Schema | US-IDN01-001 | ST-IDN01-001-FE-04 |
| frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | UsersAndRolesPage | US-IDN01-002, US-IDN01-005 | ST-IDN01-002-FE-01, ST-IDN01-005-FE-01 |
| frontend/src/features/access/hooks/useUsersAndRoles.ts | useUsersAndRoles | US-IDN01-002, US-IDN01-005 | ST-IDN01-002-FE-02, ST-IDN01-005-FE-02 |
| frontend/src/features/access/services/usersandroles.service.ts | UsersAndRolesService | US-IDN01-002, US-IDN01-005 | ST-IDN01-002-FE-03, ST-IDN01-005-FE-03 |
| frontend/src/features/access/schemas/usersandroles.schema.ts | UsersAndRolesSchema | US-IDN01-002, US-IDN01-005 | ST-IDN01-002-FE-04, ST-IDN01-005-FE-04 |
| frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | SignInAndApplicationKeysPage | US-IDN01-003, US-IDN01-006 | ST-IDN01-003-FE-01, ST-IDN01-006-FE-01 |
| frontend/src/features/access/hooks/useSignInAndApplicationKeys.ts | useSignInAndApplicationKeys | US-IDN01-003, US-IDN01-006 | ST-IDN01-003-FE-02, ST-IDN01-006-FE-02 |
| frontend/src/features/access/services/signinandapplicationkeys.service.ts | SignInAndApplicationKeysService | US-IDN01-003, US-IDN01-006 | ST-IDN01-003-FE-03, ST-IDN01-006-FE-03 |
| frontend/src/features/access/schemas/signinandapplicationkeys.schema.ts | SignInAndApplicationKeysSchema | US-IDN01-003, US-IDN01-006 | ST-IDN01-003-FE-04, ST-IDN01-006-FE-04 |
| frontend/src/features/access/components/SecuritySettingsPage/SecuritySettingsPage.tsx | SecuritySettingsPage | US-IDN01-004 | ST-IDN01-004-FE-01 |
| frontend/src/features/access/hooks/useSecuritySettings.ts | useSecuritySettings | US-IDN01-004 | ST-IDN01-004-FE-02 |
| frontend/src/features/access/services/securitysettings.service.ts | SecuritySettingsService | US-IDN01-004 | ST-IDN01-004-FE-03 |
| frontend/src/features/access/schemas/securitysettings.schema.ts | SecuritySettingsSchema | US-IDN01-004 | ST-IDN01-004-FE-04 |
| backend/apps/platform-api/src/controllers/identity/application-authentication.controller.ts | ApplicationAuthenticationController | US-IDN01-007 | ST-IDN01-007-BE-01 |
| backend/libs/identity/src/services/application-authentication.service.ts | ApplicationAuthenticationService | US-IDN01-007 | ST-IDN01-007-BE-02 |
| backend/libs/identity/src/repositories/application-authentication/contract.ts | ApplicationAuthenticationRepository | US-IDN01-007 | ST-IDN01-007-BE-03 |
| backend/libs/identity/src/repositories/application-authentication/database.ts | ApplicationAuthenticationRepository | US-IDN01-007 | ST-IDN01-007-BE-03 |
| backend/libs/identity/src/repositories/application-authentication/index.ts | barrel | US-IDN01-007 | ST-IDN01-007-BE-03 |
| backend/apps/platform-api/src/dtos/identity/application-authentication.dto.ts | ApplicationAuthenticationDto | US-IDN01-007 | ST-IDN01-007-BE-04 |
| backend/apps/platform-api/src/controllers/identity/user-identity-federation.controller.ts | UserIdentityFederationController | US-IDN01-008 | ST-IDN01-008-BE-01 |
| backend/libs/identity/src/services/user-identity-federation.service.ts | UserIdentityFederationService | US-IDN01-008 | ST-IDN01-008-BE-02 |
| backend/libs/identity/src/repositories/user-identity-federation/contract.ts | UserIdentityFederationRepository | US-IDN01-008 | ST-IDN01-008-BE-03 |
| backend/libs/identity/src/repositories/user-identity-federation/database.ts | UserIdentityFederationRepository | US-IDN01-008 | ST-IDN01-008-BE-03 |
| backend/libs/identity/src/repositories/user-identity-federation/index.ts | barrel | US-IDN01-008 | ST-IDN01-008-BE-03 |
| backend/apps/platform-api/src/dtos/identity/user-identity-federation.dto.ts | UserIdentityFederationDto | US-IDN01-008 | ST-IDN01-008-BE-04 |
| backend/apps/platform-api/src/controllers/identity/role-based-access-control.controller.ts | RoleBasedAccessControlController | US-IDN01-009 | ST-IDN01-009-BE-01 |
| backend/libs/identity/src/services/role-based-access-control.service.ts | RoleBasedAccessControlService | US-IDN01-009 | ST-IDN01-009-BE-02 |
| backend/libs/identity/src/repositories/role-based-access-control/contract.ts | RoleBasedAccessControlRepository | US-IDN01-009 | ST-IDN01-009-BE-03 |
| backend/libs/identity/src/repositories/role-based-access-control/database.ts | RoleBasedAccessControlRepository | US-IDN01-009 | ST-IDN01-009-BE-03 |
| backend/libs/identity/src/repositories/role-based-access-control/index.ts | barrel | US-IDN01-009 | ST-IDN01-009-BE-03 |
| backend/apps/platform-api/src/dtos/identity/role-based-access-control.dto.ts | RoleBasedAccessControlDto | US-IDN01-009 | ST-IDN01-009-BE-04 |
| backend/apps/platform-api/src/controllers/identity/fine-grained-permissions.controller.ts | FineGrainedPermissionsController | US-IDN01-010 | ST-IDN01-010-BE-01 |
| backend/libs/identity/src/services/fine-grained-permissions.service.ts | FineGrainedPermissionsService | US-IDN01-010 | ST-IDN01-010-BE-02 |
| backend/libs/identity/src/repositories/fine-grained-permissions/contract.ts | FineGrainedPermissionsRepository | US-IDN01-010 | ST-IDN01-010-BE-03 |
| backend/libs/identity/src/repositories/fine-grained-permissions/database.ts | FineGrainedPermissionsRepository | US-IDN01-010 | ST-IDN01-010-BE-03 |
| backend/libs/identity/src/repositories/fine-grained-permissions/index.ts | barrel | US-IDN01-010 | ST-IDN01-010-BE-03 |
| backend/apps/platform-api/src/dtos/identity/fine-grained-permissions.dto.ts | FineGrainedPermissionsDto | US-IDN01-010 | ST-IDN01-010-BE-04 |
| backend/apps/platform-api/src/controllers/identity/map-host-roles.controller.ts | MapHostRolesController | US-IDN01-011 | ST-IDN01-011-BE-01 |
| backend/libs/identity/src/services/map-host-roles.service.ts | MapHostRolesService | US-IDN01-011 | ST-IDN01-011-BE-02 |
| backend/libs/identity/src/repositories/map-host-roles/contract.ts | MapHostRolesRepository | US-IDN01-011 | ST-IDN01-011-BE-03 |
| backend/libs/identity/src/repositories/map-host-roles/database.ts | MapHostRolesRepository | US-IDN01-011 | ST-IDN01-011-BE-03 |
| backend/libs/identity/src/repositories/map-host-roles/index.ts | barrel | US-IDN01-011 | ST-IDN01-011-BE-03 |
| backend/apps/platform-api/src/dtos/identity/map-host-roles.dto.ts | MapHostRolesDto | US-IDN01-011 | ST-IDN01-011-BE-04 |
| backend/libs/identity/src/services/encryption.rules.ts | EncryptionRules | US-IDN01-012 | ST-IDN01-012-BE-01 |
| backend/libs/identity/src/policies/encryption.policy.ts | EncryptionPolicy | US-IDN01-012 | ST-IDN01-012-BE-02 |
| backend/apps/platform-api/src/controllers/identity/secure-links.controller.ts | SecureLinksController | US-IDN01-013 | ST-IDN01-013-BE-01 |
| backend/libs/identity/src/services/secure-links.service.ts | SecureLinksService | US-IDN01-013 | ST-IDN01-013-BE-02 |
| backend/libs/identity/src/repositories/secure-links/contract.ts | SecureLinksRepository | US-IDN01-013 | ST-IDN01-013-BE-03 |
| backend/libs/identity/src/repositories/secure-links/database.ts | SecureLinksRepository | US-IDN01-013 | ST-IDN01-013-BE-03 |
| backend/libs/identity/src/repositories/secure-links/index.ts | barrel | US-IDN01-013 | ST-IDN01-013-BE-03 |
| backend/apps/platform-api/src/dtos/identity/secure-links.dto.ts | SecureLinksDto | US-IDN01-013 | ST-IDN01-013-BE-04 |
| backend/libs/identity/src/services/ip-allow-listing-network-controls.rules.ts | IPAllowListingNetworkControlsRules | US-IDN01-014 | ST-IDN01-014-BE-01 |
| backend/libs/identity/src/policies/ip-allow-listing-network-controls.policy.ts | IPAllowListingNetworkControlsPolicy | US-IDN01-014 | ST-IDN01-014-BE-02 |
| tests/security/idn/test_security.py | IdentitySecurityPack | US-IDN01-015 | ST-IDN01-015-IN-01 |
