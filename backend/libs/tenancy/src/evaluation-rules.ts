/**
 * @file    evaluation-rules.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The rules of golden sets and their scoring. In plain words: what a golden set and a run request may hold, and how an answer is scored against the correct answer and compared with the earlier run.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-011
 * @ac       AC-AIG-17, AC-AIG-18, AC-AIG-19, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @subtask  ST-AIG01-011-BE-04
 */


import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';

/** {blue}At most 100 golden sets per owner, 100 test documents per set, 20,000 characters per document and per expected answer; KCHSL to confirm.{/blue} */
export const MAX_SETS = 100;
export const MAX_ITEMS = 100;
export const MAX_TEXT = 20_000;
export const MAX_EXPECTED_BYTES = 20_000;
export const MAX_DEPTH = 6;
export const DEFAULT_LIMIT = 25;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NAME = /^[A-Za-z0-9][A-Za-z0-9 ._-]*$/;
const LABEL = /^[a-z][a-z0-9_-]{1,39}$/;
const MODEL = /^[A-Za-z0-9][A-Za-z0-9._:/-]{1,79}$/;
const TEXT = /^[^\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]+$/;

export const GOLDEN_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  /** API-AIG-13 body, without the item list (checked by hand). */
  create: { name: { type: 'string', min: 2, max: 80, pattern: NAME }, document_type: { type: 'string', min: 2, max: 40, pattern: LABEL } },
  item: { name: { type: 'string', min: 1, max: 80, pattern: NAME }, text: { type: 'string', min: 10, max: MAX_TEXT, pattern: TEXT } },
  /** API-AIG-14 body: a prompt version, or a provider with a model, or both. */
  run: { prompt_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true }, provider_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true }, model: { type: 'string', min: 2, max: 80, pattern: MODEL, optional: true } },
  id: { golden_set_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  list: { limit: { type: 'int', min: 1, max: 100, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true } },
};

export interface GoldenItem { name: string; text: string; expected: Record<string, unknown> }
export interface GoldenSetInput { name: string; documentType: string; items: GoldenItem[] }
export interface RunTarget { promptId?: string; providerId?: string; model?: string }
export type Change = 'new' | 'same' | 'better' | 'worse';
export interface ItemResult { name: string; scorePermille: number; answered: boolean; change: Change }
export interface RunScore { accuracyPermille: number; worseCount: number; results: ItemResult[] }

const fail = (fields: FieldProblem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields }); };
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const within = (v: unknown, depth: number): boolean => depth <= MAX_DEPTH && (!isObject(v) && !Array.isArray(v) ? true : (Array.isArray(v) ? v : Object.values(v)).every((x) => within(x, depth + 1)));

/** Check a golden set: the name, the document type, and 1 to 100 test documents each with a name, a text and the expected answer as an object. */
export function checkGoldenSet(validator: RequestValidator, input: unknown): GoldenSetInput {
  if (!isObject(input)) return validator.validate(GOLDEN_RULES.create, input) as never;
  const { items, ...head } = input;
  const problems: FieldProblem[] = [];
  let top: Record<string, unknown> = {};
  try { top = validator.validate(GOLDEN_RULES.create, head); } catch (e) { problems.push(...((e as { fields?: FieldProblem[] }).fields ?? [])); }
  const out: GoldenItem[] = [];
  if (!Array.isArray(items) || items.length < 1 || items.length > MAX_ITEMS) problems.push({ field: 'items', problem: `must list 1 to ${MAX_ITEMS} test documents` });
  else {
    const names = new Set<string>();
    items.forEach((raw, i) => {
      const path = `items[${i}]`;
      if (!isObject(raw)) { problems.push({ field: path, problem: 'must be an object' }); return; }
      const { expected, ...rest } = raw;
      try { validator.validate(GOLDEN_RULES.item, rest); } catch (e) { for (const f of (e as { fields?: FieldProblem[] }).fields ?? []) problems.push({ field: `${path}.${f.field}`, problem: f.problem }); }
      if (typeof rest.name === 'string') { if (names.has(rest.name.toLowerCase())) problems.push({ field: `${path}.name`, problem: 'repeats an earlier name' }); names.add(rest.name.toLowerCase()); }
      if (!isObject(expected) || Object.keys(expected).length === 0) problems.push({ field: `${path}.expected`, problem: 'must be an object with at least one field' });
      else if (!within(expected, 0) || Buffer.byteLength(JSON.stringify(expected)) > MAX_EXPECTED_BYTES) problems.push({ field: `${path}.expected`, problem: 'is too large or nested too deeply' });
      else out.push({ name: rest.name as string, text: rest.text as string, expected });
    });
  }
  if (problems.length) fail(problems);
  return { name: top.name as string, documentType: top.document_type as string, items: out };
}

