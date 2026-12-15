/**
 * @file    statement-rules.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Rules of usage statements and their export. In plain words: a statement is made for a closed month from the records of the tenant, never changes after it is issued, a correction is a separate adjustment, and an export is a plain table that a billing system can read.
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


import type { FieldProblem, FieldRule } from '@pdf/security';
import { METRICS, SOURCE_TYPES } from './metering-rules';
import type { Metric, SourceType, Totals } from './metering-rules';

export interface StatementLine { metric: Metric; quantity: number; bySource?: Partial<Record<SourceType, number>> }
export interface AdjustmentLine { metric: Metric; quantity: number }
export const EXPORT_FORMATS = ['csv', 'json'] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];
export const DEFAULT_STATEMENT_PAGE = 25;
export const MAX_STATEMENT_PAGE = 100;
export const MAX_ADJUSTMENT_LINES = 12;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PERIOD = /^(20\d\d|2[1-9]\d\d)-(0[1-9]|1[0-2])$/;

export const STATEMENT_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  list: {
    limit: { type: 'int', min: 1, max: MAX_STATEMENT_PAGE, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true },
    period: { type: 'string', min: 7, max: 7, pattern: PERIOD, optional: true }, tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true },
  },
  export: {
    period: { type: 'string', min: 7, max: 7, pattern: PERIOD }, format: { type: 'enum', values: [...EXPORT_FORMATS], optional: true },
    tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true },
  },
  adjust: { statement_id: { type: 'string', min: 36, max: 36, pattern: UUID }, reason: { type: 'string', min: 3, max: 500 } },
};

/** FR-184.1: the month is closed once the next month has begun; a statement is made only for a closed month. */
export const isClosed = (period: string, now: Date): boolean => {
  const [y, m] = period.split('-').map(Number);
  return Date.UTC(y, m, 1) <= now.getTime();
};

/** FR-184.4: the lines of a statement: one for each measure that has use, with the kinds of source where the data allows. */
export function linesOf(totals: Totals, by: Partial<Record<Metric, Partial<Record<SourceType, number>>>>): StatementLine[] {
  return METRICS.filter((m) => (totals[m] ?? 0) > 0).map((metric) => ({ metric, quantity: totals[metric] as number, ...(by[metric] ? { bySource: by[metric] } : {}) }));
}

/** FR-184.3: the lines of an adjustment: a whole number other than zero for a measure, plus or minus; at most one line for each measure. */
export function checkAdjustmentLines(v: unknown): AdjustmentLine[] {
  const problems: FieldProblem[] = [];
  const out: AdjustmentLine[] = [];
  if (!Array.isArray(v) || v.length === 0 || v.length > MAX_ADJUSTMENT_LINES) problems.push({ field: 'lines', problem: `must be a list of 1 to ${MAX_ADJUSTMENT_LINES} lines` });
  else {
    v.forEach((l, i) => {
      const o = l as { metric?: unknown; quantity?: unknown };
      if (typeof l !== 'object' || l === null || !(METRICS as readonly string[]).includes(o.metric as string)) problems.push({ field: `lines.${i}.metric`, problem: 'is not a known measure' });
      else if (typeof o.quantity !== 'number' || !Number.isInteger(o.quantity) || o.quantity === 0 || Math.abs(o.quantity) > 1_000_000_000) problems.push({ field: `lines.${i}.quantity`, problem: 'must be a whole number other than zero' });
      else if (out.some((x) => x.metric === o.metric)) problems.push({ field: `lines.${i}.metric`, problem: 'is listed twice' });
      else out.push({ metric: o.metric as Metric, quantity: o.quantity });
    });
  }
  if (problems.length) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
  return out;
}

/** What one statement, with its adjustments, amounts to: the lines added up for each measure. */
export function netOf(lines: readonly AdjustmentLine[], adjustments: readonly (readonly AdjustmentLine[])[]): Totals {
  const out: Totals = {};
  for (const l of [...lines, ...adjustments.flat()]) out[l.metric] = (out[l.metric] ?? 0) + l.quantity;
  return out;
}

export interface ExportRow { tenantId: string; period: string; metric: Metric; quantity: number; kind: 'statement' | 'adjustment'; reason?: string }
const CSV_HEAD = ['tenant_id', 'period', 'kind', 'metric', 'quantity', 'reason'];
/** A cell that starts with a character a spreadsheet would run as a formula is made plain text. */
const cell = (v: string | number): string => {
  const t = String(v);
  const safe = typeof v === 'string' && /^[=+\-@\t\r]/.test(t) ? `'${t}` : t;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};
/** FR-184.2: the export as a file a billing system can read: one row for each measure of each statement and each adjustment. */
export function renderCsv(rows: readonly ExportRow[]): string {
  return [CSV_HEAD.join(','), ...rows.map((r) => [r.tenantId, r.period, r.kind, r.metric, r.quantity, r.reason ?? ''].map(cell).join(','))].join('\r\n') + '\r\n';
}
export const renderJson = (rows: readonly ExportRow[]): string => JSON.stringify(rows.map((r) => ({ tenant_id: r.tenantId, period: r.period, kind: r.kind, metric: r.metric, quantity: r.quantity, ...(r.reason ? { reason: r.reason } : {}) })));
