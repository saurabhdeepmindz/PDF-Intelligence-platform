/**
 * @file    ai-cost-rules.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The rules of token and cost figures. In plain words: how a cost is worked out from tokens and a price, what a cost query and a call record may carry, and how an amount is shown.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-009
 * @ac       AC-AIG-12, AC-AIG-13, AC-SEC-PADM-12-01, AC-SEC-PADM-12-02, AC-SEC-PADM-12-03, AC-SEC-PADM-12-04
 * @contract API-AIG-11
 * @subtask  ST-AIG01-009-BE-04
 */


import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';
import { ROUTING_TASKS } from './ai-routing-rules';

/** {blue}Only the rupee for now; other currencies need a rate table. KCHSL to confirm.{/blue} */
export const CURRENCY = 'INR';
export const GROUPS = ['tenant', 'feature', 'document', 'call'] as const;
export type CostGroupBy = (typeof GROUPS)[number];
export const DEFAULT_LIMIT = 50;
export const MAX_RANGE_DAYS = 366;
export const MAX_GROUPS = 200;
export const MAX_TOKENS = 10_000_000;
const DAY_MS = 86_400_000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const LABEL = /^[a-z][a-z0-9_-]{1,39}$/;
const MODEL = /^[A-Za-z0-9][A-Za-z0-9._:/-]{1,79}$/;
const STAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

/** API-AIG-11 query. */
export const COST_QUERY_RULES: Readonly<Record<string, FieldRule>> = {
  group_by: { type: 'enum', values: [...GROUPS], optional: true },
  from: { type: 'string', min: 10, max: 10, pattern: DAY, optional: true },
  to: { type: 'string', min: 10, max: 10, pattern: DAY, optional: true },
  tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true },
  feature: { type: 'string', min: 2, max: 40, pattern: LABEL, optional: true },
  document_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true },
  limit: { type: 'int', min: 1, max: 100, optional: true },
  cursor: { type: 'string', min: 1, max: 200, optional: true },
};
/** The record of one AI call, written by the gateway (FR-172.1). */
export const CALL_RULES: Readonly<Record<string, FieldRule>> = {
  tenantId: { type: 'string', min: 36, max: 36, pattern: UUID },
  requestId: { type: 'string', min: 8, max: 100, pattern: /^[A-Za-z0-9._:-]+$/ },
  documentId: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true },
  feature: { type: 'string', min: 2, max: 40, pattern: LABEL },
  task: { type: 'enum', values: [...ROUTING_TASKS] },
  providerId: { type: 'string', min: 36, max: 36, pattern: UUID },
  model: { type: 'string', min: 2, max: 80, pattern: MODEL },
  promptId: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true },
  promptVersion: { type: 'int', min: 1, max: 1_000_000, optional: true },
  inputTokens: { type: 'int', min: 0, max: MAX_TOKENS },
  outputTokens: { type: 'int', min: 0, max: MAX_TOKENS },
  cached: { type: 'bool', optional: true },
};
/** A price of a model (FR-172.3): whole micro-units of the rupee per one million tokens, valid from a date and time. */
export const PRICE_RULES: Readonly<Record<string, FieldRule>> = {
  providerId: { type: 'string', min: 36, max: 36, pattern: UUID },
  model: { type: 'string', min: 2, max: 80, pattern: MODEL },
  inputPriceMicro: { type: 'int', min: 0, max: 1_000_000_000_000 },
  outputPriceMicro: { type: 'int', min: 0, max: 1_000_000_000_000 },
  validFrom: { type: 'string', min: 20, max: 40, pattern: STAMP },
};

export interface CostQuery { groupBy: CostGroupBy; from?: Date; toExclusive?: Date; tenantId?: string; feature?: string; documentId?: string; limit: number; cursor?: string }
const fail = (fields: FieldProblem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields }); };
const dayStart = (d: string): Date | undefined => { const t = Date.parse(`${d}T00:00:00.000Z`); return Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== d ? undefined : new Date(t); };

/** Check a cost query: the fields, real calendar days, from not after to, and a range of at most a year. `now` comes from the caller's clock. */
export function checkCostQuery(validator: RequestValidator, input: unknown, now: Date): CostQuery {
  const q = validator.validate(COST_QUERY_RULES, input ?? {}) as Record<string, string | number | undefined>;
  const problems: FieldProblem[] = [];
  const from = q.from ? dayStart(q.from as string) : undefined;
  const to = q.to ? dayStart(q.to as string) : undefined;
  if (q.from && !from) problems.push({ field: 'from', problem: 'is not a real day' });
  if (q.to && !to) problems.push({ field: 'to', problem: 'is not a real day' });
  if (from && to && from > to) problems.push({ field: 'to', problem: 'must not be before from' });
  if (from && to && (to.getTime() - from.getTime()) / DAY_MS >= MAX_RANGE_DAYS) problems.push({ field: 'to', problem: `must be within ${MAX_RANGE_DAYS} days of from` });
  if (from && from.getTime() > now.getTime() + DAY_MS) problems.push({ field: 'from', problem: 'must not be in the future' });
  if (problems.length) fail(problems);
  return { groupBy: (q.group_by as CostGroupBy) ?? 'tenant', from, toExclusive: to ? new Date(to.getTime() + DAY_MS) : undefined, tenantId: q.tenant_id as string | undefined, feature: q.feature as string | undefined, documentId: q.document_id as string | undefined, limit: (q.limit as number) ?? DEFAULT_LIMIT, cursor: q.cursor as string | undefined };
}

/** The cost of a call in micro-units: tokens times the price per million, rounded half up, in whole numbers (no floating point). */
export function costMicro(inputTokens: number, outputTokens: number, price: { inputPriceMicro: number; outputPriceMicro: number }): number {
  const sum = BigInt(inputTokens) * BigInt(price.inputPriceMicro) + BigInt(outputTokens) * BigInt(price.outputPriceMicro);
  return Number((sum + 500_000n) / 1_000_000n);
}
/** An amount in micro-units as rupees with six decimals, as text so no digit is lost. */
export function formatCost(micro: number): string {
  const whole = Math.floor(micro / 1_000_000);
  return `${whole}.${String(micro - whole * 1_000_000).padStart(6, '0')}`;
}
