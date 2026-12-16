/**
 * @file    api-keys-oauth-clients.dto.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * The shape of the key and OAuth client answers. In plain words: the secret appears only in the answer that makes or rotates a credential.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/dtos/developer/api-keys-oauth-clients.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-007
 * @ac       AC-DEV-19, AC-DEV-20, AC-DEV-21, AC-DEV-22, AC-DEV-23, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03, AC-SEC-DEV-04
 * @contract API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07
 * @subtask  ST-DEV01-007-BE-04
 */


import type { ClientView, KeyView } from '@pdf/developer';

/**
 * ApiKeysOauthClientsDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07
 * @story    US-DEV01-007
 */
export class ApiKeysOauthClientsDto {
  static toKey(k: KeyView): Record<string, unknown> {
    return {
      key_id: k.keyId, tenant_id: k.tenantId, name: k.name, allowed_operations: k.allowedOperations, status: k.status,
      expires_at: k.expiresAt?.toISOString() ?? null, revoked_at: k.revokedAt?.toISOString() ?? null, last_used_at: k.lastUsedAt?.toISOString() ?? null, created_at: k.createdAt.toISOString(),
      ...(k.secret ? { secret: k.secret } : {}),
    };
  }

  static toClient(c: ClientView): Record<string, unknown> {
    return {
      client_id: c.clientId, tenant_id: c.tenantId, name: c.name, redirect_uris: c.redirectUris, scopes: c.scopes,
      last_used_at: c.lastUsedAt?.toISOString() ?? null, created_at: c.createdAt.toISOString(), ...(c.secret ? { secret: c.secret } : {}),
    };
  }
}
