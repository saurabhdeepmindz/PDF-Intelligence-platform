/**
 * @file    http-router.spec.ts
 * @module  Platform API
 *
 * @description
 * Tests of the HTTP adapter. In plain words: these tests prove each address and method reaches the right tenant call with the
 * right values, a bad body or an unknown address is refused in the standard way, and every answer carries the security headers.
 *
 * @tc       TC-TEN01-004-S01, TC-TEN01-004-S02 (supporting), TC-TEN01-004-V01
 * @story    US-TEN01-004
 * @ac       AC-SEC-PADM-04-03, AC-SEC-PLT-26, AC-SEC-PLT-28
 * @contract API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-05, API-TEN-06, API-TEN-07, API-TEN-08
 * @subtask  ST-TEN01-004-BE-01
 */
import * as http from 'node:http';
import type { AddressInfo } from 'node:net';
import { HttpRouter } from './http-router';
import type { ApiAnswer, ApiCall } from './api-failure';

const ID = '11111111-1111-4111-8111-111111111111';
type Method = 'create' | 'list' | 'get' | 'suspend' | 'reactivate' | 'requestDeletion' | 'cancelDeletion' | 'getCurrentTenant' | 'updateCurrentTenant' | 'createTenantExport' | 'updateTenant' | 'setIsolationTier' | 'setTenantKeys' | 'setTenantRegion' | 'exchangeCredentials' | 'listRoles' | 'listPermissions' | 'getHostRoleMap' | 'setHostRoleMap' | 'createSignedLink' | 'downloadByLink' | 'getCurrentUser' | 'getSecuritySettings' | 'setSecuritySettings' | 'createRole' | 'updateRole' | 'deleteRole' | 'listUsers' | 'getUser' | 'setUserRoles' | 'listWorkspaces' | 'createWorkspace' | 'updateWorkspace' | 'deleteWorkspace' | 'listAiProviders' | 'registerAiProvider' | 'updateAiProvider' | 'deleteAiProvider' | 'testAiProvider' | 'getAiRouting' | 'setAiRouting' | 'listPrompts' | 'createPromptVersion' | 'approvePromptVersion' | 'getAiCost' | 'listGoldenSets' | 'createGoldenSet' | 'runEvaluation' | 'getGuardrails' | 'setGuardrails' | 'listPipelines' | 'getPipeline' | 'runPipeline' | 'configurePipeline' | 'copyPipeline' | 'listJobs' | 'getJob' | 'rerunJob' | 'cancelJob' | 'getRoutingRules' | 'setRoutingRules' | 'listJobLogs' | 'getPlatformHealth' | 'listPlans' | 'createPlan' | 'changePlan' | 'getTenantQuota' | 'setTenantQuota' | 'getUsageSummary' | 'listLicences' | 'activateLicence' | 'listStatements' | 'createUsageExport' | 'searchAuditEvents' | 'createAuditExport' | 'getProcessingAnalytics' | 'addUsageAdjustment' | 'listApplicationKeys' | 'createApplicationKey' | 'rotateApplicationKey' | 'revokeApplicationKey' | 'listOauthClients' | 'createOauthClient' | 'deleteOauthClient' | 'listApiVersions' | 'getRateLimits' | 'listPortalContent' | 'updatePortalContent' | 'createDocument' | 'getDocumentStatus' | 'updateDocumentMetadata' | 'startResumableUpload' | 'uploadPart' | 'completeResumableUpload' | 'listProcessingProfiles' | 'ingestByReference' | 'createBatch' | 'listBatches' | 'getBatch';

