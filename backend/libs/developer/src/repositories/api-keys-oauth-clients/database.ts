/**
 * @file    database.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Database implementation of the credential store. In plain words: every read and change names the tenant; the secret hash is written and never read back.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/repositories/api-keys-oauth-clients/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-007
 * @ac       AC-DEV-19, AC-DEV-20, AC-DEV-21, AC-DEV-22, AC-DEV-23, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03, AC-SEC-DEV-04
 * @contract API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07
 * @subtask  ST-DEV01-007-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { ClientRow, CredentialsRepository, KeyRow, Page, Paged } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KEY = { id: true, tenantId: true, keyId: true, name: true, allowedOperations: true, expiresAt: true, revokedAt: true, lastUsedAt: true, createdAt: true } as const;
const CLIENT = { id: true, tenantId: true, clientId: true, name: true, redirectUris: true, scopes: true, lastUsedAt: true, createdAt: true } as const;
type KeyData = { id: string; tenantId: string; keyId: string; name: string; allowedOperations: string[]; expiresAt: Date | null; revokedAt: Date | null; lastUsedAt: Date | null; createdAt: Date };
type ClientData = { id: string; tenantId: string; clientId: string; name: string; redirectUris: string[]; scopes: string[]; lastUsedAt: Date | null; createdAt: Date };
const key = (r: KeyData): KeyRow => ({ ...r, expiresAt: r.expiresAt ?? undefined, revokedAt: r.revokedAt ?? undefined, lastUsedAt: r.lastUsedAt ?? undefined });
const client = (r: ClientData): ClientRow => ({ ...r, lastUsedAt: r.lastUsedAt ?? undefined });

/**
 * PrismaCredentialsRepository
 * In plain words: a key or client of another tenant is never found, because every query names the tenant.
 *
 * @story    US-DEV01-007
 * @subtask  ST-DEV01-007-BE-03
 */
export class PrismaCredentialsRepository implements CredentialsRepository {
  constructor(private readonly db: PrismaClient) {}

  private after(p: Page): { cursor: { id: string }; skip: number } | Record<string, never> {
    if (!p.cursor) return {};
    const id = Buffer.from(p.cursor, 'base64url').toString('utf8');
    if (!UUID.test(id)) throw new Error('CURSOR_INVALID');
    return { cursor: { id }, skip: 1 };
  }
  private page<T extends { id: string }, U>(rows: T[], limit: number, map: (r: T) => U): Paged<U> {
    const items = rows.slice(0, limit);
    return { items: items.map(map), nextCursor: rows.length > limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async listKeys(p: Page): Promise<Paged<KeyRow>> {
    const rows = await this.db.applicationKey.findMany({ where: p.tenantId ? { tenantId: p.tenantId } : {}, select: KEY, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: p.limit + 1, ...this.after(p) });
    return this.page(rows, p.limit, key);
  }
  async countLiveKeys(tenantId: string, now: Date): Promise<number> {
    return this.db.applicationKey.count({ where: { tenantId, revokedAt: null, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] } });
  }
  async createKey(k: { tenantId: string; keyId: string; name: string; secretHash: string; allowedOperations: string[]; expiresAt?: Date; actorId: string }): Promise<KeyRow> {
    return key(await this.db.applicationKey.create({ data: { tenantId: k.tenantId, keyId: k.keyId, name: k.name, secretHash: k.secretHash, allowedOperations: k.allowedOperations, expiresAt: k.expiresAt ?? null, createdBy: k.actorId, updatedBy: k.actorId }, select: KEY }));
  }
  async rotateKey(o: { tenantId: string; keyId: string; secretHash: string; actorId: string }): Promise<KeyRow | undefined> {
    const done = await this.db.applicationKey.updateMany({ where: { tenantId: o.tenantId, keyId: o.keyId, revokedAt: null }, data: { secretHash: o.secretHash, updatedBy: o.actorId } });
    return done.count === 0 ? undefined : this.oneKey(o.tenantId, o.keyId);
  }
  async revokeKey(o: { tenantId: string; keyId: string; actorId: string; at: Date }): Promise<KeyRow | undefined> {
    await this.db.applicationKey.updateMany({ where: { tenantId: o.tenantId, keyId: o.keyId, revokedAt: null }, data: { revokedAt: o.at, updatedBy: o.actorId } });
    return this.oneKey(o.tenantId, o.keyId);
  }
  private async oneKey(tenantId: string, keyId: string): Promise<KeyRow | undefined> {
    const row = await this.db.applicationKey.findFirst({ where: { tenantId, keyId }, select: KEY });
    return row ? key(row) : undefined;
  }

  async listClients(p: Page): Promise<Paged<ClientRow>> {
    const rows = await this.db.oauthClient.findMany({ where: p.tenantId ? { tenantId: p.tenantId } : {}, select: CLIENT, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: p.limit + 1, ...this.after(p) });
    return this.page(rows, p.limit, client);
  }
  async countClients(tenantId: string): Promise<number> { return this.db.oauthClient.count({ where: { tenantId } }); }
  async createClient(c: { tenantId: string; clientId: string; name: string; secretHash: string; redirectUris: string[]; scopes: string[]; actorId: string }): Promise<ClientRow> {
    return client(await this.db.oauthClient.create({ data: { tenantId: c.tenantId, clientId: c.clientId, name: c.name, secretHash: c.secretHash, redirectUris: c.redirectUris, scopes: c.scopes, createdBy: c.actorId }, select: CLIENT }));
  }
  async deleteClient(o: { tenantId: string; clientId: string }): Promise<ClientRow | undefined> {
    const row = await this.db.oauthClient.findFirst({ where: { tenantId: o.tenantId, clientId: o.clientId }, select: CLIENT });
    if (!row) return undefined;
    await this.db.oauthClient.deleteMany({ where: { id: row.id, tenantId: o.tenantId } });
    return client(row);
  }
  async tenantExists(tenantId: string): Promise<boolean> { return (await this.db.tenant.count({ where: { id: tenantId } })) > 0; }
}
