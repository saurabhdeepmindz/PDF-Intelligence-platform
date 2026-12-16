/**
 * @file    pipeline-rules.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Field rules of pipelines. In plain words: which steps exist, in what order they may be chained, how a list query and a run request must look, and what the ready-made pipelines are.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-005
 * @ac       AC-PIP-01, AC-PIP-02, AC-PIP-03, AC-SEC-PADM-13-01, AC-SEC-PADM-13-02, AC-SEC-PADM-13-03, AC-SEC-PADM-13-04, AC-SEC-PADM-13-05
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @subtask  ST-PIP01-005-BE-04
 */


import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';

/** {blue}Suggested steps; KCHSL to confirm the list of ready-made pipelines (FRD query).{/blue} */
export const STEP_CODES = ['validate', 'ocr', 'extract', 'structure', 'review', 'publish'] as const;
export type StepCode = (typeof STEP_CODES)[number];
export const MAX_STEPS = 12;
export const MAX_DOCUMENTS_PER_RUN = 50;
export const DEFAULT_LIMIT = 25;

/** A step that must come before another step when both are in the chain. */
const BEFORE: ReadonlyArray<readonly [StepCode, StepCode]> = [['validate', 'ocr'], ['validate', 'extract'], ['ocr', 'extract'], ['extract', 'structure'], ['structure', 'review'], ['review', 'publish'], ['structure', 'publish']];
/** A step that needs another step earlier in the same chain. */
const NEEDS: ReadonlyArray<readonly [StepCode, StepCode]> = [['structure', 'extract'], ['review', 'structure'], ['publish', 'structure']];

/** {blue}Suggested options of each step; the processing modules will add their own.{/blue} */
export const STEP_OPTIONS: Readonly<Record<StepCode, Readonly<Record<string, FieldRule>>>> = {
  validate: { max_pages: { type: 'int', min: 1, max: 2000, optional: true }, max_size_mb: { type: 'int', min: 1, max: 200, optional: true } },
  ocr: { language: { type: 'enum', values: ['en', 'hi', 'mixed'], optional: true } },
  extract: { include_tables: { type: 'bool', optional: true } },
  structure: {}, review: {}, publish: {},
};
export type OptionValue = string | number | boolean;
/** One step of a pipeline as saved: it may be switched off and may carry options. The order of the list is the order the steps run in. */
export interface StepSetting { step: StepCode | `custom.${string}`; enabled: boolean; options: Record<string, OptionValue> }
export const plain = (steps: readonly StepCode[]): StepSetting[] => steps.map((step) => ({ step, enabled: true, options: {} }));
export const MAX_NAME = 60;
export const MAX_DESCRIPTION = 300;
export const MAX_PIPELINES_PER_TENANT = 50;

export interface ReadyMadePipeline { id: string; name: string; description: string; steps: readonly StepCode[] }
export const READY_MADE: readonly ReadyMadePipeline[] = [
  { id: '00000000-0000-4000-8100-000000000001', name: 'standard', description: 'Digital documents: check the file, read the fields, give the result a fixed structure.', steps: ['validate', 'extract', 'structure'] },
  { id: '00000000-0000-4000-8100-000000000002', name: 'scanned', description: 'Scanned documents: check the file, recognise the text, read the fields, give the result a fixed structure.', steps: ['validate', 'ocr', 'extract', 'structure'] },
  { id: '00000000-0000-4000-8100-000000000003', name: 'reviewed', description: 'Digital documents with a person checking the result before it is published.', steps: ['validate', 'extract', 'structure', 'review', 'publish'] },
  { id: '00000000-0000-4000-8100-000000000004', name: 'scanned-reviewed', description: 'Scanned documents with a person checking the result before it is published.', steps: ['validate', 'ocr', 'extract', 'structure', 'review', 'publish'] },
  { id: '00000000-0000-4000-8100-000000000005', name: 'extract-only', description: 'Digital documents: check the file and read the text, tables and fields; no fixed structure is made.', steps: ['validate', 'extract'] },
  { id: '00000000-0000-4000-8100-000000000006', name: 'scanned-extract-only', description: 'Scanned documents: check the file, recognise the text and read the fields; no fixed structure is made.', steps: ['validate', 'ocr', 'extract'] },
];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const PIPELINE_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  list: { limit: { type: 'int', min: 1, max: 100, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true } },
  id: { pipeline_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
};

