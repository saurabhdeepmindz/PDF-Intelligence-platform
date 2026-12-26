/**
 * @file    test-session-verifier.ts
 * @module  Platform API test mode
 *
 * @description
 * Stand-in for sign-in while the sign-in story (module IDN) is not built. In plain words: it knows two fixed test tokens, one for a
 * platform administrator and one for a tenant administrator, so the contract tests can call the API. It cannot be made unless the
 * environment is exactly "test", and the tokens come from settings, never from source. Remove it when sign-in exists.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-01
 * @status  built
 */
import { createHash, timingSafeEqual } from 'node:crypto';
import type { RightsLookup, SessionCheck, SessionVerifierPort } from '../guards/access.guard';

export interface TestTokens { admin: string; tenant: string }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ADMIN_USER = '00000000-0000-4000-8000-0000000000a3';
const TENANT_USER = '00000000-0000-4000-8000-0000000000a4';
const ADMIN_RIGHTS = ['tenant:create', 'tenant:read', 'tenant:suspend', 'tenant:reactivate', 'tenant:delete', 'tenant:update', 'tenant:isolation', 'tenant:keys', 'tenant:region', 'session:read', 'ai:read', 'ai:manage', 'storage:read', 'storage:manage', 'engines:read', 'engines:manage', 'routing:read', 'routing:write', 'prompts:read', 'prompts:write', 'golden:read', 'golden:write', 'guardrails:read', 'guardrails:write', 'pipelines:read', 'pipelines:run', 'pipelines:configure', 'jobs:read', 'jobs:rerun', 'jobs:cancel', 'health:read', 'plans:read', 'plans:write', 'quota:read', 'quota:write', 'usage:read', 'licence:read', 'licence:write', 'statements:read', 'statements:export', 'statements:adjust', 'keys:read', 'oauth:read', 'developer:read', 'portal:read', 'portal:write', 'audit:read', 'audit:export', 'analytics:read'] as const;
const sameText = (a: string, b: string): boolean => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

/**
 * TestModeSessions
 * Supports the story.
 * In plain words: a stand-in session check and rights table for tests only.
 *
 * @story    US-TEN01-004
 * @contract none
 * @ac       AC-SEC-PADM-04-01
 */
export class TestModeSessions implements SessionVerifierPort, RightsLookup {
  constructor(environment: string, private readonly tokens: TestTokens) {
    if (environment !== 'test') throw new Error('TEST_MODE_FORBIDDEN');
    if (tokens.admin.length < 16 || tokens.tenant.length < 16 || tokens.admin === tokens.tenant) throw new Error('TEST_MODE_TOKENS_INVALID');
  }

  /** A platform administrator token alone, or a tenant administrator token followed by `.` and the tenant id. */
  async verify(credential: string | undefined): Promise<SessionCheck> {
    if (!credential) return { ok: false, reason: 'NO_CREDENTIAL' };
    if (sameText(credential, this.tokens.admin)) return { ok: true, session: { userId: ADMIN_USER, tenantId: 'platform', sessionId: 'test-session-admin', role: 'A3' } };
    const dot = credential.indexOf('.');
    const tenantId = dot > 0 ? credential.slice(dot + 1) : '';
    if (dot > 0 && sameText(credential.slice(0, dot), this.tokens.tenant) && UUID.test(tenantId)) {
      return { ok: true, session: { userId: TENANT_USER, tenantId, sessionId: 'test-session-tenant', role: 'A4' } };
    }
    return { ok: false, reason: 'BAD_CREDENTIAL' };
  }

  async rightsOf(userId: string, _tenantId?: string): Promise<readonly string[]> {
    if (userId === ADMIN_USER) return [...ADMIN_RIGHTS];
    if (userId === TENANT_USER) return ['tenant:read', 'tenant:settings', 'tenant:export', 'workspace:read', 'workspace:create', 'workspace:update', 'workspace:delete', 'access:read', 'access:manage', 'session:read', 'links:create', 'routing:read', 'routing:write', 'prompts:read', 'prompts:write', 'golden:read', 'golden:write', 'guardrails:read', 'guardrails:write', 'pipelines:read', 'pipelines:run', 'pipelines:configure', 'jobs:read', 'jobs:rerun', 'jobs:cancel', 'health:read', 'plans:read', 'quota:read', 'usage:read', 'statements:read', 'statements:export', 'keys:read', 'keys:write', 'oauth:read', 'oauth:write', 'developer:read', 'portal:read', 'documents:create', 'documents:read', 'documents:update', 'documents:delete', 'documents:download', 'audit:read', 'audit:export', 'review:read', 'review:approve', 'publish:publish', 'feedback:read', 'feedback:write', 'feedback:manage'];
    return [];
  }
}
