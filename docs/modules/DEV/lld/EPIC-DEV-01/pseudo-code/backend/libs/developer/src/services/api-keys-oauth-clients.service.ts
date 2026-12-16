/**
 * @file    api-keys-oauth-clients.service.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Rules of API keys and OAuth clients. In plain words: a tenant administrator makes, rotates and ends keys and OAuth clients for its own tenant; a secret is shown once and only its hash is kept; the platform administrator may read the list of any tenant; every change and refusal is written to the audit trail.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/services/api-keys-oauth-clients.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-007
 * @ac       AC-DEV-19, AC-DEV-20, AC-DEV-21, AC-DEV-22, AC-DEV-23, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03, AC-SEC-DEV-04
 * @contract API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07
 * @subtask  ST-DEV01-007-BE-02
 */


import { hashSecret } from '@pdf/identity';
import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { CREDENTIAL_RULES, DEFAULT_CREDENTIAL_PAGE, MAX_CLIENTS_PER_TENANT, MAX_KEYS_PER_TENANT, checkExpiry, checkOperations, checkRedirects, checkScopes, newClientId, newKeyId, newSecret, statusOf } from '../credential-rules';
import type { KeyStatus } from '../credential-rules';
import type { ClientRow, CredentialsRepository, KeyRow } from '../repositories/api-keys-oauth-clients';

export interface KeyView { keyId: string; tenantId: string; name: string; allowedOperations: string[]; status: KeyStatus; expiresAt?: Date; revokedAt?: Date; lastUsedAt?: Date; createdAt: Date; secret?: string }
export interface ClientView { clientId: string; tenantId: string; name: string; redirectUris: string[]; scopes: string[]; lastUsedAt?: Date; createdAt: Date; secret?: string }
type Query = { limit?: number; cursor?: string; tenant_id?: string };

/**
 * ApiKeysOauthClientsService
 * Holds the business rules of the story.
 * In plain words: the secret of a key or client is made here, shown in the answer that makes or rotates it, and never kept in the clear or read back.
 *
 * @rtm      epic EPIC-DEV-01; stories US-DEV01-007; workflows W32; frd FR-187; contracts API-ACC-09 to API-ACC-12, API-DEV-05 to API-DEV-07
 * @story    US-DEV01-007
 * @contract API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07
 * @ac       AC-DEV-19, AC-DEV-20, AC-DEV-21, AC-DEV-22, AC-DEV-23, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03, AC-SEC-DEV-04
 * @owasp   A01 AC-SEC-DEV-01
 * @owasp   A03 AC-SEC-DEV-02
 * @owasp   A04 AC-SEC-DEV-03
 * @owasp   A09 AC-SEC-DEV-04
 */
