/**
 * @file    question-request.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The request of a question. In plain words: reads the question and the language asked for, and refuses what is outside the contract before any model is called.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/question-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-005
 * @ac       AC-INS-19, AC-INS-22, AC-SEC-INS-02
 * @contract API-CNT-12
 * @subtask  ST-INS01-005-BE-03
 */


import type { Problem } from './type-definitions';

export const MAX_QUESTION = 1000;
export interface QuestionRequest { question: string; language: string | null }
const LANGUAGE = /^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/;
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];

/** The body of a question: the question (1 to 1000 characters) and the language the answer is wanted in (a code such as en or hi). */
export function questionRequest(input: unknown): QuestionRequest | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return bad('body', 'send an object with a question');
  const o = input as Record<string, unknown>;
  const extra = Object.keys(o).find((k) => k !== 'question' && k !== 'language');
  if (extra) return bad(extra, 'this field is not part of the contract');
  if (typeof o.question !== 'string' || o.question.trim().length === 0 || o.question.length > MAX_QUESTION) return bad('question', `give a question of 1 to ${MAX_QUESTION} characters`);
  if (o.language !== undefined && (typeof o.language !== 'string' || !LANGUAGE.test(o.language))) return bad('language', 'give a language code such as en or hi');
  return { question: o.question.trim(), language: (o.language as string | undefined) ?? null };
}
