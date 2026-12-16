/**
 * @file    api-keys-oauth-clients.service.spec.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Tests of the key and OAuth client service. In plain words: a tenant administrator makes, rotates and ends keys and clients of its own tenant; the secret is shown once and kept only as a hash; another tenant never sees them; every change and refusal is recorded without the secret.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-007
 * @ac       AC-DEV-19, AC-DEV-20, AC-DEV-21, AC-DEV-22, AC-DEV-23, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03, AC-SEC-DEV-04
 * @contract API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07
 * @subtask  ST-DEV01-007-BE-02
 */


import { secretMatches } from '@pdf/identity';
import { RequestValidator } from '@pdf/security';
import { MAX_CLIENTS_PER_TENANT, MAX_KEYS_PER_TENANT } from '../credential-rules';
import { InMemoryCredentials } from '../testing/in-memory-credentials';
import { ApiKeysOauthClientsService } from './api-keys-oauth-clients.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const TB = { userId: 'tb-1', tenantId: T2, role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1, role: 'A5' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

function build() {
  const repo = new InMemoryCredentials();
  repo.tenants = new Set([T1, T2]);
  const written: Record<string, unknown>[] = [];
  const service = new ApiKeysOauthClientsService(repo, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, () => new Date('2026-12-16T10:00:00Z'));
  return { repo, written, service };
}

