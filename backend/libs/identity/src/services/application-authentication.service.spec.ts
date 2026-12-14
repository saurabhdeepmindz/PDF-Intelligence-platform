/**
 * @file    application-authentication.service.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the token call rules. In plain words: these tests prove a valid key gets a token, that a wrong key and a wrong secret look the same to a stranger, that a revoked, expired or stopped key is refused with its reason, that rights are narrowed to what the key allows, and that no secret ever reaches the audit trail.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-007-S01 to S05, J01
 * @story    US-IDN01-007
 * @ac       AC-IDN-01, AC-IDN-02, AC-SEC-LGN-01-01, AC-SEC-LGN-01-02
 * @contract API-ACC-17
 * @subtask  ST-IDN01-007-BE-02
 */

import { RequestValidator } from '@pdf/security';
import { hashSecret } from '../application-authentication-rules';
import { InMemoryApplicationKeysRepository, InMemoryTenantStatus, InMemoryTokenIssuer } from '../testing/in-memory-application-keys';
import { ApplicationAuthenticationService } from './application-authentication.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const SECRET = 'S3cret-value-for-tests-0001';
const NOW = new Date('2026-12-14T10:00:00Z');
const body = (over: Record<string, unknown> = {}) => ({ grant_type: 'client_credentials', client_id: 'app-key-0001', client_secret: SECRET, ...over });

async function build(opts: { auditDown?: boolean; key?: Partial<{ allowedOperations: string[]; expiresAt: Date }>; revoked?: boolean; status?: string } = {}) {
  const keys = new InMemoryApplicationKeysRepository();
  const rec = await keys.save({ tenantId: T1, keyId: 'app-key-0001', name: 'Test app', secretHash: hashSecret(SECRET), actorId: 'u', ...opts.key });
  if (opts.revoked) keys.rows.set('app-key-0001', { ...rec, revokedAt: new Date('2026-12-01T00:00:00Z') });
  const tenants = new InMemoryTenantStatus();
  tenants.statuses.set(T1, opts.status ?? 'active');
  const issuer = new InMemoryTokenIssuer();
  const rows: Record<string, unknown>[] = [];
  const audit = { write: async (e: Record<string, unknown>) => { if (opts.auditDown) throw new Error('AUDIT_DOWN'); rows.push(e); } };
  const service = new ApplicationAuthenticationService(keys, tenants, issuer, new RequestValidator(), audit as never, () => NOW);
  return { service, keys, issuer, rows };
}
const codeOf = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('ApplicationAuthenticationService', () => {
  it('J01 / AC-IDN-01: a valid key gets a short-lived bearer token and the use is noted and audited', async () => {
    const b = await build();
    const g = await b.service.exchangeCredentials(body());
    expect(g).toMatchObject({ tokenType: 'Bearer', expiresIn: 900 });
    expect(g.accessToken).toMatch(/^tk_/);
    expect(b.issuer.issued.get(g.accessToken)).toMatchObject({ clientId: 'app-key-0001', tenantId: T1 });
    expect(b.keys.touched).toEqual(['app-key-0001']);
    expect(b.rows[0]).toMatchObject({ action: 'application.token_issued', result: 'success', tenantId: T1, actorId: 'app-key-0001' });
  });
  it('S01: an unknown key and a wrong secret give the same refusal, so a stranger learns nothing', async () => {
    const b = await build();
    expect(await codeOf(b.service.exchangeCredentials(body({ client_id: 'app-key-9999' })))).toBe('INVALID_CREDENTIALS');
    expect(await codeOf(b.service.exchangeCredentials(body({ client_secret: 'Wrong-secret-value-00000' })))).toBe('INVALID_CREDENTIALS');
    expect(b.rows.map((r) => r.result)).toEqual(['refused', 'refused']);
    expect(b.keys.touched).toHaveLength(0);
    expect(b.issuer.issued.size).toBe(0);
  });
  it('AC-SEC-LGN-01-01: no secret ever appears in an audit entry or an error, on success or refusal', async () => {
    const b = await build();
    await b.service.exchangeCredentials(body());
    const wrong = 'Wrong-secret-value-00000';
    const err = await b.service.exchangeCredentials(body({ client_secret: wrong })).catch((e: Error) => e);
    await b.service.exchangeCredentials(body({ client_secret: 'bad secret with spaces' })).catch(() => undefined);
    const all = JSON.stringify([b.rows, String(err), err]);
    for (const secret of [SECRET, wrong, 'bad secret with spaces']) expect(all).not.toContain(secret);
  });
  it('a revoked key, an expired key and a stopped tenant are refused with the reason (only after the secret is proved)', async () => {
    expect(await codeOf((await build({ revoked: true })).service.exchangeCredentials(body()))).toBe('KEY_REVOKED');
    expect(await codeOf((await build({ key: { expiresAt: new Date('2026-12-14T09:59:59Z') } })).service.exchangeCredentials(body()))).toBe('KEY_EXPIRED');
    expect(await codeOf((await build({ key: { expiresAt: new Date('2026-12-14T10:00:01Z') } })).service.exchangeCredentials(body()))).toBe('OK');
    for (const status of ['suspended', 'deleting', 'removed']) expect(await codeOf((await build({ status })).service.exchangeCredentials(body()))).toBe('TENANT_UNAVAILABLE');
    const wrongSecretOnRevoked = await build({ revoked: true });
    expect(await codeOf(wrongSecretOnRevoked.service.exchangeCredentials(body({ client_secret: 'Wrong-secret-value-00000' })))).toBe('INVALID_CREDENTIALS');
  });
  it('AC-IDN-02: the rights are narrowed to what the key allows', async () => {
    const b = await build({ key: { allowedOperations: ['docs.read', 'docs.write'] } });
    expect((await b.service.exchangeCredentials(body())).scope).toBe('docs.read docs.write');
    expect((await b.service.exchangeCredentials(body({ scope: 'docs.read' }))).scope).toBe('docs.read');
    const e = await b.service.exchangeCredentials(body({ scope: 'docs.read admin.all' })).catch((x: Error & { fields?: { field: string }[] }) => x);
    expect((e as Error).message).toBe('SCOPE_NOT_ALLOWED');
    expect((e as { fields: { field: string }[] }).fields.map((f) => f.field)).toEqual(['scope']);
    const open = await build();
    expect((await open.service.exchangeCredentials(body({ scope: 'anything.here' }))).scope).toBe('anything.here');
    expect((await open.service.exchangeCredentials(body())).scope).toBeUndefined();
  });
  it('S03: a wrong field, an unknown field or a hostile value is refused before any key is read, naming only the field', async () => {
    const b = await build();
    for (const bad of [{ grant_type: 'password' }, { client_id: "x';--" }, { client_secret: 'short' }, { extra: 1 }, { scope: 'A B;' }]) {
      const e = await b.service.exchangeCredentials(body(bad)).catch((x: Error) => x) as Error & { fields?: unknown[] };
      expect(e.fields?.length).toBeGreaterThan(0);
    }
    expect(b.keys.touched).toHaveLength(0);
    expect(b.rows.every((r) => r.result === 'refused')).toBe(true);
  });
  it('S04: when the audit cannot be written no token is handed out', async () => {
    const b = await build({ auditDown: true });
    await expect(b.service.exchangeCredentials(body())).rejects.toThrow('AUDIT_DOWN');
    expect(b.keys.touched).toHaveLength(0);
  });
});
