/**
 * @file    rewrite.service.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The plain-language rewrite. In plain words: writes a simpler version of a section, some pages or the document at the reading level asked for; the result is labelled as a rewrite and linked to the original, and the original is never changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/services/rewrite.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-008
 * @ac       AC-INS-32, AC-INS-33, AC-INS-34, AC-INS-35, AC-SEC-INS-04
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-008-BE-01
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { BoundingBox } from '../extraction/content-model';
import type { RewriteModelPort, RewriteUnit } from '../insights/rewrite-model';
import type { Level, RewriteOptions } from '../insights/rewrite-options';
import { keepNumbering, scopedSections } from '../insights/text-scope';
import type { StructuredOutputService } from './structured-output.service';

const TEXT_BLOCKS = new Set(['paragraph', 'list', 'caption', 'footnote', 'title']);
export const MAX_UNITS = 500, MAX_CHARS = 60_000, REVIEW_BELOW = 0.6;
export interface RewrittenBlock { blockId: string; type: string; order: number; page: number; bbox: BoundingBox; sourceText: string; text: string }
export interface RewrittenSection { sectionId: string; parentId: string | null; level: number; number: string | null; sourceTitle: string | null; title: string | null; blocks: RewrittenBlock[] }
export interface Rewrite {
  scope: string; pages: string | null; sectionId: string | null; level: Level; rewrite: true; originalUnchanged: true;
  original: { documentId: string; version: number; sectionIds: string[] }; sections: RewrittenSection[]; units: number; truncated: boolean;
  readability: { before: number; after: number } | null; confidence: number; needsReview: boolean; note: string | null; generatedBy: 'ai'; model: string; generatedAt: Date;
}
/** Words in an average sentence of the texts: the lower, the easier to read. */
const wordsPerSentence = (texts: string[]): number => {
  const sentences = texts.flatMap((t) => t.split(/(?<=[.!?])\s+/).filter((s) => s.trim()));
  const words = sentences.reduce((n, s) => n + (s.match(/\p{L}+/gu)?.length ?? 0), 0);
  return sentences.length === 0 ? 0 : Math.round((words / sentences.length) * 10) / 10;
};

/**
 * RewriteService
 * Holds the business rules of the story.
 * In plain words: rewrites the text at a reading level and never touches the original.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-008; contracts API-CNT-09, API-CNT-10
 * @story    US-INS01-008
 * @contract API-CNT-09
 * @ac       AC-INS-32, AC-INS-33, AC-INS-34, AC-INS-35
 * @owasp   A09 AC-SEC-INS-04
 */
export class RewriteService {
  constructor(private readonly model: RewriteModelPort, private readonly structure: Pick<StructuredOutputService, 'getContentStructure'>, private readonly audit: Pick<AuditPort, 'write'>) {}

  /** @contract API-CNT-09 @ac AC-INS-32, AC-INS-33, AC-INS-34, AC-INS-35 */
  async rewrite(caller: Caller, params: unknown, o: RewriteOptions): Promise<Rewrite> {
    const d = (await this.structure.getContentStructure(caller, params, {})).document;   // read only: nothing of the document is written by this task
    const { sections: scoped } = scopedSections(d, o, TEXT_BLOCKS);
    const base = { scope: o.scope, pages: o.pages, sectionId: o.sectionId, level: o.level, rewrite: true as const, originalUnchanged: true as const, original: { documentId: d.document.id, version: d.document.version, sectionIds: scoped.map((s) => s.sectionId) }, generatedBy: 'ai' as const, model: this.model.id, generatedAt: new Date() };
    const none = (note: string): Rewrite => ({ ...base, sections: [], units: 0, truncated: false, readability: null, confidence: 0, needsReview: true, note });
    if (!this.model.levels.includes(o.level)) return none(`the model does not write at the level ${o.level}; it offers: ${this.model.levels.join(', ')}`);
    const units: RewriteUnit[] = [];
    let chars = 0, truncated = false;
    for (const s of scoped) for (const u of [...(s.title ? [{ id: `t:${s.sectionId}`, text: s.title }] : []), ...s.blocks.map((b) => ({ id: b.blockId, text: b.text }))]) {
      if (units.length >= MAX_UNITS || chars + u.text.length > MAX_CHARS) { truncated = true; continue; }
      units.push(u); chars += u.text.length;
    }
    if (units.length === 0) return none('there is no readable text to rewrite in this scope');
    let reading;
    try { reading = await this.model.rewrite({ level: o.level, units }); } catch (e) { return none(`the model could not answer: ${(e as Error).message || 'it failed'}`); }
    const done = new Map(reading.units.map((u) => [u.id, u.text] as const));
    const given = new Set(units.map((u) => u.id));
    const sections = scoped.map((s): RewrittenSection => ({
      sectionId: s.sectionId, parentId: s.parentId, level: s.level, number: s.number, sourceTitle: s.title,
      title: s.title && given.has(`t:${s.sectionId}`) ? keepNumbering(s.title, done.get(`t:${s.sectionId}`) ?? '') : null,
      blocks: s.blocks.filter((b) => given.has(b.blockId)).map((b) => ({ blockId: b.blockId, type: b.type, order: b.order, page: b.page, bbox: b.bbox, sourceText: b.text, text: keepNumbering(b.text, done.get(b.blockId) ?? '') })),
    }));
    const blocks = sections.flatMap((s) => s.blocks), missing = units.filter((u) => !(done.get(u.id) ?? '').trim()).length;
    const confidence = Math.max(0, Math.min(1, Math.round(reading.confidence * 100) / 100));
    const same = blocks.length > 0 && blocks.every((b) => b.text === b.sourceText);
    const note = missing > 0 ? `the model gave no text for ${missing} piece(s)` : same ? 'the text is already plain; nothing needed changing' : truncated ? `only the first ${units.length} pieces were rewritten; ask for fewer pages or a section` : null;
    await this.audit.write({ actorId: caller.userId, action: 'document.rewritten', tenantId: caller.tenantId, result: 'success', targetId: d.document.id, detail: { operation: 'insights', model: this.model.id, level: o.level, units: units.length, scope: o.scope } });
    return { ...base, sections, units: units.length, truncated, readability: { before: wordsPerSentence(blocks.map((b) => b.sourceText)), after: wordsPerSentence(blocks.map((b) => b.text)) }, confidence, needsReview: confidence < REVIEW_BELOW || missing > 0, note };
  }
}
