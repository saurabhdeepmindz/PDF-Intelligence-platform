/**
 * @file    in-memory-credentials.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * A stand-in of the credential store for tests.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-007
 * @ac       AC-DEV-19, AC-DEV-20, AC-DEV-21, AC-DEV-22, AC-DEV-23, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03, AC-SEC-DEV-04
 * @contract API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07
 * @subtask  ST-DEV01-007-BE-03
 */


import type { ClientRow, CredentialsRepository, KeyRow, Page, Paged } from '../repositories/api-keys-oauth-clients';

type KeyRec = KeyRow & { secretHash: string };
type ClientRec = ClientRow & { secretHash: string };

export class InMemoryCredentials implements CredentialsRepository {
  readonly keys: KeyRec[] = [];
  readonly clients: ClientRec[] = [];
  tenants = new Set<string>();
  failNext = false;
  private n = 0;
  private id(): string { this.n += 1; return `00000000-0000-4000-8000-${String(this.n).padStart(12, '0')}`; }
  private paged<T extends { id: string; tenantId: string }>(all: T[], p: Page): Paged<T> {
    const rows = all.filter((r) => !p.tenantId || r.tenantId === p.tenantId).reverse();
    let from = 0;
    if (p.cursor) {
      const id = Buffer.from(p.cursor, 'base64url').toString('utf8');
      if (!/^[0-9a-f-]{36}$/.test(id)) throw new Error('CURSOR_INVALID');
      from = rows.findIndex((r) => r.id === id) + 1;
    }
    const items = rows.slice(from, from + p.limit);
    return { items, nextCursor: from + p.limit < rows.length ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async listKeys(p: Page): Promise<Paged<KeyRow>> { return this.paged(this.keys, p); }
  async countLiveKeys(t: string, now: Date): Promise<number> { return this.keys.filter((k) => k.tenantId === t && !k.revokedAt && (!k.expiresAt || k.expiresAt > now)).length; }
  async createKey(k: { tenantId: string; keyId: string; name: string; secretHash: string; allowedOperations: string[]; expiresAt?: Date }): Promise<KeyRow> {
    if (this.failNext) { this.failNext = false; throw new Error('DISK_FULL'); }
    const row: KeyRec = { id: this.id(), tenantId: k.tenantId, keyId: k.keyId, name: k.name, secretHash: k.secretHash, allowedOperations: k.allowedOperations, expiresAt: k.expiresAt, createdAt: new Date() };
    this.keys.push(row);
    return row;
  }
  async rotateKey(o: { tenantId: string; keyId: string; secretHash: string }): Promise<KeyRow | undefined> {
    const k = this.keys.find((x) => x.tenantId === o.tenantId && x.keyId === o.keyId && !x.revokedAt);
    if (k) k.secretHash = o.secretHash;
    return k;
  }
  async revokeKey(o: { tenantId: string; keyId: string; at: Date }): Promise<KeyRow | undefined> {
    const k = this.keys.find((x) => x.tenantId === o.tenantId && x.keyId === o.keyId);
    if (k && !k.revokedAt) k.revokedAt = o.at;
    return k;
  }
  async listClients(p: Page): Promise<Paged<ClientRow>> { return this.paged(this.clients, p); }
  async countClients(t: string): Promise<number> { return this.clients.filter((c) => c.tenantId === t).length; }
  async createClient(c: { tenantId: string; clientId: string; name: string; secretHash: string; redirectUris: string[]; scopes: string[] }): Promise<ClientRow> {
    const row: ClientRec = { id: this.id(), tenantId: c.tenantId, clientId: c.clientId, name: c.name, secretHash: c.secretHash, redirectUris: c.redirectUris, scopes: c.scopes, createdAt: new Date() };
    this.clients.push(row);
    return row;
  }
  async deleteClient(o: { tenantId: string; clientId: string }): Promise<ClientRow | undefined> {
    const i = this.clients.findIndex((c) => c.tenantId === o.tenantId && c.clientId === o.clientId);
    return i < 0 ? undefined : this.clients.splice(i, 1)[0];
  }
  async tenantExists(t: string): Promise<boolean> { return this.tenants.has(t); }
}
