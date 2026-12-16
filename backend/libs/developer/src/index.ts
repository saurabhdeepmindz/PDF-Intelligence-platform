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
