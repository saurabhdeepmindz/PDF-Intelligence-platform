/**
 * @file    compose.spec.ts
 * @module  Platform API
 *
 * @description
 * Tests of the start-up wiring. In plain words: these tests prove the API cannot start with the sign-in stand-in outside the test
 * environment, and that in test mode the whole stack answers over HTTP (401 without sign-in, 403 for a tenant administrator who
 * creates a tenant, 201 for the platform administrator), against the real test database when one is configured.
 *
 * @tc       TC-TEN01-004-S01 (supporting)
 * @story    US-TEN01-004
 * @ac       AC-SEC-PADM-04-01, AC-SEC-PLT-62
 * @contract API-TEN-01
 * @subtask  ST-TEN01-004-BE-01
 */
import * as http from 'node:http';
import type { AddressInfo } from 'node:net';
import { createDatabaseClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../libs/db/src/test-database';
import { composePlatformApi, TEST_PLAN_ID } from './compose';

const TOKENS = { admin: 'admin-token-0123456789', tenant: 'tenant-token-0123456789' };

describe('composePlatformApi', () => {
  it.each(['production', 'staging', 'development'])('refuses to start in %s while sign-in is not built', (environment) => {
    expect(() => composePlatformApi({ environment, db: {} as never, tokens: TOKENS })).toThrow('PLATFORM_API_NOT_WIRED');
  });
});

describeWithDatabase('the whole stack over HTTP (test mode)', () => {
  const db = createDatabaseClient(TEST_DATABASE_URL as string);
  const server = http.createServer();
  let base = '';
  const call = async (method: string, path: string, token?: string, body?: unknown) => {
    const res = await fetch(base + path, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, json: await res.json() };
  };

  beforeAll(async () => {
    await db.plan.upsert({ where: { id: TEST_PLAN_ID }, update: {}, create: { id: TEST_PLAN_ID, code: 'test-plan-http', name: 'Test plan (HTTP)' } });
    const router = composePlatformApi({ environment: 'test', db, tokens: TOKENS, testClientSecret: 'client-secret-0123456789' });
    server.on('request', (q, r) => { void router.handle(q, r); });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(async () => { await new Promise<void>((r) => server.close(() => r())); await db.$disconnect(); });

  const fresh = () => ({ name: `Http Tenant ${Math.random()}`, shortCode: `H${Math.floor(Math.random() * 1e7)}`, isolationTier: 'shared', region: 'in-mumbai', planId: TEST_PLAN_ID });

  it('answers 401 with no sign-in, 403 to a tenant administrator who creates, 201 to the platform administrator', async () => {
    expect((await call('POST', '/api/v1/tenants', undefined, fresh())).status).toBe(401);
    const tenantToken = `${TOKENS.tenant}.00000000-0000-4000-8000-000000000042`;
    expect((await call('POST', '/api/v1/tenants', tenantToken, fresh())).status).toBe(403);
    const made = await call('POST', '/api/v1/tenants', TOKENS.admin, fresh());
    expect(made.status).toBe(201);
    expect(made.json.data.status).toBe('onboarding');
    expect((await call('GET', `/api/v1/tenants/${made.json.data.id}`, TOKENS.admin)).json.data.id).toBe(made.json.data.id);
  });
});
