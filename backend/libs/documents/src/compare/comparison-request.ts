/**
 * @file    comparison-request.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The body of a comparison. In plain words: which two versions to compare and whether to ignore spaces and letter case; anything else is refused with the field named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/compare/comparison-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-SEC-CMP-02
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-001-BE-02
 */


import type { Problem } from '../insights/type-definitions';
import type { CompareOptions } from './text-units';

export interface ComparisonRequest { fromVersion: number; toVersion: number; options: CompareOptions; summary: boolean; language: string | null }
const LANGUAGE = /^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/;
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];
const whole = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 100000;

/** The body of a comparison: from_version and to_version (whole numbers of versions of the document), ignore_whitespace (default true) and ignore_case (default false). */
export function comparisonRequest(input: unknown): ComparisonRequest | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return bad('body', 'send an object with from_version and to_version');
  const o = input as Record<string, unknown>;
  const extra = Object.keys(o).find((k) => !['from_version', 'to_version', 'ignore_whitespace', 'ignore_case', 'summary', 'language'].includes(k));
  if (extra) return bad(extra, 'this field is not part of the contract');
  if (!whole(o.from_version)) return bad('from_version', 'give the number of a version of the document (a whole number from 1)');
  if (!whole(o.to_version)) return bad('to_version', 'give the number of a version of the document (a whole number from 1)');
  if (o.language !== undefined && (typeof o.language !== 'string' || !LANGUAGE.test(o.language))) return bad('language', 'give a language code such as en or hi');
  for (const k of ['ignore_whitespace', 'ignore_case', 'summary'] as const) if (o[k] !== undefined && typeof o[k] !== 'boolean') return bad(k, 'give true or false');
  return { fromVersion: o.from_version, toVersion: o.to_version, options: { ignoreWhitespace: o.ignore_whitespace !== false, ignoreCase: o.ignore_case === true }, summary: o.summary !== false, language: (o.language as string | undefined) ?? null };
}
