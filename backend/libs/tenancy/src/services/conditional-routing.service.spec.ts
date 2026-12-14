/**
 * @file    conditional-routing.service.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the routing service. In plain words: a tenant reads and changes the rules of its own pipelines only, a ready-made pipeline cannot be changed, a try on a sample saves nothing, two people cannot overwrite each other, and a routing decision is audited with its reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-011
 * @ac       AC-PIP-21, AC-PIP-22, AC-PIP-23, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-07, API-PIP-08
 * @tc       TC-PIP01-011-J01
 * @subtask  ST-PIP01-011-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryRouteRules } from '../testing/in-memory-route-rules';
import { ConditionalRoutingService } from './conditional-routing.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: '00000000-0000-4000-8000-000000000002', role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
const READY = '00000000-0000-4000-8100-000000000001';
const MINE = '00000000-0000-4000-8100-0000000000a1';
const THEIRS = '00000000-0000-4000-8100-0000000000a2';
const RULES = [{ name: 'low scan', when: { field: 'confidence', op: 'lt', value: 0.8 }, then: { action: 'send_to_review' } }];

function build(opts: { status?: string; auditFails?: boolean } = {}) {
  const repo = new InMemoryRouteRules();
  repo.pipelines.set(READY, { id: READY, scopeKey: 'platform', predefined: true });
  repo.pipelines.set(MINE, { id: MINE, scopeKey: T1.tenantId, predefined: false });
  repo.pipelines.set(THEIRS, { id: THEIRS, scopeKey: T2.tenantId, predefined: false });
  const rows: Record<string, unknown>[] = [];
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  const audit = { write: async (e: unknown) => { if (opts.auditFails && (e as { action: string }).action === 'pipeline.routing_changed') throw new Error('AUDIT_DOWN'); rows.push(e as Record<string, unknown>); } };
  return { service: new ConditionalRoutingService(repo, { statusOf: async () => opts.status ?? 'active' }, new RequestValidator(), audit, idem), repo, rows };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fields = (p: Promise<unknown>) => p.then(() => [] as string[], (e: { fields?: { field: string }[]; message: string }) => e.fields?.map((f) => f.field) ?? [e.message]);
const id = (x: string) => ({ pipeline_id: x });

describe('getRules (API-PIP-07)', () => {
  it('shows no rules and version 0 until some are saved, for a ready-made and an own pipeline', async () => {
    const s = build();
    expect(await s.service.getRules(T1, id(READY))).toMatchObject({ rules: [], version: 0, lowConfidence: 0.6 });
    expect(await s.service.getRules(T1, id(MINE))).toMatchObject({ rules: [], version: 0 });
    expect(await s.service.getRules(ADMIN, id(READY))).toMatchObject({ rules: [] });
  });
  it('another tenant pipeline and an unknown one are not found; the platform administrator does not see tenant pipelines; bad id and other roles are refused', async () => {
    const s = build();
    expect(await code(s.service.getRules(T1, id(THEIRS)))).toBe('PIPELINE_NOT_FOUND');
    expect(await code(s.service.getRules(ADMIN, id(MINE)))).toBe('PIPELINE_NOT_FOUND');
    expect(await code(s.service.getRules(T1, id('00000000-0000-4000-8100-0000000000ff')))).toBe('PIPELINE_NOT_FOUND');
    expect(await code(s.service.getRules(T1, id('x')))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.getRules(OTHER, id(MINE)))).toBe('FORBIDDEN');
  });
});

describe('setRules (API-PIP-08)', () => {
  it('saves the rules as version 1, then 2, and audits who and how many', async () => {
    const s = build();
    expect(await s.service.setRules(T1, id(MINE), { rules: RULES })).toMatchObject({ version: 1, saved: true, rules: [{ name: 'low scan' }] });
    expect(await s.service.setRules(T1, id(MINE), { rules: [] })).toMatchObject({ version: 2, rules: [] });
    expect(s.rows.at(-1)).toMatchObject({ action: 'pipeline.routing_changed', actorId: T1.userId, tenantId: T1.tenantId, targetId: MINE, result: 'success', detail: { rules: 0, version: 2 } });
  });
  it('a try on a sample changes nothing and says where the sample would go (FR-141.3)', async () => {
    const s = build();
    const r = await s.service.setRules(T1, id(MINE), { rules: RULES, dry_run: true, sample: { confidence: 0.5 } });
    expect(r).toMatchObject({ saved: false, version: 0, sample: { route: 'send_to_review', rule: 'low scan' } });
    expect(s.repo.records.size).toBe(0);
    expect(s.rows).toEqual([]);
    const live = await s.service.setRules(T1, id(MINE), { rules: RULES, sample: { confidence: 0.9 } });
    expect(live).toMatchObject({ saved: true, sample: { route: 'continue' } });
  });
  it('refuses a read-only ready-made pipeline, another tenant pipeline, the platform administrator and other roles', async () => {
    const s = build();
    expect(await code(s.service.setRules(T1, id(READY), { rules: RULES }))).toBe('PIPELINE_READ_ONLY');
    expect(await code(s.service.setRules(T1, id(THEIRS), { rules: RULES }))).toBe('PIPELINE_NOT_FOUND');
    expect(await code(s.service.setRules(ADMIN, id(READY), { rules: RULES }))).toBe('FORBIDDEN');
    expect(await code(s.service.setRules(OTHER, id(MINE), { rules: RULES }))).toBe('FORBIDDEN');
    expect(s.repo.records.size).toBe(0);
  });
  it('refuses wrong bodies naming the field, with field names only in the audit trail', async () => {
    const s = build();
    expect(await fields(s.service.setRules(T1, id(MINE), { rules: [{ name: 'x', when: {}, then: {} }], bogus: 1, dry_run: 'yes', sample: { confidence: 3 } }))).toEqual(expect.arrayContaining(['bogus', 'dry_run', 'sample.confidence', 'rules[0].name']));
    expect(await fields(s.service.setRules(T1, id(MINE), 'text'))).toEqual(['(body)']);
    expect(await fields(s.service.setRules(T1, id(MINE), {}))).toEqual(['rules']);
    expect(JSON.stringify(s.rows)).not.toContain('bogus":1');
    expect(s.repo.records.size).toBe(0);
  });
  it('two people changing at once: a change on an old version is refused and nothing is overwritten', async () => {
    const s = build();
    await s.service.setRules(T1, id(MINE), { rules: RULES });
    expect(await code(s.service.setRules(T1, id(MINE), { rules: [], if_version: 0 }))).toBe('PIPELINE_CHANGED');
    expect(await s.service.setRules(T1, id(MINE), { rules: [], if_version: 1 })).toMatchObject({ version: 2 });
    expect(await code(s.service.setRules(T1, id(MINE), { rules: RULES, if_version: 1 }))).toBe('PIPELINE_CHANGED');
    expect(s.repo.records.get(MINE)?.rules).toEqual([]);
  });
  it('is refused for a closing tenant; the same key gives the first answer; all or none when the audit entry fails', async () => {
    const closed = build({ status: 'deleting' });
    expect(await code(closed.service.setRules(T1, id(MINE), { rules: RULES }))).toBe('TRANSITION_REFUSED');
    const s = build();
    const a = await s.service.setRules(T1, id(MINE), { rules: RULES }, 'k');
    expect(await s.service.setRules(T1, id(MINE), { rules: RULES }, 'k')).toEqual(a);
    expect(s.repo.records.get(MINE)?.version).toBe(1);
    const down = build({ auditFails: true });
    expect(await code(down.service.setRules(T1, id(MINE), { rules: RULES }))).toBe('AUDIT_DOWN');
    expect(down.repo.records.size).toBe(0);
  });
});

describe('routeFor (FR-141.4)', () => {
  it('decides by the saved rules and writes the route and the reason to the audit trail, with no document text', async () => {
    const s = build();
    await s.service.setRules(T1, id(MINE), { rules: RULES });
    const r = await s.service.routeFor({ tenantId: T1.tenantId, pipelineId: MINE, jobId: 'job-1', facts: { confidence: 0.5, documentType: 'invoice' } });
    expect(r).toMatchObject({ route: 'send_to_review', rule: 'low scan' });
    expect(s.rows.at(-1)).toMatchObject({ action: 'job.routed', actorId: 'system', tenantId: T1.tenantId, targetId: 'job-1', detail: { route: 'send_to_review', rule: 'low scan', reason: 'rule "low scan": confidence is below 0.8' } });
    expect(JSON.stringify(s.rows.at(-1))).not.toContain('invoice');
  });
  it('a pipeline with no rules still sends low confidence to review and lets the rest go on', async () => {
    const s = build();
    expect((await s.service.routeFor({ tenantId: T1.tenantId, pipelineId: READY, jobId: 'j', facts: { confidence: 0.2 } })).route).toBe('send_to_review');
    expect((await s.service.routeFor({ tenantId: T1.tenantId, pipelineId: READY, jobId: 'j', facts: { confidence: 0.9 } })).route).toBe('continue');
  });
});
