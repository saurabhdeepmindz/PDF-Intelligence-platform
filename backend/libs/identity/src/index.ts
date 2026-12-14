/**
 * @file    index.ts
 * @module  Identity
 *
 * @description
 * Public exports of the identity library. In plain words: the only file other code imports from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @status  skeleton
 */
export { SessionEndService } from './services/session-end.service';
export type { SessionStore, SessionEndInput, EndReason, AuditPort } from './services/session-end.service';
export { RefreshTokenConsumer } from './services/refresh-token-consumer.service';
export type { RefreshRecord, RefreshTokenStore, ClaimResult, ConsumeResult } from './services/refresh-token-consumer.service';
export { SessionVerifier } from './services/session-verifier.service';
export type { VerifyResult, SessionRecord, AccessClaims, VerifierSettings } from './services/session-verifier.service';
export { ApplicationAuthenticationService } from './services/application-authentication.service';
export type { TenantStatusPort, TokenIssuerPort, ApplicationAuditPort, TokenGrant } from './services/application-authentication.service';
export { TOKEN_FIELD_RULES, TOKEN_LIFETIME_SECONDS, GRANT_TYPE, hashSecret, secretMatches, requestedScopes } from './application-authentication-rules';
export { PrismaApplicationKeysRepository } from './repositories/application-authentication';
export type { ApplicationKeyRecord, ApplicationKeyToSave, ApplicationKeysRepository } from './repositories/application-authentication';
export { RoleBasedAccessControlService } from './services/role-based-access-control.service';
export type { Caller as IdentityCaller, RbacAuditPort, RbacIdempotencyPort, TenantStatusLookup, UserSessionsPort } from './services/rbac-context';
export { RIGHTS_CATALOGUE, STANDARD_ROLES, TENANT_ADMIN_ROLE_ID, RBAC_FIELD_RULES } from './rbac-rules';
export { PrismaRoleBasedAccessControlRepository } from './repositories/role-based-access-control';
export type { RoleBasedAccessControlRepository, RoleRecord, UserRecord, UserPage } from './repositories/role-based-access-control';
export { FineGrainedPermissionsService } from './services/fine-grained-permissions.service';
export type { PermissionEntry } from './services/fine-grained-permissions.service';
export { HostRoleMapService } from './services/host-role-map.service';
export { PrismaHostRoleMapRepository } from './repositories/host-role-map';
export type { HostRoleMapRepository } from './repositories/host-role-map';
export { resolveHostRoles } from './host-role-map-rules';
export type { HostRoleEntry } from './host-role-map-rules';
export { SecureLinksService } from './services/secure-links.service';
export type { CreatedLink, LinkedDocument, DocumentInfo, DocumentsPort } from './services/secure-links.service';
export { PrismaSecureLinksRepository } from './repositories/secure-links';
export { NetworkAccessService } from './services/network-access.service';
export { addressAllowed } from './services/ip-allow-listing-network-controls.rules';
export { SecuritySettingsService } from './services/security-settings.service';
export { CurrentUserService } from './services/current-user.service';
export type { CurrentUser } from './services/current-user.service';
export { IdentityTokenService } from './services/identity-token.service';
export type { SigningKeyPort } from './services/identity-token.service';
export { PrismaSecuritySettingsRepository } from './repositories/security-settings';
export type { SecuritySettingsRepository } from './repositories/security-settings';
export { DEFAULT_SETTINGS } from './security-settings-rules';
export type { SecuritySettings } from './security-settings-rules';
export type { IdentityClaims, Jwk } from './identity-token-rules';
export { DataEncryptor, KeyRing, SecretKey, keyFromBase64, isSecureTransport } from './services/encryption.rules';
export type { TransportCall } from './services/encryption.rules';
