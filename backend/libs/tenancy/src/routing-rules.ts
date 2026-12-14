/**
 * @file    routing-rules.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Rules of conditional routing. In plain words: a routing rule is one simple condition and one action; the first rule that fits decides; a document with low confidence goes to review unless a rule says otherwise; every decision comes with its reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-011
 * @ac       AC-PIP-21, AC-PIP-22, AC-PIP-23, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-07, API-PIP-08
 * @subtask  ST-PIP01-011-BE-04
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import { STEP_CODES } from './pipeline-rules';

export const MAX_ROUTE_RULES = 20;
export const ROUTE_FIELDS = { document_type: 'text', language: 'text', confidence: 'number', page_count: 'number' } as const;
export type RouteField = keyof typeof ROUTE_FIELDS;
export const TEXT_OPS = ['eq', 'ne', 'in'] as const;
export const NUMBER_OPS = ['eq', 'ne', 'lt', 'lte', 'gt', 'gte'] as const;
export const ACTIONS = ['send_to_review', 'skip_step', 'reject'] as const;
/** {blue}A document below this confidence goes to review when no rule decided otherwise (FR-141.2). Suggested; the tenant sets its own rules.{/blue} */
export const LOW_CONFIDENCE = 0.6;
export const SKIPPABLE = STEP_CODES.filter((s) => s !== 'validate');

export interface RouteRule { name: string; when: { field: RouteField; op: string; value: string | number | string[] }; then: { action: (typeof ACTIONS)[number]; step?: string } }
export interface Facts { documentType?: string; language?: string; confidence?: number; pageCount?: number }
export type Route = { route: 'continue' | 'send_to_review' | 'skip_step' | 'reject'; step?: string; rule?: string; reason: string };

const fail = (problems: FieldProblem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems }); };
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const SLUG = /^[a-z0-9][a-z0-9_.-]{0,39}$/;
const NAME = /^[A-Za-z0-9][A-Za-z0-9 ._-]{1,39}$/;

function checkRule(v: RequestValidator, raw: unknown, path: string, out: FieldProblem[]): RouteRule | undefined {
  if (!isObject(raw)) { out.push({ field: path, problem: 'must be an object' }); return undefined; }
  const before = out.length;
  const sub = (schema: Parameters<RequestValidator['validate']>[0], value: unknown, at: string): Record<string, unknown> => {
    try { return v.validate(schema, value); } catch (e) { for (const f of (e as { fields?: FieldProblem[] }).fields ?? []) out.push({ field: f.field === '(body)' ? at : `${at}.${f.field}`, problem: f.problem }); return {}; }
  };
  const { when, then, ...head } = raw;
  const h = sub({ name: { type: 'string', min: 2, max: 40, pattern: NAME } }, head, path) as { name?: string };
  const w = isObject(when) ? sub({ field: { type: 'enum', values: Object.keys(ROUTE_FIELDS) }, op: { type: 'enum', values: [...new Set([...TEXT_OPS, ...NUMBER_OPS])] } }, { field: when.field, op: when.op }, `${path}.when`) : (out.push({ field: `${path}.when`, problem: 'must be an object' }), {});
  const t = isObject(then) ? sub({ action: { type: 'enum', values: [...ACTIONS] }, step: { type: 'enum', values: [...SKIPPABLE], optional: true } }, then, `${path}.then`) : (out.push({ field: `${path}.then`, problem: 'must be an object' }), {});
  const field = w.field as RouteField | undefined;
  const op = w.op as string | undefined;
  if (isObject(when)) {
    const extra = Object.keys(when).filter((k) => !['field', 'op', 'value'].includes(k));
    extra.forEach((k) => out.push({ field: `${path}.when.${k}`, problem: 'unknown field' }));
    if (field && op) {
      const kind = ROUTE_FIELDS[field];
      const val = when.value;
      if (!(kind === 'text' ? TEXT_OPS : NUMBER_OPS).includes(op as never)) out.push({ field: `${path}.when.op`, problem: `cannot be used with ${field}` });
      else if (kind === 'number') { if (typeof val !== 'number' || !Number.isFinite(val) || (field === 'confidence' && (val < 0 || val > 1)) || (field === 'page_count' && (!Number.isInteger(val) || val < 1 || val > 100000))) out.push({ field: `${path}.when.value`, problem: field === 'confidence' ? 'must be a number from 0 to 1' : 'must be a whole number from 1 to 100000' }); }
      else if (op === 'in') { if (!Array.isArray(val) || val.length < 1 || val.length > 10 || val.some((x) => typeof x !== 'string' || !SLUG.test(x))) out.push({ field: `${path}.when.value`, problem: 'must list 1 to 10 lower-case names' }); }
      else if (typeof val !== 'string' || !SLUG.test(val)) out.push({ field: `${path}.when.value`, problem: 'must be a lower-case name' });
    }
  }
  if (t.action === 'skip_step' && !t.step) out.push({ field: `${path}.then.step`, problem: 'is needed to skip a step' });
  if (t.action !== undefined && t.action !== 'skip_step' && t.step !== undefined) out.push({ field: `${path}.then.step`, problem: 'is only used to skip a step' });
  if (out.length > before) return undefined;
  const value = (when as { value: string | number | string[] }).value;
  return { name: h.name as string, when: { field: field as RouteField, op: op as string, value }, then: { action: t.action as RouteRule['then']['action'], step: t.step as string | undefined } };
}

