/**
 * @file    usage-reports-export.service.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the statement service. In plain words: a statement is made once for each tenant with use in a closed month, a correction is a separate adjustment, a tenant sees only its own statements, an export starts one job and is a readable file.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-007
 * @ac       AC-USG-06, AC-USG-07, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-07, API-USG-08
 * @subtask  ST-USG01-007-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryStatements } from '../testing/in-memory-statements';
import { InMemoryUsage } from '../testing/in-memory-usage';
import { UsageReportsExportService } from './usage-reports-export.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = '00000000-0000-4000-8000-000000000002';
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
let now = new Date('2026-12-14T10:00:00Z');
const keyed = new Map<string, unknown>();
const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (keyed.has(id)) return keyed.get(id) as T; const r = await run(); keyed.set(id, r); return r; } };
function build() {
  keyed.clear();
  now = new Date('2026-12-14T10:00:00Z');
  const usage = new InMemoryUsage();
  const repo = new InMemoryStatements();
  repo.tenants = new Set([T1.tenantId, T2]);
  repo.now = () => now;
  const rows: Record<string, unknown>[] = [];
  const jobs: { tenantId: string; scope: string }[] = [];
  const audit = { write: async (e: unknown) => { rows.push(e as Record<string, unknown>); } };
  const service = new UsageReportsExportService(repo, usage, { enqueue: async (tenantId, _by, scope) => { jobs.push({ tenantId, scope }); return { jobId: `job-${jobs.length}` }; } }, new RequestValidator(), audit, idem, () => now);
  const count = (tenantId: string, n: number, metric: 'documents' | 'pages' = 'documents', sourceType: 'job' | 'document' = 'job') => usage.add({ tenantId, metric, quantity: n, sourceType, sourceId: `${metric}-${sourceType}-${n}-${Math.random()}`, occurredAt: new Date('2026-11-10T00:00:00Z') });
  return { repo, usage, rows, jobs, service, count };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('issueStatements', () => {
  it('makes one statement for each tenant that had use, with the kinds of source', async () => {
    const s = build();
    await s.count(T1.tenantId, 3); await s.count(T1.tenantId, 2, 'documents', 'document'); await s.count(T1.tenantId, 40, 'pages'); await s.count(T2, 1);
    expect(await s.service.issueStatements('2026-11')).toEqual({ issued: 2, skipped: 0 });
    const own = (await s.service.listStatements(T1, {})).items[0];
    expect(own.lines).toEqual([{ metric: 'documents', quantity: 5, bySource: { job: 3, document: 2 } }, { metric: 'pages', quantity: 40, bySource: { job: 40 } }]);
    expect(s.rows.at(-1)).toMatchObject({ action: 'usage.statements_issued', detail: { period: '2026-11', issued: 2, skipped: 0 } });
  });
  it('does not change an issued statement when it runs again or when more use is counted later', async () => {
    const s = build();
    await s.count(T1.tenantId, 3);
    await s.service.issueStatements('2026-11');
    await s.count(T1.tenantId, 9);
    expect(await s.service.issueStatements('2026-11')).toEqual({ issued: 0, skipped: 1 });
    expect((await s.service.listStatements(T1, {})).items[0].lines[0].quantity).toBe(3);
  });
  it('refuses a month that is not over and a label that is not a month', async () => {
    const s = build();
    expect(await code(s.service.issueStatements('2026-12'))).toBe('PERIOD_OPEN');
    expect(await code(s.service.issueStatements('2027-01'))).toBe('PERIOD_OPEN');
    expect(await code(s.service.issueStatements('december'))).toBe('PERIOD_OPEN');
  });
  it('makes no statement for a tenant with no use', async () => {
    const s = build();
    expect(await s.service.issueStatements('2026-11')).toEqual({ issued: 0, skipped: 0 });
  });
});

describe('addAdjustment', () => {
  it('records a correction next to the statement and leaves the statement as it was', async () => {
    const s = build();
    await s.count(T1.tenantId, 5);
    await s.service.issueStatements('2026-11');
    const st = (await s.service.listStatements(ADMIN, {})).items[0];
    const v = await s.service.addAdjustment(ADMIN, st.id, { lines: [{ metric: 'documents', quantity: -2 }], reason: 'Counted twice after a fault' });
    expect(v.lines[0].quantity).toBe(5);
    expect(v.adjustments).toHaveLength(1);
    expect(v.net).toEqual({ documents: 3 });
    expect(s.rows.at(-1)).toMatchObject({ action: 'usage.adjusted', tenantId: T1.tenantId, detail: { statement_id: st.id, measures: ['documents'] } });
  });
  it('refuses a tenant administrator, an unknown statement and wrong lines, and writes nothing', async () => {
    const s = build();
    await s.count(T1.tenantId, 5);
    await s.service.issueStatements('2026-11');
    const st = (await s.service.listStatements(ADMIN, {})).items[0];
    const lines = [{ metric: 'documents', quantity: -1 }];
    expect(await code(s.service.addAdjustment(T1, st.id, { lines, reason: 'fix it' }))).toBe('FORBIDDEN');
    expect(await code(s.service.addAdjustment(ADMIN, '00000000-0000-4000-8000-0000000000ff', { lines, reason: 'fix it' }))).toBe('STATEMENT_NOT_FOUND');
    expect(await code(s.service.addAdjustment(ADMIN, st.id, { lines: [{ metric: 'documents', quantity: 0 }], reason: 'fix it' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.addAdjustment(ADMIN, st.id, { lines, reason: 'x' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.addAdjustment(ADMIN, st.id, { lines, reason: 'fix it', extra: 1 }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.addAdjustment(ADMIN, st.id, 'text'))).toBe('VALIDATION_FAILED');
    expect(s.repo.statements[0].adjustments).toHaveLength(0);
  });
  it('leaves no adjustment behind when the write fails', async () => {
    const s = build();
    await s.count(T1.tenantId, 5);
    await s.service.issueStatements('2026-11');
    const st = (await s.service.listStatements(ADMIN, {})).items[0];
    s.repo.failAdjustment = true;
    expect(await code(s.service.addAdjustment(ADMIN, st.id, { lines: [{ metric: 'documents', quantity: -1 }], reason: 'fix it' }))).toBe('DISK_FULL');
    expect(s.repo.statements[0].adjustments).toHaveLength(0);
  });
  it('adds one adjustment for a repeated key', async () => {
    const s = build();
    await s.count(T1.tenantId, 5);
    await s.service.issueStatements('2026-11');
    const st = (await s.service.listStatements(ADMIN, {})).items[0];
    const body = { lines: [{ metric: 'documents', quantity: -1 }], reason: 'Counted twice' };
    const a = await s.service.addAdjustment(ADMIN, st.id, body, 'k1');
    const b = await s.service.addAdjustment(ADMIN, st.id, body, 'k1');
    expect(b).toEqual(a);
    expect(s.repo.statements[0].adjustments).toHaveLength(1);
    await s.service.addAdjustment(ADMIN, st.id, body, 'k2');
    expect(s.repo.statements[0].adjustments).toHaveLength(2);
  });
});

describe('listStatements (API-USG-07)', () => {
  async function two() {
    const s = build();
    await s.count(T1.tenantId, 3); await s.count(T2, 4);
    await s.service.issueStatements('2026-11');
    return s;
  }
  it('shows the platform administrator every tenant, newest month first and paged, or one tenant when named', async () => {
    const s = await two();
    const first = await s.service.listStatements(ADMIN, { limit: 1 });
    const second = await s.service.listStatements(ADMIN, { limit: 1, cursor: first.nextCursor });
    expect([first.items[0].tenantId, second.items[0].tenantId].sort()).toEqual([T1.tenantId, T2].sort());
    expect(second.nextCursor).toBeUndefined();
    expect((await s.service.listStatements(ADMIN, { tenant_id: T2 })).items.map((x) => x.tenantId)).toEqual([T2]);
    expect((await s.service.listStatements(ADMIN, { period: '2026-10' })).items).toEqual([]);
  });
  it('shows a tenant administrator only its own statements and answers not found for another tenant', async () => {
    const s = await two();
    expect((await s.service.listStatements(T1, {})).items.map((x) => x.tenantId)).toEqual([T1.tenantId]);
    expect(await code(s.service.listStatements(T1, { tenant_id: T2 }))).toBe('NOT_FOUND');
    expect(await code(s.service.listStatements(ADMIN, { tenant_id: '00000000-0000-4000-8000-0000000000ff' }))).toBe('NOT_FOUND');
  });
  it('refuses other roles and unknown fields, each audited without values', async () => {
    const s = await two();
    expect(await code(s.service.listStatements(OTHER, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.listStatements(ADMIN, { q: 'x' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.listStatements(ADMIN, { period: '2026-13' }))).toBe('VALIDATION_FAILED');
    expect(JSON.stringify(s.rows.filter((r) => r.result === 'refused'))).not.toContain('2026-13');
  });
});

describe('createUsageExport (API-USG-08)', () => {
  it('starts one job for a month that has statements and tells how many', async () => {
    const s = build();
    await s.count(T1.tenantId, 3); await s.count(T2, 4);
    await s.service.issueStatements('2026-11');
    const e = await s.service.createUsageExport(ADMIN, { period: '2026-11' });
    expect(e).toEqual({ jobId: 'job-1', period: '2026-11', format: 'csv', tenantId: undefined, statements: 2 });
    expect(s.jobs).toEqual([{ tenantId: 'platform', scope: 'usage-statements:2026-11:csv' }]);
    expect(s.rows.at(-1)).toMatchObject({ action: 'usage.export_requested', detail: { period: '2026-11', format: 'csv', statements: 2 } });
  });
  it('starts the export of a tenant administrator for its own tenant only', async () => {
    const s = build();
    await s.count(T1.tenantId, 3); await s.count(T2, 4);
    await s.service.issueStatements('2026-11');
    expect((await s.service.createUsageExport(T1, { period: '2026-11', format: 'json' })).statements).toBe(1);
    expect(s.jobs[0]).toEqual({ tenantId: T1.tenantId, scope: 'usage-statements:2026-11:json' });
    expect(await code(s.service.createUsageExport(T1, { period: '2026-11', tenant_id: T2 }))).toBe('NOT_FOUND');
  });
  it('refuses a month with no statement, a wrong format and a wrong month', async () => {
    const s = build();
    expect(await code(s.service.createUsageExport(ADMIN, { period: '2026-10' }))).toBe('NO_STATEMENTS');
    expect(await code(s.service.createUsageExport(ADMIN, { period: '2026-10', format: 'xml' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.createUsageExport(ADMIN, {}))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.createUsageExport(OTHER, { period: '2026-10' }))).toBe('FORBIDDEN');
    expect(s.jobs).toEqual([]);
  });
  it('starts one job for a repeated key', async () => {
    const s = build();
    await s.count(T1.tenantId, 3);
    await s.service.issueStatements('2026-11');
    const a = await s.service.createUsageExport(ADMIN, { period: '2026-11' }, 'k1');
    const b = await s.service.createUsageExport(ADMIN, { period: '2026-11' }, 'k1');
    expect(b.jobId).toBe(a.jobId);
    expect(s.jobs).toHaveLength(1);
  });
});

describe('buildExport', () => {
  it('makes a table with a row for each line of each statement and adjustment', async () => {
    const s = build();
    await s.count(T1.tenantId, 5);
    await s.service.issueStatements('2026-11');
    const st = (await s.service.listStatements(ADMIN, {})).items[0];
    await s.service.addAdjustment(ADMIN, st.id, { lines: [{ metric: 'documents', quantity: -2 }], reason: 'Counted twice' });
    const csv = (await s.service.buildExport({ period: '2026-11', format: 'csv' })).split('\r\n');
    expect(csv.slice(0, 3)).toEqual(['tenant_id,period,kind,metric,quantity,reason', `${T1.tenantId},2026-11,statement,documents,5,`, `${T1.tenantId},2026-11,adjustment,documents,-2,Counted twice`]);
    expect(JSON.parse(await s.service.buildExport({ tenantId: T1.tenantId, period: '2026-11', format: 'json' }))).toHaveLength(2);
    expect(JSON.parse(await s.service.buildExport({ tenantId: T2, period: '2026-11', format: 'json' }))).toEqual([]);
  });
});