const fail = (problems: FieldProblem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems }); };
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Can these steps work together? Returns the reasons, in plain words, or an empty list. Used when a pipeline is saved; only steps that are switched on take part in the order rules. */
export function stepProblems(steps: readonly string[], custom: readonly string[] = []): string[] {
  const out: string[] = [];
  if (steps.length < 1 || steps.length > MAX_STEPS) out.push(`needs 1 to ${MAX_STEPS} steps`);
  const unknown = steps.filter((s) => !(STEP_CODES as readonly string[]).includes(s) && !custom.includes(s));
  if (unknown.length) out.push('names a step that does not exist');
  if (new Set(steps).size !== steps.length) out.push('names a step more than once');
  if (out.length) return out;
  const at = (s: string): number => steps.indexOf(s);
  for (const [a, b] of BEFORE) if (at(a) >= 0 && at(b) >= 0 && at(a) > at(b)) out.push(`${a} must come before ${b}`);
  for (const [a, b] of NEEDS) if (at(a) >= 0 && at(b) < 0) out.push(`${a} needs ${b} earlier in the chain`);
  return out;
}

/** The body of API-PIP-05: the documents to run the pipeline on (1 to 50 different identifiers), and optionally a start time (`run_at`) or `off_peak: true`. */
export function checkRun(validator: RequestValidator, input: unknown): { documentIds: string[]; runAt?: string; offPeak?: boolean } {
  if (!isObject(input)) return validator.validate({ document_ids: { type: 'string' } }, input) as never;
  const { document_ids: ids, run_at: runAt, off_peak: offPeak, ...rest } = input;
  const problems: FieldProblem[] = Object.keys(rest).map((k) => ({ field: k, problem: 'unknown field' }));
  if (runAt !== undefined && typeof runAt !== 'string') problems.push({ field: 'run_at', problem: 'must be a date and time' });
  if (offPeak !== undefined && typeof offPeak !== 'boolean') problems.push({ field: 'off_peak', problem: 'must be true or false' });
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > MAX_DOCUMENTS_PER_RUN) problems.push({ field: 'document_ids', problem: `must list 1 to ${MAX_DOCUMENTS_PER_RUN} documents` });
  else {
    ids.forEach((v, i) => { if (typeof v !== 'string' || !UUID.test(v)) problems.push({ field: `document_ids[${i}]`, problem: 'is not a valid identifier' }); });
    if (!problems.length && new Set(ids).size !== ids.length) problems.push({ field: 'document_ids', problem: 'names a document more than once' });
  }
  return problems.length ? fail(problems) : { documentIds: ids as string[], runAt: runAt as string | undefined, offPeak: offPeak as boolean | undefined };
}

export const NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 ._-]*$/;
const NAME: Readonly<Record<string, FieldRule>> = { name: { type: 'string', min: 2, max: MAX_NAME, pattern: NAME_PATTERN } };
const SETTING_HEAD: Readonly<Record<string, FieldRule>> = { step: { type: 'enum', values: [...STEP_CODES] }, enabled: { type: 'bool', optional: true } };
const NAME_OPTIONAL: Readonly<Record<string, FieldRule>> = { name: { ...NAME.name, optional: true }, description: { type: 'string', min: 1, max: MAX_DESCRIPTION, optional: true } };

export interface ConfigureInput { name?: string; description?: string; steps?: StepSetting[] }
export interface CopyInput { name: string; description?: string }

function inner(validator: RequestValidator, schema: Readonly<Record<string, FieldRule>>, value: unknown, path: string, out: FieldProblem[]): Record<string, unknown> {
  try { return validator.validate(schema, value); } catch (e) { for (const f of (e as { fields?: FieldProblem[] }).fields ?? []) out.push({ field: f.field === '(body)' ? path : `${path}.${f.field}`, problem: f.problem }); return {}; }
}

