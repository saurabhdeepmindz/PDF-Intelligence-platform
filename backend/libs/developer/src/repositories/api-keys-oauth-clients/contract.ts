/**
 * @file    contract.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * What the credential store must do. In plain words: keep the keys and OAuth clients of a tenant, always asked for by tenant, never returning a secret hash to the caller of the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/repositories/api-keys-oauth-clients/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-007
 * @ac       AC-DEV-19, AC-DEV-20, AC-DEV-21, AC-DEV-22, AC-DEV-23, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03, AC-SEC-DEV-04
 * @contract API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07
 * @subtask  ST-DEV01-007-BE-03
 */


export interface KeyRow { id: string; tenantId: string; keyId: string; name: string; allowedOperations: string[]; expiresAt?: Date; revokedAt?: Date; lastUsedAt?: Date; createdAt: Date }
export interface ClientRow { id: string; tenantId: string; clientId: string; name: string; redirectUris: string[]; scopes: string[]; lastUsedAt?: Date; createdAt: Date }
export interface Paged<T> { items: T[]; nextCursor?: string }
export interface Page { tenantId?: string; limit: number; cursor?: string }

export interface CredentialsRepository {
  listKeys(p: Page): Promise<Paged<KeyRow>>;
  /** Keys that are not revoked and not expired. */
  countLiveKeys(tenantId: string, now: Date): Promise<number>;
  createKey(k: { tenantId: string; keyId: string; name: string; secretHash: string; allowedOperations: string[]; expiresAt?: Date; actorId: string }): Promise<KeyRow>;
  /** Replaces the secret of a key of this tenant; undefined when the tenant has no such key or it is revoked. */
  rotateKey(o: { tenantId: string; keyId: string; secretHash: string; actorId: string }): Promise<KeyRow | undefined>;
  /** Ends a key of this tenant at once; undefined when the tenant has no such key. A key already revoked keeps its first revoke time. */
  revokeKey(o: { tenantId: string; keyId: string; actorId: string; at: Date }): Promise<KeyRow | undefined>;
  listClients(p: Page): Promise<Paged<ClientRow>>;
  countClients(tenantId: string): Promise<number>;
  createClient(c: { tenantId: string; clientId: string; name: string; secretHash: string; redirectUris: string[]; scopes: string[]; actorId: string }): Promise<ClientRow>;
  deleteClient(o: { tenantId: string; clientId: string }): Promise<ClientRow | undefined>;
  tenantExists(tenantId: string): Promise<boolean>;
}
