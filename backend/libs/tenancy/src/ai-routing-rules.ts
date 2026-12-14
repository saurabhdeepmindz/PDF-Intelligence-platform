/**
 * @file    ai-routing-rules.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Field rules of model routing. In plain words: which tasks and cost tiers exist, how a rule and its fall-back chain must look, and how a tenant lists the providers it forbids.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-006
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-06, API-AIG-07
 * @subtask  ST-AIG01-006-BE-04
 */


import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';

/** {blue}Suggested tasks and cost tiers; KCHSL to confirm.{/blue} */
export const ROUTING_TASKS = ['structure', 'summarise', 'extract', 'classify', 'answer'] as const;
export const COST_TIERS = ['economy', 'standard', 'premium'] as const;
export type RoutingTask = (typeof ROUTING_TASKS)[number];
export type CostTier = (typeof COST_TIERS)[number];
export const MAX_RULES = 20;
export const MAX_CHAIN = 4;
export const MAX_FORBIDDEN = 50;
export const DEFAULT_TIMEOUT_SECONDS = 30;

export interface ChainStep { providerId: string; model?: string }
export interface RoutingRule { task: RoutingTask; costTier: CostTier; chain: ChainStep[] }
export interface PlatformRoutingInput { rules?: RoutingRule[]; timeoutSeconds?: number }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TIMEOUT: Readonly<Record<string, FieldRule>> = { timeout_seconds: { type: 'int', min: 5, max: 120, optional: true } };
const RULE: Readonly<Record<string, FieldRule>> = { task: { type: 'enum', values: [...ROUTING_TASKS] }, cost_tier: { type: 'enum', values: [...COST_TIERS] } };
const STEP: Readonly<Record<string, FieldRule>> = { provider_id: { type: 'string', min: 36, max: 36, pattern: UUID }, model: { type: 'string', min: 2, max: 80, pattern: /^[A-Za-z0-9][A-Za-z0-9._:/-]*$/, optional: true } };

const fail = (problems: FieldProblem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems }); };
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const inner = (validator: RequestValidator, schema: Readonly<Record<string, FieldRule>>, value: unknown, path: string, out: FieldProblem[]): Record<string, unknown> => {
  try { return validator.validate(schema, value); } catch (e) { for (const f of (e as { fields?: FieldProblem[] }).fields ?? []) out.push({ field: f.field === '(body)' ? path : `${path}.${f.field}`, problem: f.problem }); return {}; }
};

/** API-AIG-07 body of the platform administrator: the rules (whole list, replaces the old one) and the time limit; at least one of them. */
export function checkPlatformRouting(validator: RequestValidator, input: unknown): PlatformRoutingInput {
  if (!isObject(input)) return validator.validate(TIMEOUT, input) as never;
  const { rules, ...rest } = input;
  const problems: FieldProblem[] = [];
  const scalars = inner(validator, TIMEOUT, rest, '(body)', problems) as { timeout_seconds?: number };
  const out: PlatformRoutingInput = { timeoutSeconds: scalars.timeout_seconds };
  if (rules !== undefined) {
    if (!Array.isArray(rules) || rules.length > MAX_RULES) problems.push({ field: 'rules', problem: `must be a list of at most ${MAX_RULES} rules` });
    else {
      const seen = new Set<string>();
      out.rules = rules.map((r, i) => {
        const path = `rules[${i}]`;
        if (!isObject(r)) { problems.push({ field: path, problem: 'must be an object' }); return undefined as never; }
        const { chain, ...head } = r;
        const h = inner(validator, RULE, head, path, problems) as { task?: RoutingTask; cost_tier?: CostTier };
        const key = `${h.task}:${h.cost_tier}`;
        if (h.task && h.cost_tier && seen.has(key)) problems.push({ field: path, problem: 'repeats a task and cost tier of an earlier rule' });
        seen.add(key);
        let steps: ChainStep[] = [];
        if (!Array.isArray(chain) || chain.length < 1 || chain.length > MAX_CHAIN) problems.push({ field: `${path}.chain`, problem: `must list 1 to ${MAX_CHAIN} providers, the first is tried first` });
        else {
          steps = chain.map((c, j) => { const s = inner(validator, STEP, c, `${path}.chain[${j}]`, problems) as { provider_id?: string; model?: string }; return { providerId: s.provider_id as string, model: s.model }; });
          if (new Set(steps.map((s) => s.providerId)).size !== steps.length) problems.push({ field: `${path}.chain`, problem: 'names a provider more than once' });
        }
        return { task: h.task as RoutingTask, costTier: h.cost_tier as CostTier, chain: steps };
      });
    }
  }
  if (!problems.length && out.rules === undefined && out.timeoutSeconds === undefined) problems.push({ field: '(body)', problem: 'nothing to change' });
  return problems.length ? fail(problems) : out;
}

/** API-AIG-07 body of a tenant administrator: the providers this tenant forbids (whole list; empty clears it). */
export function checkTenantRouting(validator: RequestValidator, input: unknown): string[] {
  if (!isObject(input)) return validator.validate({ forbidden_provider_ids: { type: 'string' } }, input) as never;
  const { forbidden_provider_ids: list, ...rest } = input;
  const problems: FieldProblem[] = [];
  for (const k of Object.keys(rest)) problems.push({ field: k, problem: 'unknown field' });
  if (!Array.isArray(list) || list.length > MAX_FORBIDDEN) problems.push({ field: 'forbidden_provider_ids', problem: `must be a list of at most ${MAX_FORBIDDEN} provider identifiers` });
  else if (list.some((v) => typeof v !== 'string' || !UUID.test(v)) || new Set(list).size !== list.length) problems.push({ field: 'forbidden_provider_ids', problem: 'holds an identifier that is not valid or is repeated' });
  return problems.length ? fail(problems) : (list as string[]);
}

export const ROUTING_QUERY_RULES: Readonly<Record<string, FieldRule>> = {};
