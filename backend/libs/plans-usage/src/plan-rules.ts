/**
 * @file    plan-rules.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Rules of plans and entitlements. In plain words: which features and limits a plan can carry, how a plan is asked for, created and changed, when a waiting change takes effect, and which plan a tenant needs for a feature it does not have.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @subtask  ST-USG01-006-BE-04
 */


import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';

/** {blue}Suggested list of features a plan can switch on; the list grows with the modules.{/blue} */
export const FEATURES = ['pipelines', 'custom_steps', 'routing_rules', 'search', 'review', 'publishing', 'webhooks', 'bring_your_own_keys', 'private_models', 'audit_export'] as const;
export type Feature = (typeof FEATURES)[number];
/** {blue}Suggested default limits a plan carries; a platform administrator may change them for one tenant (quota story).{/blue} */
export const LIMIT_KEYS = ['documents_per_month', 'pages_per_month', 'storage_gb', 'api_requests_per_minute'] as const;
export type LimitKey = (typeof LIMIT_KEYS)[number];
export const MAX_LIMIT_VALUE = 1_000_000_000;
export const MAX_PLANS = 50;
export const DEFAULT_PLAN_PAGE = 25;
export const MAX_PLAN_PAGE = 100;
export const PLAN_STATUSES = ['active', 'retired'] as const;
export const APPLY_MODES = ['now', 'next_period'] as const;

export type Limits = Partial<Record<LimitKey, number>>;
export interface PlanSettings { name: string; features: Feature[]; limits: Limits }
export interface PlanInput extends PlanSettings { code: string }
export interface PlanChange { name?: string; features?: Feature[]; limits?: Limits; status?: 'active' | 'retired'; apply: 'now' | 'next_period' }
export interface PlanLike { code: string; name: string; features: readonly string[]; limits: Limits; status: string; pending?: Partial<PlanSettings>; pendingFrom?: Date }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NAME: Record<string, FieldRule> = { name: { type: 'string', min: 2, max: 80 } };
const CODE: Record<string, FieldRule> = { code: { type: 'string', min: 2, max: 40, pattern: /^[a-z][a-z0-9-]*$/ } };
export const PLAN_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  list: { limit: { type: 'int', min: 1, max: MAX_PLAN_PAGE, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true } },
  id: { plan_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
};

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const fail = (fields: FieldProblem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields }); };

function checkFeatures(v: unknown, problems: FieldProblem[]): Feature[] | undefined {
  if (!Array.isArray(v)) { problems.push({ field: 'features', problem: 'must be a list' }); return undefined; }
  const bad = v.some((x) => typeof x !== 'string' || !(FEATURES as readonly string[]).includes(x));
  if (bad) problems.push({ field: 'features', problem: `each feature must be one of: ${FEATURES.join(', ')}` });
  else if (new Set(v).size !== v.length) problems.push({ field: 'features', problem: 'a feature is listed twice' });
  return bad ? undefined : (v as Feature[]);
}
function checkLimits(v: unknown, problems: FieldProblem[]): Limits | undefined {
  if (!isObject(v)) { problems.push({ field: 'limits', problem: 'must be an object' }); return undefined; }
  const out: Limits = {};
  for (const [k, n] of Object.entries(v)) {
    if (!(LIMIT_KEYS as readonly string[]).includes(k)) problems.push({ field: `limits.${k}`, problem: 'is not a known limit' });
    else if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > MAX_LIMIT_VALUE) problems.push({ field: `limits.${k}`, problem: `must be a whole number from 1 to ${MAX_LIMIT_VALUE}` });
    else out[k as LimitKey] = n;
  }
  return out;
}
function head(validator: RequestValidator, rules: Record<string, FieldRule>, rest: Record<string, unknown>, problems: FieldProblem[]): Record<string, unknown> {
  try { return validator.validate(rules, rest) as Record<string, unknown>; } catch (e) { problems.push(...((e as { fields?: FieldProblem[] }).fields ?? [])); return {}; }
}

/** The body of API-USG-02: code and name are needed; features and limits start empty. */
export function checkCreate(validator: RequestValidator, input: unknown): PlanInput {
  if (!isObject(input)) return validator.validate({ ...CODE, ...NAME }, input) as never;
  const { features, limits, ...rest } = input;
  const problems: FieldProblem[] = [];
  const h = head(validator, { ...CODE, ...NAME }, rest, problems) as { code?: string; name?: string };
  const f = features === undefined ? [] : checkFeatures(features, problems);
  const l = limits === undefined ? {} : checkLimits(limits, problems);
  return problems.length ? fail(problems) : { code: h.code as string, name: h.name as string, features: f as Feature[], limits: l as Limits };
}

/** The body of API-USG-03: any of name, features, limits, status, and when it takes effect. */
export function checkChange(validator: RequestValidator, input: unknown): PlanChange {
  const optional = { name: { ...NAME.name, optional: true }, status: { type: 'enum', values: [...PLAN_STATUSES], optional: true }, apply: { type: 'enum', values: [...APPLY_MODES], optional: true } } as Record<string, FieldRule>;
  if (!isObject(input)) return validator.validate(optional, input) as never;
  const { features, limits, ...rest } = input;
  const problems: FieldProblem[] = [];
  const h = head(validator, optional, rest, problems) as { name?: string; status?: 'active' | 'retired'; apply?: 'now' | 'next_period' };
  const out: PlanChange = { name: h.name, status: h.status, apply: h.apply ?? 'now' };
  if (features !== undefined) out.features = checkFeatures(features, problems);
  if (limits !== undefined) out.limits = checkLimits(limits, problems);
  if (!problems.length && out.name === undefined && out.status === undefined && out.features === undefined && out.limits === undefined) problems.push({ field: '(body)', problem: 'nothing to change' });
  if (!problems.length && out.status !== undefined && out.apply === 'next_period') problems.push({ field: 'status', problem: 'changes at once only' });
  return problems.length ? fail(problems.map((p) => (p.field.startsWith('(body).') ? { ...p, field: p.field.slice(7) } : p))) : out;
}

/** FR-183.4: a change "for the next period" starts on the first day of the next month at 00:00 UTC. */
export const startOfNextPeriod = (now: Date): Date => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

/** The plan as it is now: a waiting change whose day has come is applied. */
export function effectiveOf<T extends PlanLike>(plan: T, now: Date): T {
  if (!plan.pending || !plan.pendingFrom || plan.pendingFrom.getTime() > now.getTime()) return plan;
  return { ...plan, ...plan.pending, pending: undefined, pendingFrom: undefined };
}

/** FR-183.3: the plan a tenant needs for a feature: the active plan with the fewest features that includes it. */
export function planNeededFor(feature: string, plans: readonly PlanLike[], now: Date): PlanLike | undefined {
  return plans.map((p) => effectiveOf(p, now)).filter((p) => p.status === 'active' && p.features.includes(feature)).sort((a, b) => a.features.length - b.features.length || a.code.localeCompare(b.code))[0];
}
