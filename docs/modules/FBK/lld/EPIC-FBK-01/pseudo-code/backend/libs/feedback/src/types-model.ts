/**
 * @file    types-model.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The rules of feedback types. In plain words: the four types every tenant starts with, and the checks of a new type and of a change to a type. No I/O.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/types-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-003
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @subtask  ST-FBK01-003-BE-02
 */


import { isObject, plain, unknownKeys } from './problem';
import type { Problem } from './problem';

export const MAX_TYPES = 50;
export const MAX_LANGUAGES = 20;
const KEY = /^[a-z][a-z0-9_]{1,39}$/;
const LANGUAGE = /^[a-z]{2}(-[A-Z]{2})?$/;

/** The types a tenant starts with (AC-FBK-07). */
export const DEFAULT_TYPES: ReadonlyArray<{ key: string; label: string }> = [
  { key: 'suggestion', label: 'Suggestion' }, { key: 'question', label: 'Question' }, { key: 'concern', label: 'Concern' }, { key: 'general_comment', label: 'General Comment' },
];
export const DEFAULT_TYPE_KEY = 'general_comment';

export interface NewType { key: string; label: string; labels: Record<string, string> }
export interface TypeChange { label?: string; labels?: Record<string, string>; retired?: boolean }

const labelProblem = (v: unknown, field: string): Problem[] => (typeof v === 'string' && v.trim().length >= 1 && v.length <= 80 && plain(v) && !/[\n\t]/.test(v) ? [] : [{ field, problem: 'must be 1 to 80 characters on one line' }]);

function translations(v: unknown, problems: Problem[]): Record<string, string> {
  if (!isObject(v)) { problems.push({ field: 'labels', problem: 'must be an object of language and name' }); return {}; }
  const names = Object.keys(v);
  if (names.length > MAX_LANGUAGES) problems.push({ field: 'labels', problem: `must hold at most ${MAX_LANGUAGES} languages` });
  const out: Record<string, string> = {};
  for (const lang of names.slice(0, MAX_LANGUAGES)) {
    if (!LANGUAGE.test(lang)) { problems.push({ field: 'labels', problem: 'a language must look like en or en-IN' }); continue; }
    const p = labelProblem(v[lang], `labels.${lang}`);
    if (p.length) problems.push(...p); else out[lang] = (v[lang] as string).trim();
  }
  return out;
}

/** A new type of the tenant, or the problems found. */
export function typeRequest(input: unknown): NewType | Problem[] {
  if (!isObject(input)) return [{ field: '(body)', problem: 'must be an object with key and label' }];
  const problems = unknownKeys(input, ['key', 'label', 'labels']);
  if (typeof input.key !== 'string' || !KEY.test(input.key)) problems.push({ field: 'key', problem: 'must be 2 to 40 characters: small letters, digits and _, starting with a letter' });
  problems.push(...labelProblem(input.label, 'label'));
  const labels = input.labels === undefined ? {} : translations(input.labels, problems);
  if (problems.length) return problems;
  return { key: input.key as string, label: (input.label as string).trim(), labels };
}

/** A change to a type (a name, the translations, retired or in use again), or the problems found. */
export function typeChange(input: unknown): TypeChange | Problem[] {
  if (!isObject(input)) return [{ field: '(body)', problem: 'must be an object' }];
  const problems = unknownKeys(input, ['label', 'labels', 'retired']);
  const out: TypeChange = {};
  if (input.label !== undefined) { const p = labelProblem(input.label, 'label'); problems.push(...p); if (!p.length) out.label = (input.label as string).trim(); }
  if (input.labels !== undefined) out.labels = translations(input.labels, problems);
  if (input.retired !== undefined) { if (typeof input.retired !== 'boolean') problems.push({ field: 'retired', problem: 'must be true or false' }); else out.retired = input.retired; }
  if (!problems.length && Object.keys(out).length === 0) problems.push({ field: '(body)', problem: 'must change at least one of label, labels and retired' });
  return problems.length ? problems : out;
}

/** The language asked for in a list: two letters, or two letters and a region. */
export const languageOf = (v: unknown): string | undefined => (typeof v === 'string' && LANGUAGE.test(v) ? v : undefined);
