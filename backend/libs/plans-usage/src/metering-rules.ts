/**
 * @file    metering-rules.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Rules of usage metering. In plain words: what is counted, how a count is added up for a month, how a count is matched to a limit, and what a record has to look like so that the same source is never counted twice.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-004
 * @ac       AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-PADM-16-03, AC-SEC-PADM-16-04, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
 * @contract API-USG-06
 * @subtask  ST-USG01-004-BE-04
 */


import type { FieldRule } from '@pdf/security';
import { decideUse } from './quota-rules';
import type { EffectiveLimit } from './quota-rules';

export const METRICS = ['documents', 'pages', 'ocr_pages', 'ai_tokens', 'storage_mb', 'api_calls'] as const;
export type Metric = (typeof METRICS)[number];
export const SOURCE_TYPES = ['job', 'document', 'ai_call', 'api_call', 'storage_reading'] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];
export type Totals = Partial<Record<Metric, number>>;
/** What the quota service asks to fill in the use of a tenant; the records of the metering answer it. */
export interface UsageTotalsPort { totals(o: { tenantId?: string; from: Date; to: Date }): Promise<Totals> }
/** FR-181.1: storage is a level, so a month shows its peak; every other measure is added up. */
export const PEAK_METRICS: readonly Metric[] = ['storage_mb'];
/** The limit that applies to a measure; storage is limited in GB and counted in MB. */
export const LIMIT_OF: Readonly<Partial<Record<Metric, { key: EffectiveLimit['key']; perUnit: number }>>> = {
  documents: { key: 'documents_per_month', perUnit: 1 }, pages: { key: 'pages_per_month', perUnit: 1 }, storage_mb: { key: 'storage_gb', perUnit: 1024 },
};
export const MAX_QUANTITY = 1_000_000_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const METERING_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  summary: { period: { type: 'string', min: 7, max: 7, pattern: /^(20\d\d|2[1-9]\d\d)-(0[1-9]|1[0-2])$/, optional: true }, tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true } },
  record: {
    tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID }, metric: { type: 'enum', values: [...METRICS] }, quantity: { type: 'int', min: 1, max: MAX_QUANTITY },
    source_type: { type: 'enum', values: [...SOURCE_TYPES] }, source_id: { type: 'string', min: 1, max: 80, pattern: /^[A-Za-z0-9_.:-]+$/ },
  },
};

/** The month of a "YYYY-MM" label, or of `now`, from its first day to the first day of the next month (UTC). */
export function periodOf(label: string | undefined, now: Date): { label: string; from: Date; to: Date } {
  const [y, m] = label ? label.split('-').map(Number) : [now.getUTCFullYear(), now.getUTCMonth() + 1];
  return { label: `${y}-${String(m).padStart(2, '0')}`, from: new Date(Date.UTC(y, m - 1, 1)), to: new Date(Date.UTC(y, m, 1)) };
}

export interface MetricLine { metric: Metric; used: number; limit?: { hard: number; soft: number }; state?: 'ok' | 'warn' | 'over' }
/** FR-181.1: one line for each measure; a measure that has a limit shows the limit and whether the use is within it. */
export function summaryLines(totals: Totals, limits?: readonly EffectiveLimit[]): MetricLine[] {
  return METRICS.map((metric) => {
    const used = totals[metric] ?? 0;
    const map = LIMIT_OF[metric];
    const lim = map && limits?.find((l) => l.key === map.key);
    if (!lim || !map) return { metric, used };
    const scaled: EffectiveLimit = { ...lim, hard: lim.hard * map.perUnit, soft: lim.soft * map.perUnit };
    const d = decideUse(scaled, used, 0);
    return { metric, used, limit: { hard: scaled.hard, soft: scaled.soft }, state: used > scaled.hard ? 'over' : d.state === 'warn' ? 'warn' : 'ok' };
  });
}
