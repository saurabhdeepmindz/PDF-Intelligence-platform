/**
 * @file    collection-chat.service.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The questions across collections. In plain words: finds the passages of the documents of the collections that bear on the question, has them read by the model and answers only from them, each answer citing the document, page and section; when the documents do not hold the answer it says so.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/documents/src/services/collection-chat.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-005
 * @ac       AC-SRC-20, AC-SRC-21, AC-SRC-22, AC-SRC-23, AC-SRC-24, AC-SEC-SRC-01, AC-SEC-SRC-02, AC-SEC-SRC-04
 * @contract API-SRC-02
 * @subtask  ST-SRC01-005-BE-02
 */


import { createHash } from 'node:crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { BoundingBox } from '../extraction/content-model';
import { askRequest } from '../search/ask-request';
import type { Turn } from '../search/ask-request';
import { queryTerms } from '../search/fulltext';
import { NOT_TIED, tally, tied } from '../insights/grounding';
import type { Grounding } from '../insights/grounding';
import type { QuestionModelPort } from '../insights/question-model';
import type { AiMaskingService } from './ai-masking.service';
import { refusing } from './content-refusal';
import type { FullTextSearchService, Indexed } from './full-text-search.service';

export const PASSAGES = 8;
export const REVIEW_BELOW = 0.6;
export const NOT_THERE = 'the documents of the collections do not contain the answer to this question';
export interface CitedSource { documentId: string; title: string; page: number; sectionId: string | null; sectionNumber: string | null; sectionTitle: string | null; blockId: string; bbox: BoundingBox | null; start: number; end: number; text: string }
export interface CollectionAnswer { question: string; searchedAs: string; followUp: boolean; collectionIds: string[]; answered: boolean; answer: string | null; reason: string | null; language: string | null; confidence: number; needsReview: boolean; sources: CitedSource[]; passagesRead: number; documentsSearched: number; note: string | null; grounding: Grounding; generatedBy: 'ai'; model: string; generatedAt: Date }
const digest = (t: string): string => createHash('sha256').update(t).digest('hex').slice(0, 16);
const FOLLOW = /^(and|but|also|then|what about|how about|why|so)\b|\b(it|its|they|them|their|this|that|these|those|he|she|there)\b/i;

/** A short question that leans on the one before ("and the fee?", "what about it?") is searched together with the last earlier question. */
function searchedAs(question: string, history: readonly Turn[]): { text: string; followUp: boolean } {
  const last = history.at(-1);
  if (!last) return { text: question, followUp: false };
  const own = queryTerms(question).length;
  return own < 3 || FOLLOW.test(question.trim()) ? { text: `${last.question} ${question}`.slice(0, 1000), followUp: true } : { text: question, followUp: false };
}

/**
 * CollectionChatService
 * Holds the business rules of the story.
 * In plain words: answers a question in plain language only from the documents of the chosen collections of the caller's own tenant, with citations, and never invents an answer.
 *
 * @rtm      epic EPIC-SRC-01; stories US-SRC01-005; contract API-SRC-02
 * @story    US-SRC01-005
 * @contract API-SRC-02
 * @ac       AC-SRC-20, AC-SRC-21, AC-SRC-22, AC-SRC-23, AC-SRC-24
 * @owasp   A01 AC-SEC-SRC-01
 * @owasp   A03 AC-SEC-SRC-02
 * @owasp   A09 AC-SEC-SRC-04
 */
export class CollectionChatService {
  constructor(private readonly search: Pick<FullTextSearchService, 'retrieve'>, private readonly model: QuestionModelPort, private readonly audit: AuditPort, private readonly masking?: Pick<AiMaskingService, 'guard'>) {}

  /** @contract API-SRC-02 @ac AC-SRC-20, AC-SRC-21, AC-SRC-22, AC-SRC-23, AC-SRC-24 */
  async askCollection(caller: Caller, input: unknown): Promise<CollectionAnswer> {
    return refusing(this.audit, caller, async () => {
      const q = askRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      const as = searchedAs(q.question, q.history);
      if (queryTerms(as.text).length === 0) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'question', problem: 'give at least one word of two or more letters that is not a very common word' }] });
      const found = await this.search.retrieve(caller, { query: as.text, mode: 'both', limit: PASSAGES, documentId: null, collectionIds: q.collectionIds, filters: { tags: [], status: null, documentType: null, createdFrom: null, createdTo: null }, weights: null });
      const top = found.hits.slice(0, PASSAGES).map((h) => ({ hit: h, p: h.passage as Indexed }));
      const where = new Map<string, Indexed>(top.map(({ p }) => [`${p.documentId}|${p.blockId}`, p]));
      const base = { question: q.question, searchedAs: as.text, followUp: as.followUp, collectionIds: q.collectionIds, language: q.language, passagesRead: top.length, documentsSearched: found.documentsSearched, generatedBy: 'ai' as const, model: this.model.id, generatedAt: new Date() };
      const none = (note: string | null, grounding: Grounding = { checked: 0, dropped: 0 }): CollectionAnswer => ({ ...base, answered: false, answer: null, reason: NOT_THERE, confidence: 0, needsReview: true, sources: [], note, grounding });
      let result: CollectionAnswer;
      if (top.length === 0) result = none(null);
      else {
        try {
          const r = await (this.masking ? this.masking.guard(this.model, caller, 'ask_collection') : this.model).answer({ question: as.text, language: q.language, passages: top.map(({ p }) => ({ id: `${p.documentId}|${p.blockId}`, page: p.page, text: p.text })) });
          const sources = r.evidence.flatMap((e): CitedSource[] => {
            const p = where.get(e.passageId);
            const d = p ? found.meta.get(p.documentId) : undefined;
            return p && d && tied(p.text, e.start, e.end, e.text) ? [{ documentId: d.id, title: d.title, page: p.page, sectionId: p.sectionId, sectionNumber: p.sectionNumber, sectionTitle: p.sectionTitle, blockId: p.blockId, bbox: p.bbox, start: e.start, end: e.end, text: e.text }] : [];
          });
          const confidence = Math.max(0, Math.min(1, Math.round(r.confidence * 100) / 100));
          result = r.answered && r.answer.trim() && sources.length > 0   // only from the documents: an answer with no source is not an answer
            ? { ...base, answered: true, answer: r.answer.trim(), reason: null, confidence, needsReview: confidence < REVIEW_BELOW, sources, note: sources.length < r.evidence.length ? NOT_TIED : null, grounding: tally(r.evidence.length, sources.length) }
            : none(r.answered && r.evidence.length > 0 && sources.length === 0 ? NOT_TIED : null, tally(r.evidence.length, sources.length));
        } catch (e) {
          result = none(`the model could not answer: ${(e as Error).message || 'it failed'}`);
        }
      }
      await this.audit.write({ actorId: caller.userId, action: 'search.asked', tenantId: caller.tenantId, result: 'success', detail: { operation: 'ask', model: this.model.id, collections: q.collectionIds.length, turns: q.history.length, follow_up: as.followUp, passages: top.length, answered: result.answered, sources: result.sources.length, question_length: q.question.length, question_digest: digest(q.question), answer_digest: result.answer ? digest(result.answer) : null } });
      return result;
    });
  }
}
