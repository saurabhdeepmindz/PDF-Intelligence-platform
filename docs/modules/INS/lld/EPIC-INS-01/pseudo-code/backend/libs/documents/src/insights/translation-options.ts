/**
 * @file    translation-options.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The options of a translation. In plain words: reads the language asked for, the part of the document and whether the translation is to be sent for human review, before any model is called.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/translation-options.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-006
 * @ac       AC-INS-24, AC-INS-27, AC-SEC-INS-02
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-006-BE-02
 */


import { scopeOptions } from './text-scope';
import type { ScopeOptions } from './text-scope';
import type { Problem } from './type-definitions';

export interface TranslationOptions extends ScopeOptions { targetLanguage: string; forReview: boolean }
const LANGUAGE = /^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/;

/** Reads the options (the same names in a query and in a body, but for_review only in a body). */
export function translationOptions(o: Record<string, unknown>, fieldOf: (n: string) => string = (n) => n): TranslationOptions | Problem[] {
  const scope = scopeOptions(o, 'translate', fieldOf);
  const out: Problem[] = Array.isArray(scope) ? [...scope] : [];
  const t = o.target_language;
  if (typeof t !== 'string' || !LANGUAGE.test(t)) out.push({ field: fieldOf('target_language'), problem: 'give the language to translate into, as a code such as hi or es' });
  const review = o.for_review === undefined ? false : o.for_review;
  if (typeof review !== 'boolean') out.push({ field: fieldOf('for_review'), problem: 'give true or false' });
  if (out.length) return out;
  return { ...(scope as ScopeOptions), targetLanguage: (t as string).toLowerCase(), forReview: review as boolean };
}
