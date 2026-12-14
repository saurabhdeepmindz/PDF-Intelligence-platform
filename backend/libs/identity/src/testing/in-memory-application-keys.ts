/**
 * @file    in-memory-application-keys.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Test stand-ins for the application key records and the token issuer. In plain words: they behave like the real ones in memory so the rules can be tested without a database.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-IDN01-007
 * @subtask  ST-IDN01-007-BE-02
 */

import { randomBytes } from 'node:crypto';
import type { ApplicationKeyRecord, ApplicationKeysRepository, ApplicationKeyToSave } from '../repositories/application-authentication';
import type { TenantStatusPort, TokenIssuerPort } from '../services/application-authentication.service';

export class InMemoryApplicationKeysRepository implements ApplicationKeysRepository {
  readonly rows = new Map<string, ApplicationKeyRecord>();
  readonly touched: string[] = [];
  async findByKeyId(keyId: string): Promise<ApplicationKeyRecord | undefined> { return this.rows.get(keyId); }
  async touch(keyId: string, at: Date): Promise<void> {
    const r = this.rows.get(keyId);
    if (r) this.rows.set(keyId, { ...r, lastUsedAt: at });
    this.touched.push(keyId);
  }
  async save(input: ApplicationKeyToSave): Promise<ApplicationKeyRecord> {
    const rec: ApplicationKeyRecord = { id: `key-${this.rows.size + 1}`, tenantId: input.tenantId, keyId: input.keyId, name: input.name, secretHash: input.secretHash, allowedOperations: input.allowedOperations ?? [], expiresAt: input.expiresAt };
    this.rows.set(input.keyId, rec);
    return rec;
  }
}

export class InMemoryTenantStatus implements TenantStatusPort {
  readonly statuses = new Map<string, string>();
  async statusOf(tenantId: string): Promise<string | undefined> { return this.statuses.get(tenantId); }
}

/** Issues random opaque tokens and remembers the claims; real signing comes with the sign-in story. */
export class InMemoryTokenIssuer implements TokenIssuerPort {
  readonly issued = new Map<string, { clientId: string; tenantId: string; scopes: string[]; lifetimeSeconds: number }>();
  async issue(claims: { clientId: string; tenantId: string; scopes: string[]; lifetimeSeconds: number }): Promise<{ accessToken: string }> {
    const accessToken = `tk_${randomBytes(24).toString('base64url')}`;
    this.issued.set(accessToken, claims);
    return { accessToken };
  }
}
