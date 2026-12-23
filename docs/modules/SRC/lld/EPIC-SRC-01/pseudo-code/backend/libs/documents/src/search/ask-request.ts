/**
 * @file    ask-request.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The request of a question across a collection. In plain words: reads the question, the collections, the earlier turns of the conversation and the language, and refuses what is outside the contract before any document is read.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/documents/src/search/ask-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-005
 * @ac       AC-SRC-20, AC-SRC-23, AC-SEC-SRC-02
 * @contract API-SRC-02
 * @subtask  ST-SRC01-005-BE-03
 */


import type { Problem } from '../insights/type-definitions';

export const MAX_QUESTION = 1000;
export const MAX_TURNS = 10;
export const MAX_ANSWER_TEXT = 4000;
export interface Turn { question: string; answer: string | null }
export interface AskRequest { question: string; collectionIds: string[]; history: Turn[]; language: string | null }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LANGUAGE = /^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/;
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];

/** The body of a question across collections: question (1 to 1000 characters), collection_ids (1 to 10), history (up to 10 earlier turns {question, answer}, so that a follow-up question is understood) and language. */
export function askRequest(input: unknown): AskRequest | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return bad('body', 'send an object with a question and collection_ids');
  const o = input as Record<string, unknown>;
  const extra = Object.keys(o).find((k) => !['question', 'collection_ids', 'history', 'language'].includes(k));
  if (extra) return bad(extra, 'this field is not part of the contract');
  if (typeof o.question !== 'string' || o.question.trim().length === 0 || o.question.length > MAX_QUESTION) return bad('question', `give a question of 1 to ${MAX_QUESTION} characters`);
  if (!(Array.isArray(o.collection_ids) && o.collection_ids.length >= 1 && o.collection_ids.length <= 10 && o.collection_ids.every((c) => typeof c === 'string' && UUID.test(c)))) return bad('collection_ids', 'give 1 to 10 identifiers of collections');
  if (o.language !== undefined && (typeof o.language !== 'string' || !LANGUAGE.test(o.language))) return bad('language', 'give a language code such as en or hi');
  const history: Turn[] = [];
  if (o.history !== undefined) {
    if (!Array.isArray(o.history) || o.history.length > MAX_TURNS) return bad('history', `give at most ${MAX_TURNS} earlier turns`);
    for (const [i, t] of o.history.entries()) {
      if (typeof t !== 'object' || t === null || Array.isArray(t)) return bad(`history[${i}]`, 'send an object with question and answer');
      const r = t as Record<string, unknown>;
      const more = Object.keys(r).find((k) => k !== 'question' && k !== 'answer');
      if (more) return bad(`history[${i}].${more}`, 'this field is not part of the contract');
      if (typeof r.question !== 'string' || r.question.trim().length === 0 || r.question.length > MAX_QUESTION) return bad(`history[${i}].question`, `give a question of 1 to ${MAX_QUESTION} characters`);
      if (r.answer !== undefined && r.answer !== null && (typeof r.answer !== 'string' || r.answer.length > MAX_ANSWER_TEXT)) return bad(`history[${i}].answer`, `give an answer of at most ${MAX_ANSWER_TEXT} characters or null`);
      history.push({ question: r.question.trim(), answer: (r.answer as string | null | undefined) ?? null });
    }
  }
  return { question: o.question.trim(), collectionIds: [...new Set((o.collection_ids as string[]).map((c) => c.toLowerCase()))], history, language: (o.language as string | undefined) ?? null };
}