/** The option rules of the custom steps a project registered, by code. */
export type CustomOptionRules = Readonly<Record<string, Readonly<Record<string, FieldRule>>>>;

function checkSettings(validator: RequestValidator, list: unknown, problems: FieldProblem[], custom: CustomOptionRules): StepSetting[] | undefined {
  if (!Array.isArray(list) || list.length < 1 || list.length > MAX_STEPS) { problems.push({ field: 'steps', problem: `must list 1 to ${MAX_STEPS} steps` }); return undefined; }
  const mine: FieldProblem[] = [];
  const settings = list.map((raw, i): StepSetting => {
    const path = `steps[${i}]`;
    if (!isObject(raw)) { mine.push({ field: path, problem: 'must be an object' }); return undefined as never; }
    const { options, ...head } = raw;
    const h = inner(validator, { ...SETTING_HEAD, step: { type: 'enum', values: [...STEP_CODES, ...Object.keys(custom)] } }, head, path, mine) as { step?: StepCode; enabled?: boolean };
    let opts: Record<string, OptionValue> = {};
    if (options !== undefined) {
      if (!isObject(options) || !h.step) { if (h.step) mine.push({ field: `${path}.options`, problem: 'must be an object of name and value pairs' }); }
      else opts = inner(validator, (STEP_OPTIONS as Record<string, Readonly<Record<string, FieldRule>>>)[h.step] ?? custom[h.step] ?? {}, options, `${path}.options`, mine) as Record<string, OptionValue>;
    }
    return { step: h.step as StepCode, enabled: h.enabled ?? true, options: Object.fromEntries(Object.entries(opts).filter(([, v]) => v !== undefined)) };
  });
  problems.push(...mine);
  if (mine.length) return undefined;
  const on = settings.filter((s) => s.enabled).map((s) => s.step);
  const reasons = on.length ? stepProblems(on, Object.keys(custom)) : [];
  const dupes = settings.length !== new Set(settings.map((s) => s.step)).size;
  if (dupes) reasons.push('names a step more than once');
  if (!settings.some((s) => s.enabled)) reasons.push('needs at least one step that is switched on');
  if (reasons.length) { problems.push({ field: 'steps', problem: [...new Set(reasons)].join('; ') }); return undefined; }
  return settings;
}

/** The body of API-PIP-04: any of the name, the description and the whole list of steps (the list replaces the old one). */
export function checkConfigure(validator: RequestValidator, input: unknown, custom: CustomOptionRules = {}): ConfigureInput {
  if (!isObject(input)) return validator.validate(NAME_OPTIONAL, input) as never;
  const { steps, ...rest } = input;
  const problems: FieldProblem[] = [];
  const head = inner(validator, NAME_OPTIONAL, rest, '(body)', problems) as { name?: string; description?: string };
  const out: ConfigureInput = { name: head.name, description: head.description };
  if (steps !== undefined) out.steps = checkSettings(validator, steps, problems, custom);
  if (!problems.length && out.name === undefined && out.description === undefined && out.steps === undefined) problems.push({ field: '(body)', problem: 'nothing to change' });
  return problems.length ? fail(problems.map((p) => (p.field.startsWith('(body).') ? { ...p, field: p.field.slice(7) } : p))) : out;
}

/** The body of API-PIP-03: the name of the copy and, if wanted, its description. */
export function checkCopy(validator: RequestValidator, input: unknown): CopyInput {
  const r = validator.validate({ ...NAME, description: NAME_OPTIONAL.description }, input) as { name: string; description?: string };
  return { name: r.name, description: r.description };
}

/** Two lists of settings that make the same pipeline: same steps, order, switches and options. */
export function sameSettings(a: readonly StepSetting[], b: readonly StepSetting[]): boolean {
  return JSON.stringify(a.map((s) => [s.step, s.enabled, Object.entries(s.options).sort()])) === JSON.stringify(b.map((s) => [s.step, s.enabled, Object.entries(s.options).sort()]));
}
