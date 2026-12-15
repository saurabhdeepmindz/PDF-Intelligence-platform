/**
 * @file    quota-rules.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Rules of quotas and limits. In plain words: a tenant has a hard limit (stops new use) and a soft limit (warns) for each measure; the plan gives the default and a platform administrator may set another for one tenant; a request is checked against both, and a refusal names the limit and how to raise it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-005
 * @ac       AC-USG-03, AC-USG-04, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-04, API-USG-05
 * @subtask  ST-USG01-005-BE-04
 */


import type { FieldProblem } from '@pdf/security';
import { LIMIT_KEYS } from './plan-rules';
import type { LimitKey, Limits } from './plan-rules';

/** {blue}Suggested: a soft limit that nobody set is 80 percent of the hard limit.{/blue} */
export const DEFAULT_SOFT_RATIO = 0.8;
export interface Override { soft?: number; hard?: number }
export type Overrides = Partial<Record<LimitKey, Override>>;
export interface EffectiveLimit { key: LimitKey; hard: number; soft: number; hardSource: 'plan' | 'tenant'; softSource: 'plan' | 'tenant' }
export type UseState = 'ok' | 'warn' | 'blocked';
export interface UseDecision { state: UseState; key: LimitKey; limit: number; used: number; message?: string }

const MAX = 1_000_000_000;
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const fail = (fields: FieldProblem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields }); };
const whole = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= MAX;

/** The body of API-USG-05: `limits` maps a limit name to its own `soft` and `hard` values; the whole list replaces the tenant's earlier one ({} goes back to the plan). */
export function checkQuotaBody(input: unknown): Overrides {
  const problems: FieldProblem[] = [];
  if (!isObject(input)) return fail([{ field: '(body)', problem: 'must be an object' }]);
  for (const k of Object.keys(input)) if (k !== 'limits') problems.push({ field: k, problem: 'is not a known field' });
  const out: Overrides = {};
  if (!isObject(input.limits)) problems.push({ field: 'limits', problem: 'must be an object' });
  else {
    for (const [k, v] of Object.entries(input.limits)) {
      if (!(LIMIT_KEYS as readonly string[]).includes(k)) { problems.push({ field: `limits.${k}`, problem: 'is not a known limit' }); continue; }
      if (!isObject(v) || Object.keys(v).length === 0) { problems.push({ field: `limits.${k}`, problem: 'needs a soft or a hard value' }); continue; }
      const o: Override = {};
      for (const [f, n] of Object.entries(v)) {
        if (f !== 'soft' && f !== 'hard') problems.push({ field: `limits.${k}.${f}`, problem: 'is not a known field' });
        else if (!whole(n)) problems.push({ field: `limits.${k}.${f}`, problem: `must be a whole number from 1 to ${MAX}` });
        else o[f] = n;
      }
      if (o.soft !== undefined && o.hard !== undefined && o.soft > o.hard) problems.push({ field: `limits.${k}.soft`, problem: 'must not be above the hard limit' });
      out[k as LimitKey] = o;
    }
  }
  return problems.length ? fail(problems) : out;
}

/** FR-182.1: what counts for a tenant: its own value if set, otherwise the plan's (soft: 80 percent of the hard limit). */
export function effectiveLimits(plan: Limits, own: Overrides): EffectiveLimit[] {
  const out: EffectiveLimit[] = [];
  for (const key of LIMIT_KEYS) {
    const o = own[key];
    const hard = o?.hard ?? plan[key];
    if (hard === undefined) continue;
    const soft = o?.soft ?? Math.max(1, Math.floor(hard * DEFAULT_SOFT_RATIO));
    out.push({ key, hard, soft: Math.min(soft, hard), hardSource: o?.hard !== undefined ? 'tenant' : 'plan', softSource: o?.soft !== undefined ? 'tenant' : 'plan' });
  }
  return out;
}

/** Problems of a set of overrides against the plan: a soft limit above the hard limit that counts. */
export function overrideProblems(plan: Limits, own: Overrides): FieldProblem[] {
  const out: FieldProblem[] = [];
  for (const [k, o] of Object.entries(own) as [LimitKey, Override][]) {
    const hard = o.hard ?? plan[k];
    if (hard === undefined && o.soft !== undefined) out.push({ field: `limits.${k}.soft`, problem: 'needs a hard limit; the plan has none' });
    else if (hard !== undefined && o.soft !== undefined && o.soft > hard) out.push({ field: `limits.${k}.soft`, problem: 'must not be above the hard limit' });
  }
  return out;
}

/** FR-182.2 and FR-182.3: may a new request that adds `add` to `used` go on? Only new requests are checked; work already accepted is never stopped here. */
export function decideUse(limit: EffectiveLimit, used: number, add: number): UseDecision {
  const after = used + add;
  if (after > limit.hard) return { state: 'blocked', key: limit.key, limit: limit.hard, used, message: `The limit "${limit.key}" (${limit.hard}) is reached. Ask your administrator to raise it or move to a larger plan.` };
  if (after >= limit.soft) return { state: 'warn', key: limit.key, limit: limit.soft, used, message: `Use is close to the limit "${limit.key}".` };
  return { state: 'ok', key: limit.key, limit: limit.hard, used };
}
