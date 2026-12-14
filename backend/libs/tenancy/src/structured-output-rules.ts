/**
 * @file    structured-output-rules.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The structure rules of AI answers. In plain words: how a structure is described, the structure of each task, how an answer is read and how it is checked against its structure.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-008
 * @ac       AC-AIG-09, AC-AIG-10, AC-AIG-11
 * @contract none
 * @subtask  ST-AIG01-008-BE-02
 */


import { ROUTING_TASKS } from './ai-routing-rules';
import type { RoutingTask } from './ai-routing-rules';

/** {blue}Two repairs after the first answer, then the result is marked failed; KCHSL to confirm the agreed number.{/blue} */
export const MAX_REPAIRS = 2;
/** Longest answer read (characters) and deepest nesting checked; larger or deeper answers are refused, never cut short. */
export const MAX_ANSWER_LENGTH = 200_000;
export const MAX_DEPTH = 8;
export const MAX_PROBLEMS = 20;

export type FieldSpec =
  | { type: 'string'; min?: number; max?: number; nullable?: boolean; optional?: boolean }
  | { type: 'number' | 'integer'; min?: number; max?: number; nullable?: boolean; optional?: boolean }
  | { type: 'boolean'; nullable?: boolean; optional?: boolean }
  | { type: 'enum'; values: readonly string[]; nullable?: boolean; optional?: boolean }
  | { type: 'array'; items: FieldSpec; maxItems?: number; minItems?: number; optional?: boolean }
  | { type: 'object'; fields: Readonly<Record<string, FieldSpec>>; optional?: boolean };
export type StructureSpec = Extract<FieldSpec, { type: 'object' }>;
export interface StructureProblem { path: string; problem: string }
export type ParsedAnswer = { ok: true; value: unknown } | { ok: false; problem: string };

/** {blue}Suggested structures of the five tasks; KCHSL and the extraction stories decide the real ones.{/blue} */
export const TASK_STRUCTURES: Readonly<Record<RoutingTask, StructureSpec>> = {
  structure: { type: 'object', fields: { sections: { type: 'array', minItems: 1, maxItems: 500, items: { type: 'object', fields: { title: { type: 'string', min: 1, max: 300 }, level: { type: 'integer', min: 1, max: 6 }, text: { type: 'string', max: 50000 } } } } } },
  summarise: { type: 'object', fields: { summary: { type: 'string', min: 1, max: 10000 }, key_points: { type: 'array', maxItems: 30, optional: true, items: { type: 'string', min: 1, max: 1000 } } } },
  extract: { type: 'object', fields: { fields: { type: 'array', maxItems: 500, items: { type: 'object', fields: { name: { type: 'string', min: 1, max: 100 }, value: { type: 'string', max: 5000, nullable: true }, confidence: { type: 'number', min: 0, max: 1, optional: true } } } } } },
  classify: { type: 'object', fields: { label: { type: 'string', min: 1, max: 100 }, confidence: { type: 'number', min: 0, max: 1 } } },
  answer: { type: 'object', fields: { answer: { type: 'string', min: 1, max: 10000 }, sources: { type: 'array', maxItems: 20, optional: true, items: { type: 'object', fields: { page: { type: 'integer', min: 1, max: 100000 }, quote: { type: 'string', max: 1000, optional: true } } } } } },
};
export const isTask = (t: string): t is RoutingTask => (ROUTING_TASKS as readonly string[]).includes(t);

const FENCE = /^```(?:json)?\s*\n([\s\S]*?)\n```$/i;

/** Read an answer as JSON. One fenced block is allowed; any other text around it is refused. */
export function parseAnswer(raw: unknown): ParsedAnswer {
  if (typeof raw !== 'string') return { ok: false, problem: 'the answer is not text' };
  if (raw.length > MAX_ANSWER_LENGTH) return { ok: false, problem: 'the answer is too long' };
  let text = raw.trim();
  const fenced = FENCE.exec(text);
  if (fenced) text = fenced[1].trim();
  if (!text.startsWith('{')) return { ok: false, problem: 'the answer is not a single JSON object' };
  try { return { ok: true, value: JSON.parse(text) as unknown }; } catch { return { ok: false, problem: 'the answer is not valid JSON' }; }
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Check a value against a structure. Problems name the path and the rule broken, never the value; extra fields are refused. */
export function checkStructure(spec: StructureSpec, value: unknown): StructureProblem[] {
  const out: StructureProblem[] = [];
  const walk = (s: FieldSpec, v: unknown, path: string, depth: number): void => {
    if (out.length >= MAX_PROBLEMS) return;
    const add = (problem: string): void => { out.push({ path, problem }); };
    if (depth > MAX_DEPTH) return add('is nested too deeply');
    if (v === null) { if (!('nullable' in s && s.nullable)) add('must not be null'); return; }
    switch (s.type) {
      case 'string':
        if (typeof v !== 'string') return add('must be text');
        if (s.min !== undefined && v.length < s.min) add(`must have at least ${s.min} characters`);
        if (s.max !== undefined && v.length > s.max) add(`must have at most ${s.max} characters`);
        return;
      case 'number': case 'integer':
        if (typeof v !== 'number' || !Number.isFinite(v)) return add('must be a number');
        if (s.type === 'integer' && !Number.isInteger(v)) return add('must be a whole number');
        if (s.min !== undefined && v < s.min) add(`must be at least ${s.min}`);
        if (s.max !== undefined && v > s.max) add(`must be at most ${s.max}`);
        return;
      case 'boolean': if (typeof v !== 'boolean') add('must be true or false'); return;
      case 'enum': if (typeof v !== 'string' || !s.values.includes(v)) add('is not an allowed value'); return;
      case 'array':
        if (!Array.isArray(v)) return add('must be a list');
        if (s.minItems !== undefined && v.length < s.minItems) add(`must have at least ${s.minItems} items`);
        if (s.maxItems !== undefined && v.length > s.maxItems) return add(`must have at most ${s.maxItems} items`);
        v.forEach((item, i) => walk(s.items, item, `${path}[${i}]`, depth + 1));
        return;
      case 'object': {
        if (!isObject(v)) return add('must be an object');
        for (const key of Object.keys(v)) if (!Object.prototype.hasOwnProperty.call(s.fields, key)) out.push({ path: path ? `${path}.${key}` : key, problem: 'is not an allowed field' });
        for (const [name, spec] of Object.entries(s.fields)) {
          const at = path ? `${path}.${name}` : name;
          if (!Object.prototype.hasOwnProperty.call(v, name) || v[name] === undefined) { if (!spec.optional) out.push({ path: at, problem: 'is required' }); continue; }
          walk(spec, v[name], at, depth + 1);
        }
      }
    }
  };
  walk(spec, value, '', 0);
  return out.slice(0, MAX_PROBLEMS);
}