function build(environment = 'test') {
  const calls: Array<{ method: Method; call: ApiCall }> = [];
  const answer = (): ApiAnswer => ({ status: 200, body: { data: 'ok' } });
  const controller = Object.fromEntries((['create', 'list', 'get', 'suspend', 'reactivate', 'requestDeletion', 'cancelDeletion', 'getCurrentTenant', 'updateCurrentTenant', 'createTenantExport', 'updateTenant', 'setIsolationTier', 'setTenantKeys', 'setTenantRegion', 'exchangeCredentials', 'listRoles', 'listPermissions', 'getHostRoleMap', 'setHostRoleMap', 'createSignedLink', 'downloadByLink', 'getCurrentUser', 'getSecuritySettings', 'setSecuritySettings', 'createRole', 'updateRole', 'deleteRole', 'listUsers', 'getUser', 'setUserRoles', 'listWorkspaces', 'createWorkspace', 'updateWorkspace', 'deleteWorkspace', 'listAiProviders', 'registerAiProvider', 'updateAiProvider', 'deleteAiProvider', 'testAiProvider', 'getAiRouting', 'setAiRouting', 'listPrompts', 'createPromptVersion', 'approvePromptVersion', 'getAiCost', 'listGoldenSets', 'createGoldenSet', 'runEvaluation', 'getGuardrails', 'setGuardrails', 'listPipelines', 'getPipeline', 'runPipeline', 'configurePipeline', 'copyPipeline', 'listJobs', 'getJob', 'rerunJob', 'cancelJob', 'getRoutingRules', 'setRoutingRules', 'listJobLogs', 'getPlatformHealth', 'listPlans', 'createPlan', 'changePlan', 'getTenantQuota', 'setTenantQuota', 'getUsageSummary', 'listLicences', 'activateLicence', 'listStatements', 'createUsageExport', 'searchAuditEvents', 'createAuditExport', 'getProcessingAnalytics', 'addUsageAdjustment', 'listApplicationKeys', 'createApplicationKey', 'rotateApplicationKey', 'revokeApplicationKey', 'listOauthClients', 'createOauthClient', 'deleteOauthClient', 'listApiVersions', 'getRateLimits', 'listPortalContent', 'updatePortalContent', 'createDocument', 'getDocumentStatus', 'updateDocumentMetadata', 'startResumableUpload', 'uploadPart', 'completeResumableUpload', 'listProcessingProfiles', 'ingestByReference', 'createBatch', 'listBatches', 'getBatch'] as Method[])
    .map((m) => [m, async (call: ApiCall) => { calls.push({ method: m, call }); return answer(); }])) as unknown as ConstructorParameters<typeof HttpRouter>[0];
  const router = new HttpRouter(controller, environment);
  const server = http.createServer((q, r) => { void router.handle(q, r); });
  return { calls, server };
}

async function send(server: http.Server, method: string, path: string, opts: { body?: string; headers?: Record<string, string> } = {}) {
  if (!server.listening) await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const port = (server.address() as AddressInfo).port;
  const res = await fetch(`http://127.0.0.1:${port}${path}`, { method, body: opts.body, headers: opts.headers });
  const text = await res.text();
  return { status: res.status, headers: res.headers, json: text ? JSON.parse(text) : undefined };
}