export class ApiKeysOauthClientsService {
  constructor(
    private readonly repo: CredentialsRepository,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /** @contract API-ACC-09 @ac AC-DEV-23, AC-SEC-DEV-01 */
  async listApplicationKeys(caller: Caller, query: unknown): Promise<{ items: KeyView[]; nextCursor?: string }> {
    const q = await this.begin(caller, ['A3', 'A4'], CREDENTIAL_RULES.list, query) as Query;
    const page = await this.repo.listKeys({ tenantId: await this.scope(caller, q.tenant_id), limit: q.limit ?? DEFAULT_CREDENTIAL_PAGE, cursor: q.cursor });
    return { items: page.items.map((k) => this.key(k)), nextCursor: page.nextCursor };
  }

  /** @contract API-ACC-10 @ac AC-DEV-19, AC-DEV-20, AC-DEV-21, AC-DEV-22 */
  async createApplicationKey(caller: Caller, input: unknown): Promise<KeyView> {
    await this.allow(caller, ['A4']);
    const b = await this.body(caller, CREDENTIAL_RULES.createKey, input, ['allowed_operations']) as { name: string; expires_at?: string };
    const made = await this.checked(caller, () => ({ operations: checkOperations((input as Record<string, unknown>).allowed_operations), expires: checkExpiry(b.expires_at, this.clock()) }));
    if ((await this.repo.countLiveKeys(caller.tenantId, this.clock())) >= MAX_KEYS_PER_TENANT) await this.refuse(caller, 'CREDENTIAL_LIMIT');
    const secret = newSecret();
    const row = await this.repo.createKey({ tenantId: caller.tenantId, keyId: newKeyId(), name: b.name, secretHash: hashSecret(secret), allowedOperations: made.operations, expiresAt: made.expires, actorId: caller.userId });
    await this.audit.write({ actorId: caller.userId, action: 'credential.key_created', tenantId: caller.tenantId, result: 'success', targetId: row.keyId, detail: { name: row.name, operations: row.allowedOperations.length, expires: row.expiresAt?.toISOString() ?? null } });
    return { ...this.key(row), secret };
  }

  /** @contract API-ACC-11 @ac AC-DEV-21, AC-DEV-22 */
  async rotateApplicationKey(caller: Caller, params: unknown): Promise<KeyView> {
    await this.allow(caller, ['A4']);
    const p = await this.begin(caller, ['A4'], CREDENTIAL_RULES.keyPath, params) as { key_id: string };
    const secret = newSecret();
    const row = await this.repo.rotateKey({ tenantId: caller.tenantId, keyId: p.key_id, secretHash: hashSecret(secret), actorId: caller.userId });
    if (!row) return this.refuse(caller, 'KEY_NOT_FOUND');
    await this.audit.write({ actorId: caller.userId, action: 'credential.key_rotated', tenantId: caller.tenantId, result: 'success', targetId: row.keyId });
    return { ...this.key(row), secret };
  }

  /** @contract API-ACC-12 @ac AC-DEV-19, AC-DEV-22 */
  async revokeApplicationKey(caller: Caller, params: unknown): Promise<KeyView> {
    const p = await this.begin(caller, ['A4'], CREDENTIAL_RULES.keyPath, params) as { key_id: string };
    const row = await this.repo.revokeKey({ tenantId: caller.tenantId, keyId: p.key_id, actorId: caller.userId, at: this.clock() });
    if (!row) return this.refuse(caller, 'KEY_NOT_FOUND');
    await this.audit.write({ actorId: caller.userId, action: 'credential.key_revoked', tenantId: caller.tenantId, result: 'success', targetId: row.keyId });
    return this.key(row);
  }

  /** @contract API-DEV-05 @ac AC-DEV-20, AC-SEC-DEV-01 */
  async listOauthClients(caller: Caller, query: unknown): Promise<{ items: ClientView[]; nextCursor?: string }> {
    const q = await this.begin(caller, ['A3', 'A4'], CREDENTIAL_RULES.list, query) as Query;
    const page = await this.repo.listClients({ tenantId: await this.scope(caller, q.tenant_id), limit: q.limit ?? DEFAULT_CREDENTIAL_PAGE, cursor: q.cursor });
    return { items: page.items.map((c) => this.client(c)), nextCursor: page.nextCursor };
  }

  /** @contract API-DEV-06 @ac AC-DEV-19, AC-DEV-20, AC-DEV-21, AC-DEV-22 */
  async createOauthClient(caller: Caller, input: unknown): Promise<ClientView> {
    await this.allow(caller, ['A4']);
    const b = await this.body(caller, CREDENTIAL_RULES.createClient, input, ['redirect_uris', 'scopes']) as { name: string };
    const raw = input as Record<string, unknown>;
    const made = await this.checked(caller, () => ({ uris: checkRedirects(raw.redirect_uris), scopes: checkScopes(raw.scopes) }));
    if ((await this.repo.countClients(caller.tenantId)) >= MAX_CLIENTS_PER_TENANT) await this.refuse(caller, 'CREDENTIAL_LIMIT');
    const secret = newSecret();
    const row = await this.repo.createClient({ tenantId: caller.tenantId, clientId: newClientId(), name: b.name, secretHash: hashSecret(secret), redirectUris: made.uris, scopes: made.scopes, actorId: caller.userId });
    await this.audit.write({ actorId: caller.userId, action: 'credential.client_created', tenantId: caller.tenantId, result: 'success', targetId: row.clientId, detail: { name: row.name, scopes: row.scopes } });
    return { ...this.client(row), secret };
  }

  /** @contract API-DEV-07 @ac AC-DEV-19, AC-DEV-22 */
  async deleteOauthClient(caller: Caller, params: unknown): Promise<ClientView> {
    const p = await this.begin(caller, ['A4'], CREDENTIAL_RULES.clientPath, params) as { client_id: string };
    const row = await this.repo.deleteClient({ tenantId: caller.tenantId, clientId: p.client_id });
    if (!row) return this.refuse(caller, 'CLIENT_NOT_FOUND');
    await this.audit.write({ actorId: caller.userId, action: 'credential.client_deleted', tenantId: caller.tenantId, result: 'success', targetId: row.clientId });
    return this.client(row);
  }

  private key(k: KeyRow): KeyView { return { keyId: k.keyId, tenantId: k.tenantId, name: k.name, allowedOperations: k.allowedOperations, status: statusOf(k, this.clock()), expiresAt: k.expiresAt, revokedAt: k.revokedAt, lastUsedAt: k.lastUsedAt, createdAt: k.createdAt }; }
  private client(c: ClientRow): ClientView { return { clientId: c.clientId, tenantId: c.tenantId, name: c.name, redirectUris: c.redirectUris, scopes: c.scopes, lastUsedAt: c.lastUsedAt, createdAt: c.createdAt }; }

  private async allow(caller: Caller, roles: string[]): Promise<void> {
    if (!roles.includes(caller.role)) await this.refuse(caller, 'FORBIDDEN');
  }

  /** Who may call, and the checked fields. */
  private async begin(caller: Caller, roles: string[], rules: Readonly<Record<string, FieldRule>>, input: unknown): Promise<unknown> {
    await this.allow(caller, roles);
    return this.checked(caller, () => this.validator.validate(rules, input));
  }

  /** A body whose lists are read apart: the lists are taken out before the shared validator reads the single values (it refuses anything else). */
  private async body(caller: Caller, rules: Readonly<Record<string, FieldRule>>, input: unknown, lists: string[]): Promise<unknown> {
    const plain = typeof input === 'object' && input !== null && !Array.isArray(input);
    const rest = { ...(plain ? input : {}) } as Record<string, unknown>;
    for (const l of lists) delete rest[l];
    return this.checked(caller, () => this.validator.validate(rules, plain ? rest : input));
  }

  /** The tenant a list reaches: a tenant administrator its own only; the platform administrator the one it names, or all. */
  private async scope(caller: Caller, named: string | undefined): Promise<string | undefined> {
    if (caller.role === 'A4') return named !== undefined && named !== caller.tenantId ? this.refuse(caller, 'NOT_FOUND') : caller.tenantId;
    if (named !== undefined && !(await this.repo.tenantExists(named))) return this.refuse(caller, 'NOT_FOUND');
    return named;
  }

  private async refuse(caller: Caller, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'credential.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
    throw new Error(code);
  }

  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'credential.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }
}