/** FR-141.3: a list of up to 20 rules, each one condition and one action, with different names. Problems name the field. */
export function checkRules(v: RequestValidator, list: unknown): RouteRule[] {
  if (!Array.isArray(list) || list.length > MAX_ROUTE_RULES) return fail([{ field: 'rules', problem: `must be a list of at most ${MAX_ROUTE_RULES} rules` }]);
  const out: FieldProblem[] = [];
  const rules = list.map((r, i) => checkRule(v, r, `rules[${i}]`, out));
  const names = rules.filter((r): r is RouteRule => !!r).map((r) => r.name.toLowerCase());
  if (!out.length && new Set(names).size !== names.length) out.push({ field: 'rules', problem: 'two rules have the same name' });
  return out.length ? fail(out) : (rules as RouteRule[]);
}

/** The body of a sample document for trying the rules before use. */
export function checkFacts(v: RequestValidator, raw: unknown): Facts {
  const r = v.validate({ document_type: { type: 'string', min: 1, max: 40, pattern: SLUG, optional: true }, language: { type: 'string', min: 2, max: 10, pattern: SLUG, optional: true }, confidence: { type: 'number', min: 0, max: 1, optional: true }, page_count: { type: 'int', min: 1, max: 100000, optional: true } }, raw) as Record<string, string | number | undefined>;
  return { documentType: r.document_type as string | undefined, language: r.language as string | undefined, confidence: r.confidence as number | undefined, pageCount: r.page_count as number | undefined };
}

const FACT: Record<RouteField, (f: Facts) => string | number | undefined> = { document_type: (f) => f.documentType, language: (f) => f.language, confidence: (f) => f.confidence, page_count: (f) => f.pageCount };
const SAYS: Record<string, string> = { eq: 'is', ne: 'is not', in: 'is one of', lt: 'is below', lte: 'is at most', gt: 'is above', gte: 'is at least' };
function holds(rule: RouteRule, f: Facts): boolean {
  const have = FACT[rule.when.field](f);
  if (have === undefined) return false;
  const want = rule.when.value;
  switch (rule.when.op) {
    case 'eq': return have === want;
    case 'ne': return have !== want;
    case 'in': return (want as string[]).includes(have as string);
    case 'lt': return (have as number) < (want as number);
    case 'lte': return (have as number) <= (want as number);
    case 'gt': return (have as number) > (want as number);
    default: return (have as number) >= (want as number);
  }
}
const ACTION_ROUTE: Record<RouteRule['then']['action'], Route['route']> = { send_to_review: 'send_to_review', skip_step: 'skip_step', reject: 'reject' };

/**
 * FR-141.1, .2, .4: the first rule that fits decides, and the answer says which rule and why. With no rule that fits, a document below LOW_CONFIDENCE goes to review; any other continues.
 * The reason names the field and the rule, never the document text.
 */
export function evaluate(rules: readonly RouteRule[], facts: Facts): Route {
  for (const r of rules) {
    if (!holds(r, facts)) continue;
    const v = r.when.value;
    return { route: ACTION_ROUTE[r.then.action], step: r.then.step, rule: r.name, reason: `rule "${r.name}": ${r.when.field} ${SAYS[r.when.op]} ${Array.isArray(v) ? v.join(', ') : v}` };
  }
  if (facts.confidence !== undefined && facts.confidence < LOW_CONFIDENCE) return { route: 'send_to_review', reason: `confidence ${facts.confidence} is below ${LOW_CONFIDENCE}` };
  return { route: 'continue', reason: 'no rule applies' };
}
