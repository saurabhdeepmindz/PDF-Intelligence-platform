/**
 * @file    statement-rules.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the statement rules. In plain words: a month is closed only when the next has begun, lines are made from the use, an adjustment is a plus or minus amount, and the export file is a safe table.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-007
 * @ac       AC-USG-06, AC-USG-07, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-07, API-USG-08
 * @subtask  ST-USG01-007-BE-04
 */


import { checkAdjustmentLines, isClosed, linesOf, netOf, renderCsv, renderJson } from './statement-rules';
import type { ExportRow } from './statement-rules';

const fields = (f: () => unknown): string[] => { try { f(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((x) => x.field); } };

describe('isClosed', () => {
  it('is closed from the first instant of the next month, and not before', () => {
    expect(isClosed('2026-11', new Date('2026-12-01T00:00:00Z'))).toBe(true);
    expect(isClosed('2026-11', new Date('2026-11-30T23:59:59Z'))).toBe(false);
    expect(isClosed('2026-12', new Date('2027-01-01T00:00:00Z'))).toBe(true);
  });
});

describe('linesOf', () => {
  it('makes a line for each measure that has use, with the kinds of source where known', () => {
    expect(linesOf({ documents: 5, pages: 0, storage_mb: 300 }, { documents: { job: 3, document: 2 } })).toEqual([{ metric: 'documents', quantity: 5, bySource: { job: 3, document: 2 } }, { metric: 'storage_mb', quantity: 300 }]);
    expect(linesOf({}, {})).toEqual([]);
  });
});

describe('checkAdjustmentLines', () => {
  it('accepts plus and minus amounts, one line for each measure', () => {
    expect(checkAdjustmentLines([{ metric: 'documents', quantity: -3 }, { metric: 'pages', quantity: 10 }])).toEqual([{ metric: 'documents', quantity: -3 }, { metric: 'pages', quantity: 10 }]);
  });
  it('names each wrong line', () => {
    expect(fields(() => checkAdjustmentLines([]))).toEqual(['lines']);
    expect(fields(() => checkAdjustmentLines('x'))).toEqual(['lines']);
    expect(fields(() => checkAdjustmentLines([{ metric: 'bogus', quantity: 1 }]))).toEqual(['lines.0.metric']);
    expect(fields(() => checkAdjustmentLines([{ metric: 'pages', quantity: 0 }]))).toEqual(['lines.0.quantity']);
    expect(fields(() => checkAdjustmentLines([{ metric: 'pages', quantity: 1.5 }]))).toEqual(['lines.0.quantity']);
    expect(fields(() => checkAdjustmentLines([{ metric: 'pages', quantity: 1 }, { metric: 'pages', quantity: 2 }]))).toEqual(['lines.1.metric']);
    expect(fields(() => checkAdjustmentLines(Array.from({ length: 13 }, () => ({ metric: 'pages', quantity: 1 }))))).toEqual(['lines']);
  });
});

describe('netOf', () => {
  it('adds the adjustments to the statement for each measure', () => {
    expect(netOf([{ metric: 'documents', quantity: 5 }, { metric: 'pages', quantity: 20 }], [[{ metric: 'documents', quantity: -2 }], [{ metric: 'ai_tokens', quantity: 7 }]])).toEqual({ documents: 3, pages: 20, ai_tokens: 7 });
  });
});

describe('export file', () => {
  const rows: ExportRow[] = [
    { tenantId: 't1', period: '2026-11', metric: 'documents', quantity: 5, kind: 'statement' },
    { tenantId: 't1', period: '2026-11', metric: 'documents', quantity: -2, kind: 'adjustment', reason: 'Counted twice, by "mistake"' },
    { tenantId: 't2', period: '2026-11', metric: 'pages', quantity: 1, kind: 'adjustment', reason: '=HYPERLINK("http://x")' },
  ];
  it('is a table with a head line and one row for each line', () => {
    const lines = renderCsv(rows).split('\r\n');
    expect(lines[0]).toBe('tenant_id,period,kind,metric,quantity,reason');
    expect(lines[1]).toBe('t1,2026-11,statement,documents,5,');
    expect(lines).toHaveLength(5);
  });
  it('quotes commas and quotes, and makes a cell that starts like a formula plain text', () => {
    const lines = renderCsv(rows).split('\r\n');
    expect(lines[2]).toContain('"Counted twice, by ""mistake"""');
    expect(lines[3]).toContain("\"'=HYPERLINK(\"\"http://x\"\")\"");
    expect(lines[2]).toContain(',-2,');
  });
  it('can also be json', () => {
    expect(JSON.parse(renderJson(rows))[1]).toEqual({ tenant_id: 't1', period: '2026-11', kind: 'adjustment', metric: 'documents', quantity: -2, reason: 'Counted twice, by "mistake"' });
  });
});
