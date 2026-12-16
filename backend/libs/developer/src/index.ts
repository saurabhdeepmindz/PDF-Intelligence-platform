/**
 * @file    index.ts
 * @module  Developer
 *
 * @description
 * Public exports of the developer library. In plain words: the only file other code imports from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @status  skeleton
 */


export { ApiKeysOauthClientsService } from './services/api-keys-oauth-clients.service';
export type { KeyView, ClientView } from './services/api-keys-oauth-clients.service';
export { PrismaCredentialsRepository } from './repositories/api-keys-oauth-clients';
export type { CredentialsRepository } from './repositories/api-keys-oauth-clients';
export { InMemoryCredentials } from './testing/in-memory-credentials';
export { CREDENTIAL_RULES, OAUTH_SCOPES, MAX_KEYS_PER_TENANT, MAX_CLIENTS_PER_TENANT, checkExpiry, checkOperations, checkRedirects, checkScopes, newKeyId, newClientId, newSecret, statusOf } from './credential-rules';
export { ApiVersioningBackwardCompatibilityService } from './services/api-versioning-backward-compatibility.service';
export { IdempotencyRateLimitHeadersService } from './services/idempotency-rate-limit-headers.service';
export type { RateLimitsView, RequestLimitPort, TenantExistsPort } from './services/idempotency-rate-limit-headers.service';
export { API_VERSIONS, DEPRECATION_NOTICE_MONTHS, noticeOf, viewOf, pageOf } from './version-rules';
export type { VersionView, ApiVersion } from './version-rules';
export { IDEMPOTENCY_WINDOW_HOURS, WINDOW_SECONDS, RATE_HEADERS } from './limit-rules';
export { DeveloperPortalDocsService } from './services/developer-portal-docs.service';
export type { PageView } from './services/developer-portal-docs.service';
export { PrismaDeveloperPortalDocsRepository } from './repositories/developer-portal-docs';
export type { DeveloperPortalDocsRepository, PageRow } from './repositories/developer-portal-docs';
export { InMemoryPortalPages } from './testing/in-memory-portal-pages';
export { PORTAL_RULES, PORTAL_SECTIONS, checkVersion } from './portal-rules';
