/**
 * @file    document-summarisation.service.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The business rules of summarisation. In plain words: a summary of the whole document, some pages or one section, of the length and for the audience asked, each sentence pointing back to its page and section, and marked as written by AI with the model and the date.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/services/document-summarisation.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-002
 * @ac       AC-INS-05, AC-INS-06, AC-INS-07, AC-INS-08
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-002-BE-01
 */


import type { Caller } from '@pdf/tenancy';
import type { BoundingBox } from '../extraction/content-model';
import { NOT_TIED, locate, tally } from '../insights/grounding';
import type { Grounding } from '../insights/grounding';
import { LENGTHS } from '../insights/summary-model';
import type { Passage, SummariserPort } from '../insights/summary-model';
import type { SummaryOptions } from '../insights/summary-options';
import type { CanonicalDocument, CanonicalSection } from '../structuring/canonical-output';
import { pagesOfSection, parsePages } from '../structuring/regeneration';
import type { StructuredOutputService } from './structured-output.service';

const TEXT_BLOCKS = new Set(['paragraph', 'list']);
export interface SummarySentenceOut { text: string; page: number; blockId: string; sectionId: string | null; bbox: BoundingBox; start: number; end: number }
export interface Summary {
  scope: SummaryOptions['scope']; pages: [number, number] | null; sectionId: string | null; length: SummaryOptions['length']; audience: SummaryOptions['audience'];
  text: string; sentences: SummarySentenceOut[]; sections: string[]; confidence: number; needsReview: boolean; note: string | null;
  grounding: Grounding; generatedBy: 'ai'; model: string; generatedAt: Date;
}

const sectionsOf = (d: CanonicalDocument, id: string): CanonicalSection[] => {
  const root = d.sections.find((s) => s.sectionId === id);
  const out: CanonicalSection[] = [];
  const walk = (s: CanonicalSection): void => { out.push(s); s.children.forEach((c) => { const n = d.sections.find((x) => x.sectionId === c); if (n) walk(n); }); };
  if (root) walk(root);
  return out;
};

/**
 * DocumentSummarisationService
 * Holds the business rules of the story.
 * In plain words: summarises a document, some pages or a section through the model of the gateway, with the pointers back to the source.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-002; contracts API-CNT-09, API-CNT-10
 * @story    US-INS01-002
 * @contract API-CNT-09
 * @ac       AC-INS-05, AC-INS-06, AC-INS-07, AC-INS-08
 */
export class DocumentSummarisationService {
  constructor(private readonly model: SummariserPort, private readonly structure: Pick<StructuredOutputService, 'getContentStructure'>) {}

  /** @contract API-CNT-09 @ac AC-INS-05, AC-INS-06, AC-INS-07, AC-INS-08 */
  async summarise(caller: Caller, params: unknown, o: SummaryOptions): Promise<Summary> {
    const doc = (await this.structure.getContentStructure(caller, params, {})).document;
    const range = this.rangeOf(doc, o);
    const mine = o.scope === 'section' ? sectionsOf(doc, o.sectionId as string) : doc.sections;
    const passages: Passage[] = mine.flatMap((s) => s.blocks.filter((b) => TEXT_BLOCKS.has(b.type) && (!range || (b.page >= range[0] && b.page <= range[1]))).map((b) => ({ id: b.blockId, page: b.page, sectionId: s.sectionId, text: b.text })));
    const base = { scope: o.scope, pages: range, sectionId: o.sectionId, length: o.length, audience: o.audience, generatedBy: 'ai' as const, model: this.model.id, generatedAt: new Date() };
    const none = (note: string, review: boolean): Summary => ({ ...base, text: '', sentences: [], sections: [], confidence: 0, needsReview: review, note, grounding: { checked: 0, dropped: 0 } });
    if (passages.every((p) => !p.text.trim())) return none('there is no readable text to summarise in this scope', true);
    try {
      const r = await this.model.summarise({ passages, sentences: LENGTHS[o.length], audience: o.audience });
      const byId = new Map(mine.flatMap((s) => s.blocks.map((b) => [b.blockId, { b, section: s.sectionId }] as const)));
      const sentences = r.sentences.flatMap((x) => { const f = byId.get(x.passageId), at = f ? locate(f.b.text, x.text) : null; return f && at ? [{ text: x.text, page: f.b.page, blockId: f.b.blockId, sectionId: f.section, bbox: f.b.bbox, start: at[0], end: at[1] }] : []; });
      const grounding = tally(r.sentences.length, sentences.length);
      if (sentences.length === 0) return { ...none(r.sentences.length === 0 ? 'the model gave no summary' : NOT_TIED, true), grounding };
      return { ...base, text: sentences.map((s) => s.text).join(' '), sentences, sections: [...new Set(sentences.map((s) => s.sectionId).filter((x): x is string => !!x))], confidence: r.confidence, needsReview: r.confidence < 0.6, note: grounding.dropped > 0 ? NOT_TIED : null, grounding };
    } catch (e) {
      return none(`the model could not answer: ${(e as Error).message || 'it failed'}`, true);
    }
  }

  private rangeOf(d: CanonicalDocument, o: SummaryOptions): [number, number] | null {
    if (o.scope === 'document') return null;
    const bad = (field: string, problem: string): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem }] }); };
    if (o.scope === 'pages') { const r = parsePages(o.pages as string, d.document.pageCount); return typeof r === 'string' ? bad('pages', r) : [r[0], r[1]]; }
    const r = pagesOfSection(d, o.sectionId as string);
    if (!r) throw new Error('NOT_FOUND');
    return [r[0], r[1]];
  }
}
