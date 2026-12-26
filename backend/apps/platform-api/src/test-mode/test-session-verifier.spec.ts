/**
 * @file    test-session-verifier.spec.ts
 * @module  Platform API test mode
 *
 * @description
 * Tests of the test-mode sign-in stand-in. In plain words: these tests prove the stand-in cannot be switched on outside the
 * test environment, accepts only the configured test tokens, and gives each token only the rights of its role.
 *
 * @tc       TC-TEN01-004-S01 (supporting)
 * @story    US-TEN01-004
 * @ac       AC-SEC-PADM-04-01, AC-SEC-PLT-62
 * @contract API-TEN-01
 * @subtask  ST-TEN01-004-BE-01
 */
import { TestModeSessions } from './test-session-verifier';

const TOKENS = { admin: 'admin-token-0123456789', tenant: 'tenant-token-0123456789' };
const TENANT = '00000000-0000-4000-8000-000000000042';

describe('TestModeSessions (the sign-in stand-in)', () => {
  it.each(['production', 'staging', 'development', '', 'TEST'])('refuses to be made when the environment is %j', (env) => {
    expect(() => new TestModeSessions(env, TOKENS)).toThrow('TEST_MODE_FORBIDDEN');
  });

  it('refuses tokens that are too short or equal', () => {
    expect(() => new TestModeSessions('test', { admin: 'short', tenant: TOKENS.tenant })).toThrow('TEST_MODE_TOKENS_INVALID');
    expect(() => new TestModeSessions('test', { admin: TOKENS.admin, tenant: TOKENS.admin })).toThrow('TEST_MODE_TOKENS_INVALID');
  });

  it('knows the platform administrator and the tenant administrator of a named tenant', async () => {
    const s = new TestModeSessions('test', TOKENS);
    expect(await s.verify(TOKENS.admin)).toMatchObject({ ok: true, session: { role: 'A3' } });
    const t = await s.verify(`${TOKENS.tenant}.${TENANT}`);
    expect(t).toMatchObject({ ok: true, session: { role: 'A4', tenantId: TENANT } });
  });

  it('refuses a missing, wrong or malformed credential, and a tenant token with no valid tenant id', async () => {
    const s = new TestModeSessions('test', TOKENS);
    for (const c of [undefined, '', 'nope', `${TOKENS.admin}x`, TOKENS.tenant, `${TOKENS.tenant}.not-a-uuid`]) {
      expect(await s.verify(c)).toMatchObject({ ok: false });
    }
  });

  it('gives the administrator all tenant rights and the tenant administrator reading, settings and export of their own tenant', async () => {
    const s = new TestModeSessions('test', TOKENS);
    const a = (await s.verify(TOKENS.admin)) as { session: { userId: string; tenantId: string } };
    const t = (await s.verify(`${TOKENS.tenant}.${TENANT}`)) as { session: { userId: string; tenantId: string } };
    expect(await s.rightsOf(a.session.userId, a.session.tenantId)).toEqual(['tenant:create', 'tenant:read', 'tenant:suspend', 'tenant:reactivate', 'tenant:delete', 'tenant:update', 'tenant:isolation', 'tenant:keys', 'tenant:region', 'session:read', 'ai:read', 'ai:manage', 'storage:read', 'storage:manage', 'engines:read', 'engines:manage', 'routing:read', 'routing:write', 'prompts:read', 'prompts:write', 'golden:read', 'golden:write', 'guardrails:read', 'guardrails:write', 'pipelines:read', 'pipelines:run', 'pipelines:configure', 'jobs:read', 'jobs:rerun', 'jobs:cancel', 'health:read', 'plans:read', 'plans:write', 'quota:read', 'quota:write', 'usage:read', 'licence:read', 'licence:write', 'statements:read', 'statements:export', 'statements:adjust', 'keys:read', 'oauth:read', 'developer:read', 'portal:read', 'portal:write', 'audit:read', 'audit:export', 'analytics:read']);
    expect(await s.rightsOf(t.session.userId, t.session.tenantId)).toEqual(['tenant:read', 'tenant:settings', 'tenant:export', 'workspace:read', 'workspace:create', 'workspace:update', 'workspace:delete', 'access:read', 'access:manage', 'session:read', 'links:create', 'routing:read', 'routing:write', 'prompts:read', 'prompts:write', 'golden:read', 'golden:write', 'guardrails:read', 'guardrails:write', 'pipelines:read', 'pipelines:run', 'pipelines:configure', 'jobs:read', 'jobs:rerun', 'jobs:cancel', 'health:read', 'plans:read', 'quota:read', 'usage:read', 'statements:read', 'statements:export', 'keys:read', 'keys:write', 'oauth:read', 'oauth:write', 'developer:read', 'portal:read', 'documents:create', 'documents:read', 'documents:update', 'documents:delete', 'documents:download', 'audit:read', 'audit:export', 'review:read', 'review:approve', 'publish:publish', 'feedback:read', 'feedback:write', 'feedback:manage']);
    expect(await s.rightsOf('someone-else', TENANT)).toEqual([]);
  });
});
