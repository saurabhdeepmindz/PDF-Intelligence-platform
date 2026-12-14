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

export interface ReadyMadePipeline { id: string; name: string; description: string; steps: readonly StepCode[] }
export const READY_MADE: readonly ReadyMadePipeline[] = [
  { id: '00000000-0000-4000-8100-000000000001', name: 'standard', description: 'Digital documents: check the file, read the fields, give the result a fixed structure.', steps: ['validate', 'extract', 'structure'] },
  { id: '00000000-0000-4000-8100-000000000002', name: 'scanned', description: 'Scanned documents: check the file, recognise the text, read the fields, give the result a fixed structure.', steps: ['validate', 'ocr', 'extract', 'structure'] },
  { id: '00000000-0000-4000-8100-000000000003', name: 'reviewed', description: 'Digital documents with a person checking the result before it is published.', steps: ['validate', 'extract', 'structure', 'review', 'publish'] },
  { id: '00000000-0000-4000-8100-000000000004', name: 'scanned-reviewed', description: 'Scanned documents with a person checking the result before it is published.', steps: ['validate', 'ocr', 'extract', 'structure', 'review', 'publish'] },
];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const PIPELINE_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  list: { limit: { type: 'int', min: 1, max: 100, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true } },
  id: { pipeline_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
};

const fail = (problems: FieldProblem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems }); };
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Can these steps work together? Returns the reasons, in plain words, or an empty list. Used when a pipeline is saved. */
export function stepProblems(steps: readonly string[]): string[] {
  const out: string[] = [];
  if (steps.length < 1 || steps.length > MAX_STEPS) out.push(`needs 1 to ${MAX_STEPS} steps`);
  const unknown = steps.filter((s) => !(STEP_CODES as readonly string[]).includes(s));
  if (unknown.length) out.push('names a step that does not exist');
  if (new Set(steps).size !== steps.length) out.push('names a step more than once');
  if (out.length) return out;
  const at = (s: string): number => steps.indexOf(s);
  for (const [a, b] of BEFORE) if (at(a) >= 0 && at(b) >= 0 && at(a) > at(b)) out.push(`${a} must come before ${b}`);
  for (const [a, b] of NEEDS) if (at(a) >= 0 && at(b) < 0) out.push(`${a} needs ${b} earlier in the chain`);
  return out;
}

/** The body of API-PIP-05: the documents to run the pipeline on (1 to 50 different identifiers). */
export function checkRun(validator: RequestValidator, input: unknown): { documentIds: string[] } {
  if (!isObject(input)) return validator.validate({ document_ids: { type: 'string' } }, input) as never;
  const { document_ids: ids, ...rest } = input;
  const problems: FieldProblem[] = Object.keys(rest).map((k) => ({ field: k, problem: 'unknown field' }));
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > MAX_DOCUMENTS_PER_RUN) problems.push({ field: 'document_ids', problem: `must list 1 to ${MAX_DOCUMENTS_PER_RUN} documents` });
  else {
    ids.forEach((v, i) => { if (typeof v !== 'string' || !UUID.test(v)) problems.push({ field: `document_ids[${i}]`, problem: 'is not a valid identifier' }); });
    if (!problems.length && new Set(ids).size !== ids.length) problems.push({ field: 'document_ids', problem: 'names a document more than once' });
  }
  return problems.length ? fail(problems) : { documentIds: ids as string[] };
}