/** Check a run request: a prompt version, or a provider with a model (a model needs its provider and the other way round). */
export function checkRunTarget(validator: RequestValidator, input: unknown): RunTarget {
  const r = validator.validate(GOLDEN_RULES.run, input ?? {}) as { prompt_id?: string; provider_id?: string; model?: string };
  const problems: FieldProblem[] = [];
  if (!r.prompt_id && !r.model && !r.provider_id) problems.push({ field: '(body)', problem: 'name a prompt version or a model with its provider' });
  if (r.model && !r.provider_id) problems.push({ field: 'provider_id', problem: 'is required with a model' });
  if (r.provider_id && !r.model) problems.push({ field: 'model', problem: 'is required with a provider' });
  if (problems.length) fail(problems);
  return { promptId: r.prompt_id, providerId: r.provider_id, model: r.model };
}

const norm = (v: unknown): unknown => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').toLowerCase() : v);
/** Every value of an expected answer with its path. */
function leaves(v: unknown, path: string, out: [string, unknown][]): [string, unknown][] {
  if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${path}[${i}]`, out));
  else if (isObject(v)) for (const [k, x] of Object.entries(v)) leaves(x, path ? `${path}.${k}` : k, out);
  else out.push([path, v]);
  return out;
}
const at = (v: unknown, path: string): unknown => path.split(/\.|(?=\[)/).filter(Boolean).reduce<unknown>((cur, part) => {
  if (cur === undefined || cur === null) return undefined;
  const m = /^\[(\d+)\]$/.exec(part);
  return m ? (Array.isArray(cur) ? cur[Number(m[1])] : undefined) : isObject(cur) ? cur[part] : undefined;
}, v);

/** Score an answer: the share of the expected values it holds, in whole thousandths. Strings match ignoring case and extra spaces. */
export function scoreItem(expected: Record<string, unknown>, actual: unknown): number {
  const all = leaves(expected, '', []);
  const right = all.filter(([p, v]) => norm(at(actual, p)) === norm(v)).length;
  return all.length ? Math.round((right * 1000) / all.length) : 0;
}

/** Score a whole run and compare each document with the same document of the earlier run: a lower score is `worse`. */
export function scoreRun(items: readonly GoldenItem[], answers: unknown, earlier?: readonly { name: string; scorePermille: number }[]): RunScore {
  const given = isObject(answers) ? answers : {};
  const before = new Map((earlier ?? []).map((r) => [r.name, r.scorePermille]));
  const results = items.map((it): ItemResult => {
    const answered = Object.prototype.hasOwnProperty.call(given, it.name);
    const scorePermille = answered ? scoreItem(it.expected, given[it.name]) : 0;
    const was = before.get(it.name);
    const change: Change = was === undefined ? 'new' : scorePermille < was ? 'worse' : scorePermille > was ? 'better' : 'same';
    return { name: it.name, scorePermille, answered, change };
  });
  const total = results.reduce((a, r) => a + r.scorePermille, 0);
  return { accuracyPermille: results.length ? Math.round(total / results.length) : 0, worseCount: results.filter((r) => r.change === 'worse').length, results };
}
