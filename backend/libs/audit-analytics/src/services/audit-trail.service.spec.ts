/**
 * @file    audit-trail.service.spec.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Tests of the audit trail service. In plain words: the platform administrator reads every tenant or one, a tenant administrator only its own, filters and pages work, a search is itself written to the trail, and an export starts one job.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AUD01-004
 * @ac       AC-SEC-PADM-18-01, AC-SEC-PADM-18-02, AC-SEC-PADM-18-03, AC-SEC-PADM-18-04, AC-SEC-PADM-18-05
 * @contract API-AUD-01, API-AUD-02
 * @subtask  ST-AUD01-004-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryAuditTrail } from '../testing/in-memory-audit-trail';
import { AuditTrailService } from './audit-trail.service';

const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1, role: 'A5' };
const keyed = new Map<string, unknown>();
const idem = { intercept: async <T>(t: string, k: string, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (keyed.has(id)) return keyed.get(id) as T; const r = await run(); keyed.set(id, r); return r; } };
let n = 0;
function build() {
  keyed.clear();
  const repo = new InMemoryAuditTrail();
  repo.tenants = new Set([T1, T2]);
  const written: Record<string, unknown>[] = [];
  const jobs: { tenantId: string; scope: string }[] = [];
  const service = new AuditTrailService(repo, { enqueue: async (tenantId, _by, scope) => { jobs.push({ tenantId, scope }); return { jobId: `job-${jobs.length}` }; } }, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idem);
  const add = async (tenantId: string, actorId: string, action: string, result: 'success' | 'failure' | 'refused' = 'success', at = Date.UTC(2026, 11, 1, 10, 0, n += 1), targetId?: string) => {
    await repo.append({ tenantId, actorId, action, result, targetId, at, retainUntil: 0, prevHash: (await repo.tail(tenantId)) ?? 'genesis', hash: `h${n}` }, await repo.tail(tenantId));
  };
  return { repo, written, jobs, service, add };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('searchAuditEvents (API-AUD-01)', () => {
  async function seeded() {
    const s = build();
    await s.add(T1, 'ta-1', 'workspace.created', 'success', Date.UTC(2026, 11, 1, 9), 'ws-1');
    await s.add(T1, 'ta-1', 'workspace.deleted', 'refused', Date.UTC(2026, 11, 2, 9), 'ws-1');
    await s.add(T2, 'tb-1', 'workspace.created', 'success', Date.UTC(2026, 11, 3, 9));
    return s;
  }
  it('shows the platform administrator every tenant, newest first, or one tenant when named', async () => {
    const s = await seeded();
    expect((await s.service.searchAuditEvents(ADMIN, {})).items.map((e) => e.tenantId)).toEqual([T2, T1, T1]);
    expect((await s.service.searchAuditEvents(ADMIN, { tenant_id: T2 })).items).toHaveLength(1);
  });
  it('shows a tenant administrator only its own tenant and answers not found for another', async () => {
    const s = await seeded();
    expect((await s.service.searchAuditEvents(TA, {})).items.every((e) => e.tenantId === T1)).toBe(true);
    expect(await code(s.service.searchAuditEvents(TA, { tenant_id: T2 }))).toBe('NOT_FOUND');
    expect(await code(s.service.searchAuditEvents(ADMIN, { tenant_id: '00000000-0000-4000-8000-0000000000ff' }))).toBe('NOT_FOUND');
  });
  it('filters by person, item, action, result and time', async () => {
    const s = await seeded();
    const ids = async (q: object) => (await s.service.searchAuditEvents(ADMIN, q)).items.map((e) => e.action + ':' + e.actorId);
    expect(await ids({ actor_id: 'tb-1' })).toEqual(['workspace.created:tb-1']);
    expect(await ids({ target_id: 'ws-1' })).toHaveLength(2);
    expect(await ids({ result: 'refused' })).toEqual(['workspace.deleted:ta-1']);
    expect(await ids({ action: 'workspace.del' })).toEqual(['workspace.deleted:ta-1']);
    expect(await ids({ from: '2026-12-02', to: '2026-12-02' })).toEqual(['workspace.deleted:ta-1']);
    expect(await ids({ from: '2026-12-04' })).toEqual([]);
  });
  it('treats hostile text in a filter as plain text or refuses it, and changes nothing', async () => {
    const s = await seeded();
    expect(await code(s.service.searchAuditEvents(ADMIN, { actor_id: "x' OR '1'='1" }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.searchAuditEvents(ADMIN, { action: '<script>' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.searchAuditEvents(ADMIN, { q: 'x' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.searchAuditEvents(ADMIN, { from: '2026-12-09', to: '2026-12-01' }))).toBe('VALIDATION_FAILED');
    expect(s.repo.rows).toHaveLength(3);
  });
  it('pages newest first without repeating a line and refuses a cursor it did not make', async () => {
    const s = await seeded();
    const a = await s.service.searchAuditEvents(ADMIN, { limit: 2 });
    const b = await s.service.searchAuditEvents(ADMIN, { limit: 2, cursor: a.nextCursor });
    expect([...a.items, ...b.items].map((e) => e.id)).toHaveLength(3);
    expect(new Set([...a.items, ...b.items].map((e) => e.id)).size).toBe(3);
    expect(b.nextCursor).toBeUndefined();
    expect(await code(s.service.searchAuditEvents(ADMIN, { cursor: Buffer.from('nope').toString('base64url') }))).toBe('CURSOR_INVALID');
  });
  it('writes each search and each refusal to the trail without the values asked for', async () => {
    const s = await seeded();
    await s.service.searchAuditEvents(TA, {});
    expect(s.written.at(-1)).toMatchObject({ action: 'audit.searched', actorId: 'ta-1', tenantId: T1, result: 'success' });
    await code(s.service.searchAuditEvents(OTHER, {}));
    await code(s.service.searchAuditEvents(ADMIN, { actor_id: "x' OR '1'='1" }));
    expect(s.written.filter((w) => w.result === 'refused')).toHaveLength(2);
    expect(JSON.stringify(s.written)).not.toContain("'1'='1");
  });
  it('refuses any role but the two administrators', async () => {
    const s = await seeded();
    expect(await code(s.service.searchAuditEvents(OTHER, {}))).toBe('FORBIDDEN');
  });
});

describe('createAuditExport (API-AUD-02)', () => {
  it('starts one job for the lines a search names and tells how many', async () => {
    const s = build();
    await s.add(T1, 'ta-1', 'a.b'); await s.add(T2, 'tb-1', 'a.b');
    expect(await s.service.createAuditExport(ADMIN, { format: 'json' })).toEqual({ jobId: 'job-1', format: 'json', tenantId: undefined, events: 2 });
    expect(s.jobs[0].tenantId).toBe('platform');
    expect((await s.service.createAuditExport(TA, {})).events).toBe(1);
    expect(s.jobs[1].tenantId).toBe(T1);
    expect(s.written.at(-1)).toMatchObject({ action: 'audit.export_requested', detail: { events: 1, format: 'csv' } });
  });
  it('refuses another tenant, a wrong format and a wrong role, and starts nothing', async () => {
    const s = build();
    expect(await code(s.service.createAuditExport(TA, { tenant_id: T2 }))).toBe('NOT_FOUND');
    expect(await code(s.service.createAuditExport(ADMIN, { format: 'xml' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.createAuditExport(OTHER, {}))).toBe('FORBIDDEN');
    expect(s.jobs).toEqual([]);
  });
  it('starts one job for a repeated key', async () => {
    const s = build();
    await s.add(T1, 'ta-1', 'a.b');
    const a = await s.service.createAuditExport(ADMIN, {}, 'k1');
    const b = await s.service.createAuditExport(ADMIN, {}, 'k1');
    expect(b.jobId).toBe(a.jobId);
    expect(s.jobs).toHaveLength(1);
  });
});

describe('buildExport', () => {
  it('makes the file of the lines of the filter, oldest first', async () => {
    const s = build();
    await s.add(T1, 'ta-1', 'first', 'success', 1000); await s.add(T1, 'ta-1', 'second', 'success', 2000); await s.add(T2, 'tb-1', 'other', 'success', 3000);
    const csv = (await s.service.buildExport({ tenantId: T1 }, 'csv')).split('\r\n');
    expect(csv).toHaveLength(4);
    expect(csv[1]).toContain(',first,');
    expect(JSON.parse(await s.service.buildExport({}, 'json'))).toHaveLength(3);
  });
});
