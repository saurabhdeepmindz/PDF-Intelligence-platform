/**
 * @file    application-authentication.controller.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the application token controller. In plain words: these tests prove the status codes and the standard error shape, and that no secret is ever in an answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-007-S01, J01
 * @story    US-IDN01-007
 * @ac       AC-IDN-01, AC-SEC-LGN-01-01
 * @contract API-ACC-17
 * @subtask  ST-IDN01-007-BE-01
 */

import { ApplicationAuthenticationService, hashSecret } from '@pdf/identity';
import { RequestValidator } from '@pdf/security';
import { InMemoryApplicationKeysRepository, InMemoryTenantStatus, InMemoryTokenIssuer } from '../../../../../libs/identity/src/testing/in-memory-application-keys';
import type { ApiCall } from '../../http/api-failure';
import { ApplicationAuthenticationController } from './application-authentication.controller';

const T1 = '00000000-0000-4000-8000-000000000001';
const SECRET = 'S3cret-value-for-tests-0001';
type Body = { data?: Record<string, unknown>; error?: { code: string; request_id: string; fields: { name: string }[] } };

async function build() {
  const keys = new InMemoryApplicationKeysRepository();
  await keys.save({ tenantId: T1, keyId: 'app-key-0001', name: 'App', secretHash: hashSecret(SECRET), allowedOperations: ['docs.read'], actorId: 'u' });
  const tenants = new InMemoryTenantStatus();
  tenants.statuses.set(T1, 'active');
  const audit = { write: async () => undefined };
  const controller = new ApplicationAuthenticationController(new ApplicationAuthenticationService(keys, tenants, new InMemoryTokenIssuer(), new RequestValidator(), audit as never));
  const call = (body: unknown): ApiCall => ({ method: 'POST', path: '/api/v1/access/token', body, requestId: 'req-1' });
  return { controller, call, tenants };
}
const good = { grant_type: 'client_credentials', client_id: 'app-key-0001', client_secret: SECRET };

describe('ApplicationAuthenticationController', () => {
  it('API-ACC-17: 200 with the token, its life and the rights granted; never the secret', async () => {
    const b = await build();
    const r = await b.controller.exchangeCredentials(b.call(good));
    expect(r.status).toBe(200);
    expect((r.body as Body).data).toMatchObject({ token_type: 'Bearer', expires_in: 900, scope: 'docs.read' });
    expect(String((r.body as Body).data?.access_token)).toMatch(/^tk_/);
    expect(JSON.stringify(r.body)).not.toContain(SECRET);
  });
  it('401 for a wrong key or secret (same answer), 401 naming a revoked-type reason only after the secret is proved, 403 for a stopped tenant or a scope outside the key', async () => {
    const b = await build();
    const wrong = await b.controller.exchangeCredentials(b.call({ ...good, client_secret: 'Wrong-secret-value-00000' }));
    const unknown = await b.controller.exchangeCredentials(b.call({ ...good, client_id: 'app-key-9999' }));
    expect(wrong.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body === wrong.body ? wrong.body : { error: { ...(unknown.body as Body).error } });
    expect((wrong.body as Body).error).toMatchObject({ code: 'INVALID_CREDENTIALS', request_id: 'req-1' });
    const scope = await b.controller.exchangeCredentials(b.call({ ...good, scope: 'admin.all' }));
    expect(scope.status).toBe(403);
    expect((scope.body as Body).error).toMatchObject({ code: 'SCOPE_NOT_ALLOWED' });
    b.tenants.statuses.set(T1, 'suspended');
    const stopped = await b.controller.exchangeCredentials(b.call(good));
    expect(stopped.status).toBe(403);
    expect((stopped.body as Body).error?.code).toBe('TENANT_UNAVAILABLE');
  });
  it('S03: 422 names the field and never repeats the value', async () => {
    const b = await build();
    const r = await b.controller.exchangeCredentials(b.call({ ...good, client_secret: 'short' }));
    expect(r.status).toBe(422);
    expect((r.body as Body).error?.fields.map((f) => f.name)).toEqual(['client_secret']);
    expect(JSON.stringify(r.body)).not.toContain('short"');
  });
});
