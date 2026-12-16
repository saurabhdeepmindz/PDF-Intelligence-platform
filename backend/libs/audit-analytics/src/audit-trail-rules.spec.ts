/**
 * @file    audit-trail-rules.spec.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Tests of the audit trail rules. In plain words: a date alone covers the whole day, a wrong or reversed range is refused, and the export file is a safe table.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AUD01-004
 * @ac       AC-SEC-PADM-18-01, AC-SEC-PADM-18-02, AC-SEC-PADM-18-03, AC-SEC-PADM-18-04, AC-SEC-PADM-18-05
 * @contract API-AUD-01, API-AUD-02
 * @subtask  ST-AUD01-004-BE-04
 */


import { renderAuditCsv, renderAuditJson, timeRange } from './audit-trail-rules';
import type { AuditRecord } from './services/audit-writer.service';

const fields = (f: () => unknown): string[] => { try { f(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((x) => x.field); } };
const row = (over: Partial<AuditRecord> = {}): AuditRecord => ({ actorId: 'u1', action: 'tenant.created', tenantId: 't1', result: 'success', at: Date.UTC(2026, 11, 1, 10), retainUntil: 0, prevHash: 'p', hash: 'h1', ...over });

describe('timeRange', () => {
  it('reads a date alone as the whole day in UTC', () => {
    expect(timeRange({ from: '2026-12-01', to: '2026-12-01' })).toEqual({ fromMs: Date.UTC(2026, 11, 1), toMs: Date.UTC(2026, 11, 2) - 1 });
  });
  it('reads a full time as it is and leaves a missing end open', () => {
    expect(timeRange({ from: '2026-12-01T10:30:00Z' })).toEqual({ fromMs: Date.UTC(2026, 11, 1, 10, 30), toMs: undefined });
    expect(timeRange({})).toEqual({ fromMs: undefined, toMs: undefined });
  });
  it('refuses a date that does not exist and a range that is reversed', () => {
    expect(fields(() => timeRange({ from: '2026-02-30' }))).toEqual(['from']);
    expect(fields(() => timeRange({ to: '2026-13-01' }))).toEqual(['to']);
    expect(fields(() => timeRange({ from: '2026-12-05', to: '2026-12-01' }))).toEqual(['from']);
  });
});

describe('export file', () => {
  it('is a table with a head line and a row for each line of the trail', () => {
    const lines = renderAuditCsv([row(), row({ action: 'x', hash: 'h2', targetId: 'doc-1', detail: { a: 1 } })]).split('\r\n');
    expect(lines[0]).toBe('at,tenant_id,actor_id,action,result,target_id,detail,hash');
    expect(lines[1]).toBe('2026-12-01T10:00:00.000Z,t1,u1,tenant.created,success,,,h1');
    expect(lines[2]).toContain('doc-1,"{""a"":1}",h2');
    expect(lines).toHaveLength(4);
  });
  it('makes a cell that starts like a formula plain text and quotes commas', () => {
    const lines = renderAuditCsv([row({ actorId: '=cmd()', targetId: 'a,b' })]).split('\r\n');
    expect(lines[1]).toContain(",'=cmd(),");
    expect(lines[1]).toContain('"a,b"');
  });
  it('can also be json', () => {
    expect(JSON.parse(renderAuditJson([row({ targetId: 'd' })]))).toEqual([{ at: '2026-12-01T10:00:00.000Z', tenant_id: 't1', actor_id: 'u1', action: 'tenant.created', result: 'success', target_id: 'd', detail: null, hash: 'h1' }]);
  });
});
