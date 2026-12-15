/**
 * @file    plans-entitlements.service.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the plan service. In plain words: only the platform administrator writes plans; a tenant sees its own plan; codes are used once; a plan with tenants cannot be retired; changes at once or next period; a repeat with the same key changes nothing twice; a feature outside the plan is refused with the plan needed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @subtask  ST-USG01-006-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryPlans } from '../testing/in-memory-plans';
import { FeatureNotInPlan, PlansEntitlementsService } from './plans-entitlements.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
let now = new Date('2026-12-14T10:00:00Z');
const keyed = new Map<string, unknown>();
const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (keyed.has(id)) return keyed.get(id) as T; const r = await run(); keyed.set(id, r); return r; } };
function build() {
  keyed.clear();
  now = new Date('2026-12-14T10:00:00Z');
  const repo = new InMemoryPlans();
  const rows: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { rows.push(e as Record<string, unknown>); } };
  const service = new PlansEntitlementsService(repo, new RequestValidator(), audit, idem, () => now);
  return { repo, rows, service };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('createPlan (API-USG-02)', () => {
  it('creates a plan with features and default limits and audits it', async () => {
    const s = build();
    const p = await s.service.createPlan(ADMIN, { code: 'basic', name: 'Basic', features: ['pipelines'], limits: { documents_per_month: 500 } });
    expect(p).toMatchObject({ code: 'basic', features: ['pipelines'], limits: { documents_per_month: 500 }, status: 'active', tenantCount: 0 });
    expect(s.rows[0]).toMatchObject({ action: 'plan.created', result: 'success' });
  });
  it('refuses a used code, a tenant administrator and a bad body, each audited', async () => {
    const s = build();
    await s.service.createPlan(ADMIN, { code: 'basic', name: 'Basic' });
    expect(await code(s.service.createPlan(ADMIN, { code: 'basic', name: 'Again' }))).toBe('PLAN_CODE_TAKEN');
    expect(await code(s.service.createPlan(T1, { code: 'mine', name: 'Mine' }))).toBe('FORBIDDEN');
    expect(await code(s.service.createPlan(ADMIN, { code: 'x', name: 'Bad', features: ['nope'] }))).toBe('VALIDATION_FAILED');
    expect(s.rows.filter((r) => r.result === 'refused')).toHaveLength(3);
    expect(s.repo.plans.size).toBe(1);
  });
  it('makes one plan for a repeated key', async () => {
    const s = build();
    const a = await s.service.createPlan(ADMIN, { code: 'basic', name: 'Basic' }, 'k1');
    const b = await s.service.createPlan(ADMIN, { code: 'basic', name: 'Basic' }, 'k1');
    expect(b.id).toBe(a.id);
    expect(s.repo.plans.size).toBe(1);
  });
  it('stops at the most plans allowed, and a service made with a higher limit goes on', async () => {
    const s = build();
    for (let i = 0; i < 50; i++) await s.service.createPlan(ADMIN, { code: `p${i}`, name: `Plan ${i}` });
    expect(await code(s.service.createPlan(ADMIN, { code: 'one-more', name: 'One more' }))).toBe('PLAN_LIMIT_REACHED');
    const roomy = new PlansEntitlementsService(s.repo, new RequestValidator(), { write: async () => undefined }, idem, () => now, 51);
    expect((await roomy.createPlan(ADMIN, { code: 'one-more', name: 'One more' })).code).toBe('one-more');
  });
});

describe('listPlans (API-USG-01)', () => {
  it('shows the platform administrator every plan with the tenants on it, paged', async () => {
    const s = build();
    const a = await s.service.createPlan(ADMIN, { code: 'plan-a', name: 'Plan A' });
    await s.service.createPlan(ADMIN, { code: 'plan-b', name: 'Plan B' });
    s.repo.tenantPlans = { t1: a.id, t2: a.id };
    const first = await s.service.listPlans(ADMIN, { limit: 1 });
    expect(first.items.map((p) => [p.code, p.tenantCount])).toEqual([['plan-a', 2]]);
    const second = await s.service.listPlans(ADMIN, { limit: 1, cursor: first.nextCursor });
    expect(second.items.map((p) => p.code)).toEqual(['plan-b']);
    expect(second.nextCursor).toBeUndefined();
  });
  it('shows a tenant administrator only the plan of its own tenant, without counts', async () => {
    const s = build();
    const a = await s.service.createPlan(ADMIN, { code: 'plan-a', name: 'Plan A' });
    await s.service.createPlan(ADMIN, { code: 'plan-b', name: 'Plan B' });
    s.repo.tenantPlans = { [T1.tenantId]: a.id };
    const r = await s.service.listPlans(T1, {});
    expect(r.items.map((p) => p.code)).toEqual(['plan-a']);
    expect(r.items[0].tenantCount).toBeUndefined();
  });
  it('refuses other roles and unknown query fields', async () => {
    const s = build();
    expect(await code(s.service.listPlans(OTHER, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.listPlans(ADMIN, { q: 'x' }))).toBe('VALIDATION_FAILED');
  });
});

describe('changePlan (API-USG-03)', () => {
  it('changes at once and drops a waiting change', async () => {
    const s = build();
    const p = await s.service.createPlan(ADMIN, { code: 'plan-a', name: 'Plan A' });
    await s.service.changePlan(ADMIN, { plan_id: p.id }, { features: ['search'], apply: 'next_period' });
    const r = await s.service.changePlan(ADMIN, { plan_id: p.id }, { name: 'Plan Aaa', limits: { storage_gb: 5 } });
    expect(r).toMatchObject({ name: 'Plan Aaa', limits: { storage_gb: 5 }, features: [] });
    expect(r.pending).toBeUndefined();
  });
  it('holds a change for the next period and applies it from the first day', async () => {
    const s = build();
    const p = await s.service.createPlan(ADMIN, { code: 'plan-a', name: 'Plan A', features: ['search'] });
    const r = await s.service.changePlan(ADMIN, { plan_id: p.id }, { features: ['search', 'review'], apply: 'next_period' });
    expect(r.features).toEqual(['search']);
    expect(r.pending?.effectiveFrom).toEqual(new Date('2027-01-01T00:00:00Z'));
    now = new Date('2027-01-01T00:00:00Z');
    const later = (await s.service.listPlans(ADMIN, {})).items[0];
    expect(later.features).toEqual(['search', 'review']);
    expect(later.pending).toBeUndefined();
    const folded = await s.service.changePlan(ADMIN, { plan_id: p.id }, { name: 'Renamed' });
    expect(folded.features).toEqual(['search', 'review']);
  });
  it('does not retire a plan that tenants stand on, and retires an empty one', async () => {
    const s = build();
    const p = await s.service.createPlan(ADMIN, { code: 'plan-a', name: 'Plan A' });
    s.repo.tenantPlans = { t1: p.id };
    expect(await code(s.service.changePlan(ADMIN, { plan_id: p.id }, { status: 'retired' }))).toBe('PLAN_IN_USE');
    s.repo.tenantPlans = {};
    expect((await s.service.changePlan(ADMIN, { plan_id: p.id }, { status: 'retired' })).status).toBe('retired');
  });
  it('answers not found for an unknown plan, refuses a tenant administrator, and audits both', async () => {
    const s = build();
    expect(await code(s.service.changePlan(ADMIN, { plan_id: '00000000-0000-4000-8000-0000000000ff' }, { name: 'Okay' }))).toBe('PLAN_NOT_FOUND');
    expect(await code(s.service.changePlan(T1, { plan_id: '00000000-0000-4000-8000-0000000000ff' }, { name: 'Okay' }))).toBe('FORBIDDEN');
    expect(await code(s.service.changePlan(ADMIN, { plan_id: 'nope' }, { name: 'Okay' }))).toBe('VALIDATION_FAILED');
    expect(s.rows.every((r) => r.result === 'refused')).toBe(true);
    expect(s.rows).toHaveLength(3);
  });
  it('has no second effect for a repeated key, even when the first call changed the state', async () => {
    const s = build();
    const p = await s.service.createPlan(ADMIN, { code: 'plan-a', name: 'Plan A' });
    s.repo.tenantPlans = {};
    await s.service.changePlan(ADMIN, { plan_id: p.id }, { status: 'retired' }, 'k9');
    const again = await s.service.changePlan(ADMIN, { plan_id: p.id }, { status: 'retired' }, 'k9');
    expect(again.status).toBe('retired');
    expect(s.rows.filter((r) => r.action === 'plan.changed')).toHaveLength(1);
  });
});

describe('requireFeature and limitsOf', () => {
  async function world() {
    const s = build();
    const small = await s.service.createPlan(ADMIN, { code: 'small', name: 'Small', features: ['pipelines'], limits: { documents_per_month: 100 } });
    await s.service.createPlan(ADMIN, { code: 'large', name: 'Large', features: ['pipelines', 'webhooks'] });
    s.repo.tenantPlans = { [T1.tenantId]: small.id };
    return s;
  }
  it('lets a feature in the plan through', async () => {
    const s = await world();
    await expect(s.service.requireFeature(T1.tenantId, 'pipelines')).resolves.toBeUndefined();
  });
  it('refuses a feature outside the plan and names the plan needed', async () => {
    const s = await world();
    const e = await s.service.requireFeature(T1.tenantId, 'webhooks').catch((x: unknown) => x);
    expect(e).toBeInstanceOf(FeatureNotInPlan);
    expect((e as FeatureNotInPlan).hint).toBe('This needs the Large plan.');
    expect(((await s.service.requireFeature(T1.tenantId, 'private_models').catch((x: unknown) => x)) as FeatureNotInPlan).hint).toBe('No plan includes this feature yet.');
  });
  it('refuses a tenant with no plan and gives the default limits of the plan', async () => {
    const s = await world();
    expect(await code(s.service.requireFeature('00000000-0000-4000-8000-0000000000ee', 'pipelines'))).toBe('FEATURE_NOT_IN_PLAN');
    expect(await s.service.limitsOf(T1.tenantId)).toEqual({ documents_per_month: 100 });
    expect(await s.service.limitsOf('00000000-0000-4000-8000-0000000000ee')).toEqual({});
  });
});
