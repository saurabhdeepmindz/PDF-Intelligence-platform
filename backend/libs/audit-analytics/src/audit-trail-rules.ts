/**
 * @file    audit-trail-rules.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Rules of the audit trail search and export. In plain words: which filters a search accepts, how a time range is read, and how the export file is made (a safe table).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AUD01-004
 * @ac       AC-SEC-PADM-18-01, AC-SEC-PADM-18-02, AC-SEC-PADM-18-03, AC-SEC-PADM-18-04, AC-SEC-PADM-18-05, AC-SEC-TADM-18-01, AC-SEC-TADM-18-02, AC-SEC-TADM-18-03, AC-SEC-TADM-18-04, AC-SEC-TADM-18-05
 * @contract API-AUD-01, API-AUD-02
 * @subtask  ST-AUD01-004-BE-04
 */


import type { FieldProblem, FieldRule } from '@pdf/security';
import type { AuditRecord } from './services/audit-writer.service';

export const AUDIT_EXPORT_FORMATS = ['csv', 'json'] as const;
export type AuditExportFormat = (typeof AUDIT_EXPORT_FORMATS)[number];
export const DEFAULT_AUDIT_PAGE = 25;
export const MAX_AUDIT_PAGE = 100;
/** One export file holds at most this many lines; a wider search is narrowed by time. */
export const MAX_EXPORT_ROWS = 50_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const WHEN = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?Z)?$/;
const NAME = /^[A-Za-z0-9_.:\-]+$/;

const FILTERS: Readonly<Record<string, FieldRule>> = {
  tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true },
  actor_id: { type: 'string', min: 1, max: 100, pattern: NAME, optional: true },
  action: { type: 'string', min: 1, max: 100, pattern: NAME, optional: true },
  result: { type: 'enum', values: ['success', 'failure', 'refused'], optional: true },
  target_id: { type: 'string', min: 1, max: 100, pattern: NAME, optional: true },
  from: { type: 'string', min: 10, max: 24, pattern: WHEN, optional: true },
  to: { type: 'string', min: 10, max: 24, pattern: WHEN, optional: true },
};

export const AUDIT_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  search: { ...FILTERS, limit: { type: 'int', min: 1, max: MAX_AUDIT_PAGE, optional: true }, cursor: { type: 'string', min: 3, max: 200, optional: true } },
  export: { ...FILTERS, format: { type: 'enum', values: [...AUDIT_EXPORT_FORMATS], optional: true } },
};

export interface AuditFilter { tenantId?: string; actorId?: string; action?: string; result?: string; targetId?: string; fromMs?: number; toMs?: number }

/** FR-186.4: a time range is read as UTC; a date alone covers the whole day; the start may not come after the end. */
export function timeRange(q: { from?: string; to?: string }): { fromMs?: number; toMs?: number } {
  const problems: FieldProblem[] = [];
  const read = (v: string | undefined, field: string, end: boolean): number | undefined => {
    if (v === undefined) return undefined;
    const day = v.length === 10;
    const ms = Date.parse(day ? `${v}T00:00:00.000Z` : v);
    if (Number.isNaN(ms) || (day && new Date(ms).toISOString().slice(0, 10) !== v)) { problems.push({ field, problem: 'must be a real date or time' }); return undefined; }
    return day && end ? ms + 86_400_000 - 1 : ms;
  };
  const fromMs = read(q.from, 'from', false);
  const toMs = read(q.to, 'to', true);
  if (fromMs !== undefined && toMs !== undefined && fromMs > toMs) problems.push({ field: 'from', problem: 'must not come after to' });
  if (problems.length > 0) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
  return { fromMs, toMs };
}

/** A cell that starts with a character a spreadsheet would run as a formula is made plain text. */
const cell = (v: string | number): string => {
  const t = String(v);
  const safe = typeof v === 'string' && /^[=+\-@\t\r]/.test(t) ? `'${t}` : t;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};
const CSV_HEAD = ['at', 'tenant_id', 'actor_id', 'action', 'result', 'target_id', 'detail', 'hash'];
const line = (r: AuditRecord): (string | number)[] => [new Date(r.at).toISOString(), r.tenantId, r.actorId, r.action, r.result, r.targetId ?? '', r.detail ? JSON.stringify(r.detail) : '', (r as { hash: string }).hash];

/** FR-186.5: the export as a file: one row for each line of the trail, oldest first. */
export const renderAuditCsv = (rows: readonly AuditRecord[]): string => [CSV_HEAD.join(','), ...rows.map((r) => line(r).map(cell).join(','))].join('\r\n') + '\r\n';
export const renderAuditJson = (rows: readonly AuditRecord[]): string => JSON.stringify(rows.map((r) => ({ at: new Date(r.at).toISOString(), tenant_id: r.tenantId, actor_id: r.actorId, action: r.action, result: r.result, target_id: r.targetId ?? null, detail: r.detail ?? null, hash: r.hash })));