describe('createApplicationKey (API-ACC-10)', () => {
  it('shows the secret once, keeps only its hash, and writes the audit entry without the secret', async () => {
    const s = build();
    const k = await s.service.createApplicationKey(TA, { name: 'Intake app', allowed_operations: ['documents:write'], expires_at: '2027-06-01T00:00:00Z' });
    expect(k.secret).toBeTruthy();
    expect(k).toMatchObject({ name: 'Intake app', tenantId: T1, status: 'active', allowedOperations: ['documents:write'] });
    expect(secretMatches(k.secret as string, s.repo.keys[0].secretHash)).toBe(true);
    expect(JSON.stringify(s.repo.keys)).not.toContain(k.secret);
    expect(JSON.stringify(s.written)).not.toContain(k.secret);
    expect(s.written.at(-1)).toMatchObject({ action: 'credential.key_created', tenantId: T1, result: 'success', targetId: k.keyId });
  });
  it('is for a tenant administrator only', async () => {
    const s = build();
    expect(await code(s.service.createApplicationKey(ADMIN, { name: 'Support key' }))).toBe('FORBIDDEN');
    expect(await code(s.service.createApplicationKey(OTHER, { name: 'Other key' }))).toBe('FORBIDDEN');
    expect(s.repo.keys).toHaveLength(0);
  });
  it('refuses wrong fields, a wrong list item and a bad expiry, and stores nothing', async () => {
    const s = build();
    expect(await code(s.service.createApplicationKey(TA, {}))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.createApplicationKey(TA, { name: 'x' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.createApplicationKey(TA, { name: 'Good name', extra: 1 }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.createApplicationKey(TA, { name: 'Good name', allowed_operations: ['a b'] }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.createApplicationKey(TA, { name: 'Good name', expires_at: '2020-01-01T00:00:00Z' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.createApplicationKey(TA, 'text'))).toBe('VALIDATION_FAILED');
    expect(s.repo.keys).toHaveLength(0);
    expect(s.written.every((w) => w.result === 'refused')).toBe(true);
  });
  it('stops at the most keys a tenant may hold, not counting ended ones', async () => {
    const s = build();
    for (let i = 0; i < MAX_KEYS_PER_TENANT; i += 1) await s.service.createApplicationKey(TA, { name: `Key number ${i}` });
    expect(await code(s.service.createApplicationKey(TA, { name: 'One too many' }))).toBe('CREDENTIAL_LIMIT');
    await s.service.revokeApplicationKey(TA, { key_id: s.repo.keys[0].keyId });
    expect((await s.service.createApplicationKey(TA, { name: 'After an end' })).secret).toBeTruthy();
    expect((await s.service.createApplicationKey(TB, { name: 'Other tenant' })).tenantId).toBe(T2);
  });
});

describe('listApplicationKeys (API-ACC-09)', () => {
  it('shows a tenant administrator its own keys, newest first, with no secret or hash, and the platform administrator any tenant', async () => {
    const s = build();
    await s.service.createApplicationKey(TA, { name: 'First key' });
    await s.service.createApplicationKey(TA, { name: 'Second key' });
    await s.service.createApplicationKey(TB, { name: 'Other tenants key' });
    const mine = await s.service.listApplicationKeys(TA, {});
    expect(mine.items.map((k) => k.name)).toEqual(['Second key', 'First key']);
    expect(JSON.stringify(mine)).not.toMatch(/secret|hash/i);
    expect((await s.service.listApplicationKeys(ADMIN, {})).items).toHaveLength(3);
    expect((await s.service.listApplicationKeys(ADMIN, { tenant_id: T2 })).items.map((k) => k.name)).toEqual(['Other tenants key']);
  });
  it('answers not found for another tenant or an unknown one, and refuses other roles and wrong fields', async () => {
    const s = build();
    expect(await code(s.service.listApplicationKeys(TA, { tenant_id: T2 }))).toBe('NOT_FOUND');
    expect(await code(s.service.listApplicationKeys(ADMIN, { tenant_id: '00000000-0000-4000-8000-0000000000ff' }))).toBe('NOT_FOUND');
    expect(await code(s.service.listApplicationKeys(OTHER, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.listApplicationKeys(TA, { q: 'x' }))).toBe('VALIDATION_FAILED');
  });
  it('pages without repeating a key and shows the last-used time and status', async () => {
    const s = build();
    for (let i = 0; i < 3; i += 1) await s.service.createApplicationKey(TA, { name: `Key number ${i}` });
    s.repo.keys[1].lastUsedAt = new Date('2026-12-15T00:00:00Z');
    const a = await s.service.listApplicationKeys(TA, { limit: 2 });
    const b = await s.service.listApplicationKeys(TA, { limit: 2, cursor: a.nextCursor });
    expect(new Set([...a.items, ...b.items].map((k) => k.keyId)).size).toBe(3);
    expect([...a.items, ...b.items].find((k) => k.lastUsedAt)?.lastUsedAt).toEqual(new Date('2026-12-15T00:00:00Z'));
    expect(await code(s.service.listApplicationKeys(TA, { cursor: Buffer.from('nope').toString('base64url') }))).toBe('CURSOR_INVALID');
  });
});

describe('rotateApplicationKey (API-ACC-11) and revokeApplicationKey (API-ACC-12)', () => {
  it('rotate gives a new secret once and the old secret stops working', async () => {
    const s = build();
    const made = await s.service.createApplicationKey(TA, { name: 'Rotating key' });
    const again = await s.service.rotateApplicationKey(TA, { key_id: made.keyId });
    expect(again.secret).not.toBe(made.secret);
    expect(secretMatches(made.secret as string, s.repo.keys[0].secretHash)).toBe(false);
    expect(secretMatches(again.secret as string, s.repo.keys[0].secretHash)).toBe(true);
    expect(s.written.at(-1)).toMatchObject({ action: 'credential.key_rotated', targetId: made.keyId });
    expect(JSON.stringify(s.written)).not.toContain(again.secret);
  });
  it('revoke ends the key at once, keeps its first revoke time, and a revoked key cannot be rotated', async () => {
    const s = build();
    const made = await s.service.createApplicationKey(TA, { name: 'Ending key' });
    const first = await s.service.revokeApplicationKey(TA, { key_id: made.keyId });
    expect(first.status).toBe('revoked');
    expect(first.secret).toBeUndefined();
    expect((await s.service.revokeApplicationKey(TA, { key_id: made.keyId })).revokedAt).toEqual(first.revokedAt);
    expect(await code(s.service.rotateApplicationKey(TA, { key_id: made.keyId }))).toBe('KEY_NOT_FOUND');
  });
  it('never reaches the key of another tenant, and refuses the platform administrator and wrong identifiers', async () => {
    const s = build();
    const made = await s.service.createApplicationKey(TA, { name: 'Private key' });
    expect(await code(s.service.rotateApplicationKey(TB, { key_id: made.keyId }))).toBe('KEY_NOT_FOUND');
    expect(await code(s.service.revokeApplicationKey(TB, { key_id: made.keyId }))).toBe('KEY_NOT_FOUND');
    expect(s.repo.keys[0].revokedAt).toBeUndefined();
    expect(await code(s.service.revokeApplicationKey(ADMIN, { key_id: made.keyId }))).toBe('FORBIDDEN');
    expect(await code(s.service.revokeApplicationKey(TA, { key_id: "x' OR '1'='1" }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.revokeApplicationKey(TA, { key_id: 'key_000000000000' }))).toBe('KEY_NOT_FOUND');
  });
});

describe('OAuth clients (API-DEV-05, 06, 07)', () => {
  const body = { name: 'Web portal', redirect_uris: ['https://app.example.com/cb'], scopes: ['documents:read', 'jobs:read'] };
  it('makes a client with the secret shown once, lists it without the secret, and deletes it', async () => {
    const s = build();
    const c = await s.service.createOauthClient(TA, body);
    expect(c).toMatchObject({ name: 'Web portal', tenantId: T1, scopes: ['documents:read', 'jobs:read'] });
    expect(secretMatches(c.secret as string, s.repo.clients[0].secretHash)).toBe(true);
    expect(JSON.stringify(await s.service.listOauthClients(TA, {}))).not.toMatch(/secret|hash/i);
    expect((await s.service.deleteOauthClient(TA, { client_id: c.clientId })).clientId).toBe(c.clientId);
    expect(s.repo.clients).toHaveLength(0);
    expect(s.written.map((w) => w.action)).toEqual(['credential.client_created', 'credential.client_deleted']);
    expect(JSON.stringify(s.written)).not.toContain(c.secret);
  });
  it('refuses wrong addresses, unknown scopes, unknown fields and other roles', async () => {
    const s = build();
    expect(await code(s.service.createOauthClient(TA, { ...body, redirect_uris: ['http://app.example.com/cb'] }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.createOauthClient(TA, { ...body, scopes: ['admin:all'] }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.createOauthClient(TA, { ...body, extra: 1 }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.createOauthClient(TA, { name: 'No lists' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.createOauthClient(ADMIN, body))).toBe('FORBIDDEN');
    expect(s.repo.clients).toHaveLength(0);
  });
  it('keeps clients apart by tenant and stops at the most a tenant may hold', async () => {
    const s = build();
    const c = await s.service.createOauthClient(TA, body);
    expect((await s.service.listOauthClients(TB, {})).items).toEqual([]);
    expect(await code(s.service.deleteOauthClient(TB, { client_id: c.clientId }))).toBe('CLIENT_NOT_FOUND');
    expect(s.repo.clients).toHaveLength(1);
    for (let i = 1; i < MAX_CLIENTS_PER_TENANT; i += 1) await s.service.createOauthClient(TA, body);
    expect(await code(s.service.createOauthClient(TA, body))).toBe('CREDENTIAL_LIMIT');
  });
});