describe('HttpRouter', () => {
  let ctx: ReturnType<typeof build>;
  beforeEach(() => { ctx = build(); });
  afterEach(() => new Promise<void>((r) => ctx.server.close(() => r())));

  it.each([
    ['POST', '/api/v1/tenants', 'create'],
    ['GET', '/api/v1/tenants', 'list'],
    ['GET', `/api/v1/tenants/${ID}`, 'get'],
    ['DELETE', `/api/v1/tenants/${ID}`, 'requestDeletion'],
    ['POST', `/api/v1/tenants/${ID}/suspend`, 'suspend'],
    ['POST', `/api/v1/tenants/${ID}/reactivate`, 'reactivate'],
    ['POST', `/api/v1/tenants/${ID}/cancel-deletion`, 'cancelDeletion'],
    ['GET', '/api/v1/tenants/current', 'getCurrentTenant'],
    ['PATCH', '/api/v1/tenants/current', 'updateCurrentTenant'],
    ['POST', '/api/v1/tenants/current/exports', 'createTenantExport'],
    ['PATCH', `/api/v1/tenants/${ID}`, 'updateTenant'],
    ['PUT', `/api/v1/tenants/${ID}/isolation-tier`, 'setIsolationTier'],
    ['PUT', `/api/v1/tenants/${ID}/encryption-keys`, 'setTenantKeys'],
    ['PUT', `/api/v1/tenants/${ID}/region`, 'setTenantRegion'],
    ['POST', '/api/v1/access/token', 'exchangeCredentials'],
    ['GET', '/api/v1/access/permissions', 'listPermissions'],
    ['GET', '/api/v1/ai/routing', 'getAiRouting'],
    ['PUT', '/api/v1/ai/routing', 'setAiRouting'],
    ['GET', '/api/v1/ai/cost', 'getAiCost'],
    ['GET', '/api/v1/pipelines', 'listPipelines'],
    ['GET', '/api/v1/pipelines/profiles', 'listProcessingProfiles'],
    ['POST', '/api/v1/documents/by-reference', 'ingestByReference'],
    ['POST', '/api/v1/batches', 'createBatch'],
    ['GET', '/api/v1/batches', 'listBatches'],
    ['GET', '/api/v1/batches/00000000-0000-4000-8000-0000000d0c01', 'getBatch'],
    ['GET', '/api/v1/pipelines/00000000-0000-4000-8100-000000000001', 'getPipeline'],
    ['POST', '/api/v1/pipelines/00000000-0000-4000-8100-000000000001/runs', 'runPipeline'],
    ['PUT', '/api/v1/pipelines/00000000-0000-4000-8100-000000000001', 'configurePipeline'],
    ['POST', '/api/v1/pipelines/00000000-0000-4000-8100-000000000001/copy', 'copyPipeline'],
    ['GET', '/api/v1/jobs', 'listJobs'],
    ['GET', '/api/v1/jobs/00000000-0000-4000-8100-000000000001', 'getJob'],
    ['POST', '/api/v1/jobs/00000000-0000-4000-8100-000000000001/rerun', 'rerunJob'],
    ['GET', '/api/v1/jobs/00000000-0000-4000-8100-000000000001/logs', 'listJobLogs'],
    ['GET', '/api/v1/audit/health', 'getPlatformHealth'],
    ['GET', '/api/v1/usage/plans', 'listPlans'],
    ['POST', '/api/v1/usage/plans', 'createPlan'],
    ['PATCH', '/api/v1/usage/plans/00000000-0000-4000-8100-000000000001', 'changePlan'],
    ['GET', '/api/v1/usage/tenants/00000000-0000-4000-8100-000000000001/quota', 'getTenantQuota'],
    ['PUT', '/api/v1/usage/tenants/00000000-0000-4000-8100-000000000001/quota', 'setTenantQuota'],
    ['GET', '/api/v1/usage/summary', 'getUsageSummary'],
    ['GET', '/api/v1/usage/licences', 'listLicences'],
    ['PUT', '/api/v1/usage/licences/00000000-0000-4000-8100-000000000001', 'activateLicence'],
    ['GET', '/api/v1/usage/statements', 'listStatements'],
    ['POST', '/api/v1/usage/statements/exports', 'createUsageExport'],
    ['POST', '/api/v1/usage/statements/00000000-0000-4000-8000-000000000009/adjustments', 'addUsageAdjustment'],
    ['GET', '/api/v1/audit/events', 'searchAuditEvents'],
    ['GET', '/api/v1/access/keys', 'listApplicationKeys'],
    ['POST', '/api/v1/access/keys', 'createApplicationKey'],
    ['POST', '/api/v1/access/keys/key_0123456789ab/rotate', 'rotateApplicationKey'],
    ['DELETE', '/api/v1/access/keys/key_0123456789ab', 'revokeApplicationKey'],
    ['GET', '/api/v1/developer/oauth-clients', 'listOauthClients'],
    ['POST', '/api/v1/developer/oauth-clients', 'createOauthClient'],
    ['DELETE', '/api/v1/developer/oauth-clients/cli_0123456789ab', 'deleteOauthClient'],
    ['GET', '/api/v1/developer/versions', 'listApiVersions'],
    ['GET', '/api/v1/developer/limits', 'getRateLimits'],
    ['POST', '/api/v1/documents', 'createDocument'],
    ['POST', '/api/v1/documents/uploads', 'startResumableUpload'],
    ['PUT', '/api/v1/documents/uploads/00000000-0000-4000-8000-0000000d0c01/parts/3', 'uploadPart'],
    ['POST', '/api/v1/documents/uploads/00000000-0000-4000-8000-0000000d0c01/complete', 'completeResumableUpload'],
    ['GET', '/api/v1/documents/00000000-0000-4000-8000-0000000d0c01/status', 'getDocumentStatus'],
    ['PATCH', '/api/v1/documents/00000000-0000-4000-8000-0000000d0c01', 'updateDocumentMetadata'],
    ['GET', '/api/v1/developer/portal/content', 'listPortalContent'],
    ['PUT', '/api/v1/developer/portal/content/getting-started', 'updatePortalContent'],
    ['POST', '/api/v1/audit/exports', 'createAuditExport'],
    ['GET', '/api/v1/audit/analytics/processing', 'getProcessingAnalytics'],
    ['POST', '/api/v1/jobs/00000000-0000-4000-8100-000000000001/cancel', 'cancelJob'],
    ['GET', '/api/v1/pipelines/00000000-0000-4000-8100-000000000001/routing-rules', 'getRoutingRules'],
    ['PUT', '/api/v1/pipelines/00000000-0000-4000-8100-000000000001/routing-rules', 'setRoutingRules'],
    ['GET', '/api/v1/ai/guardrails', 'getGuardrails'],
    ['PUT', '/api/v1/ai/guardrails', 'setGuardrails'],
    ['GET', '/api/v1/ai/golden-sets', 'listGoldenSets'],
    ['POST', '/api/v1/ai/golden-sets', 'createGoldenSet'],
    ['POST', '/api/v1/ai/golden-sets/00000000-0000-4000-8d00-000000000001/runs', 'runEvaluation'],
    ['GET', '/api/v1/ai/prompts', 'listPrompts'],
    ['POST', '/api/v1/ai/prompts', 'createPromptVersion'],
    ['POST', '/api/v1/ai/prompts/00000000-0000-4000-a000-000000000001/approve', 'approvePromptVersion'],
    ['GET', '/api/v1/ai/providers', 'listAiProviders'],
    ['POST', '/api/v1/ai/providers', 'registerAiProvider'],
    ['PATCH', `/api/v1/ai/providers/${ID}`, 'updateAiProvider'],
    ['DELETE', `/api/v1/ai/providers/${ID}`, 'deleteAiProvider'],
    ['POST', `/api/v1/ai/providers/${ID}/test`, 'testAiProvider'],
    ['GET', '/api/v1/access/me', 'getCurrentUser'],
    ['GET', '/api/v1/access/security-settings', 'getSecuritySettings'],
    ['PUT', '/api/v1/access/security-settings', 'setSecuritySettings'],
    ['GET', '/api/v1/access/host-role-map', 'getHostRoleMap'],
    ['PUT', '/api/v1/access/host-role-map', 'setHostRoleMap'],
    ['GET', '/api/v1/access/roles', 'listRoles'],
    ['POST', '/api/v1/access/roles', 'createRole'],
    ['PUT', `/api/v1/access/roles/${ID}`, 'updateRole'],
    ['DELETE', `/api/v1/access/roles/${ID}`, 'deleteRole'],
    ['GET', '/api/v1/access/users', 'listUsers'],
    ['GET', `/api/v1/access/users/${ID}`, 'getUser'],
    ['PUT', `/api/v1/access/users/${ID}/roles`, 'setUserRoles'],
    ['GET', '/api/v1/tenants/current/workspaces', 'listWorkspaces'],
    ['POST', '/api/v1/tenants/current/workspaces', 'createWorkspace'],
    ['PATCH', `/api/v1/tenants/current/workspaces/${ID}`, 'updateWorkspace'],
    ['DELETE', `/api/v1/tenants/current/workspaces/${ID}`, 'deleteWorkspace'],
  ])('%s %s reaches %s', async (method, path, target) => {
    const r = await send(ctx.server, method, path, { body: method === 'GET' ? undefined : '{}' });
    expect(r.status).toBe(200);
    expect(ctx.calls.map((c) => c.method)).toEqual([target]);
  });

  it('hands over the credential, the idempotency key, the path id, the query text and the parsed body', async () => {
    await send(ctx.server, 'POST', `/api/v1/tenants/${ID}/suspend?x=1`, { body: '{"reason":"Unpaid"}', headers: { Authorization: 'Bearer tok-1', 'Idempotency-Key': 'key-9', 'Content-Type': 'application/json' } });
    expect(ctx.calls[0].call).toMatchObject({ method: 'POST', path: `/api/v1/tenants/${ID}/suspend`, credential: 'tok-1', idempotencyKey: 'key-9', params: { tenant_id: ID }, query: { x: '1' }, body: { reason: 'Unpaid' } });
    expect(ctx.calls[0].call.requestId).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('reads the list query as text and an empty body of a write as an empty object', async () => {
    await send(ctx.server, 'GET', '/api/v1/tenants?limit=2&cursor=abc');
    await send(ctx.server, 'POST', `/api/v1/tenants/${ID}/reactivate`);
    expect(ctx.calls[0].call.query).toEqual({ limit: '2', cursor: 'abc' });
    expect(ctx.calls[1].call.body).toEqual({});
  });

  it('refuses a body that is not valid JSON with 422 and the field named, without calling the controller', async () => {
    const r = await send(ctx.server, 'POST', '/api/v1/tenants', { body: '{"name": ' });
    expect(r.status).toBe(422);
    expect(r.json.error).toMatchObject({ code: 'VALIDATION_FAILED', fields: [{ name: '(body)', message: 'is not valid JSON' }] });
    expect(ctx.calls).toHaveLength(0);
  });

  it('refuses a body over the size limit with 413', async () => {
    const r = await send(ctx.server, 'POST', '/api/v1/tenants', { body: JSON.stringify({ name: 'a'.repeat(70_000) }) });
    expect(r.status).toBe(413);
    expect(r.json.error.code).toBe('PAYLOAD_TOO_LARGE');
    expect(ctx.calls).toHaveLength(0);
  });

  it('gives 404 for an unknown address or method and never calls the controller', async () => {
    expect((await send(ctx.server, 'GET', '/api/v1/nothing')).status).toBe(404);
    expect((await send(ctx.server, 'PUT', '/api/v1/tenants')).status).toBe(404);
    expect((await send(ctx.server, 'GET', `/api/v1/tenants/${ID}/suspend`)).status).toBe(404);
    expect(ctx.calls).toHaveLength(0);
  });

  it('sets the security headers on every answer and names no server software', async () => {
    for (const r of [await send(ctx.server, 'GET', '/api/v1/tenants'), await send(ctx.server, 'GET', '/nothing')]) {
      expect(r.headers.get('x-content-type-options')).toBe('nosniff');
      expect(r.headers.get('content-security-policy')).toContain("default-src 'none'");
      expect(r.headers.get('x-powered-by')).toBeNull();
      expect(r.headers.get('content-type')).toContain('application/json');
      expect(r.headers.get('cache-control')).toBe('no-store');
    }
  });

  it('a failure inside the controller becomes a 500 with no detail', async () => {
    const bad = new HttpRouter({ list: async () => { throw new Error('boom 10.0.0.5 password=x'); } } as never, 'test');
    const server = http.createServer((q, r) => { void bad.handle(q, r); });
    const r = await send(server, 'GET', '/api/v1/tenants');
    await new Promise<void>((done) => server.close(() => done()));
    expect(r.status).toBe(500);
    expect(JSON.stringify(r.json)).not.toMatch(/10\.0\.0\.5|password/);
  });
});

describe('HttpRouter in production', () => {
  it('hides documentation and debug addresses (404)', async () => {
    const ctx = build('production');
    const r = await send(ctx.server, 'GET', '/swagger');
    await new Promise<void>((done) => ctx.server.close(() => done()));
    expect(r.status).toBe(404);
  });
});
