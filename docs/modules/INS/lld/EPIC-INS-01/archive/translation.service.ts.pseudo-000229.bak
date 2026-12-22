/**
 * @file    translation.service.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The translation of a document or a section. In plain words: translates the text into the language asked for, keeping the structure, the numbering and the order of the original; the result is marked as machine-produced and linked to the original it was made from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/services/translation.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-006
 * @ac       AC-INS-24, AC-INS-25, AC-INS-26, AC-INS-27, AC-SEC-INS-04
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-006-BE-01
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { BoundingBox } from '../extraction/content-model';
import type { TranslationModelPort, TranslationUnit } from '../insights/translation-model';
import type { TranslationOptions } from '../insights/translation-options';
import { scopedSections } from '../insights/text-scope';
import type { StructuredOutputService } from './structured-output.service';

const TEXT_BLOCKS = new Set(['paragraph', 'list', 'caption', 'footnote', 'title']);
export const MAX_UNITS = 500, MAX_CHARS = 60_000, REVIEW_BELOW = 0.6;
const NUMBERING = /^\s*(?:\(?\d+(?:\.\d+)*[.)]?|\(?[a-zA-Z][.)]|\(?[ivxlcdm]{1,6}[.)])(?=\s)/i;
export interface TranslatedBlock { blockId: string; type: string; order: number; page: number; bbox: BoundingBox; sourceText: string; text: string }
export interface TranslatedSection { sectionId: string; parentId: string | null; level: number; number: string | null; sourceTitle: string | null; title: string | null; blocks: TranslatedBlock[] }
export interface Translation {
  scope: string; pages: string | null; sectionId: string | null; targetLanguage: string; machineProduced: true; status: 'machine_draft';
  original: { documentId: string; version: number; sectionIds: string[] }; sections: TranslatedSection[]; units: number; structurePreserved: boolean; truncated: boolean;
  confidence: number; needsReview: boolean; forReview: boolean; note: string | null; generatedBy: 'ai'; model: string; generatedAt: Date;
}

/** The numbering in front of a text is the original's: a model that changes it, drops it or adds one is corrected. */
const keepNumbering = (source: string, translated: string): string => {
  const own = NUMBERING.exec(source)?.[0].trim(), got = NUMBERING.exec(translated)?.[0];
  if (own === got?.trim()) return translated;
  const rest = (got ? translated.slice(got.length) : translated).trimStart();
  return own ? `${own} ${rest}` : rest;
};

/**
 * TranslationService
 * Holds the business rules of the story.
 * In plain words: translates the text of a document, keeping its structure, and says that it is a machine draft.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-006; contracts API-CNT-09, API-CNT-10
 * @story    US-INS01-006
 * @contract API-CNT-09
 * @ac       AC-INS-24, AC-INS-25, AC-INS-26, AC-INS-27
 * @owasp   A09 AC-SEC-INS-04
 */
export class TranslationService {
  constructor(private readonly model: TranslationModelPort, private readonly structure: Pick<StructuredOutputService, 'getContentStructure'>, private readonly audit: Pick<AuditPort, 'write'>) {}

  /** @contract API-CNT-09 @ac AC-INS-24, AC-INS-25, AC-INS-26 */
  async translate(caller: Caller, params: unknown, o: TranslationOptions): Promise<Translation> {
    const d = (await this.structure.getContentStructure(caller, params, {})).document;
    const { sections: scoped } = scopedSections(d, o, TEXT_BLOCKS);
    const base = { scope: o.scope, pages: o.pages, sectionId: o.sectionId, targetLanguage: o.targetLanguage, machineProduced: true as const, status: 'machine_draft' as const, original: { documentId: d.document.id, version: d.document.version, sectionIds: scoped.map((s) => s.sectionId) }, forReview: o.forReview, generatedBy: 'ai' as const, model: this.model.id, generatedAt: new Date() };
    const none = (note: string): Translation => ({ ...base, sections: [], units: 0, structurePreserved: true, truncated: false, confidence: 0, needsReview: true, note });
    if (!this.model.languages.includes(o.targetLanguage.split('-')[0])) return none(`the model does not translate into ${o.targetLanguage}; it offers: ${this.model.languages.join(', ')}`);
    const units: TranslationUnit[] = [];
    let chars = 0, truncated = false;
    for (const s of scoped) for (const u of [...(s.title ? [{ id: `t:${s.sectionId}`, text: s.title }] : []), ...s.blocks.map((b) => ({ id: b.blockId, text: b.text }))]) {
      if (units.length >= MAX_UNITS || chars + u.text.length > MAX_CHARS) { truncated = true; continue; }
      units.push(u); chars += u.text.length;
    }
    if (units.length === 0) return none('there is no readable text to translate in this scope');
    let reading;
    try { reading = await this.model.translate({ target: o.targetLanguage, units }); } catch (e) { return none(`the model could not answer: ${(e as Error).message || 'it failed'}`); }
    const done = new Map(reading.units.map((u) => [u.id, u.text] as const));
    const given = new Set(units.map((u) => u.id));
    const sections = scoped.map((s): TranslatedSection => ({
      sectionId: s.sectionId, parentId: s.parentId, level: s.level, number: s.number, sourceTitle: s.title,
      title: s.title && given.has(`t:${s.sectionId}`) ? keepNumbering(s.title, done.get(`t:${s.sectionId}`) ?? '') : null,
      blocks: s.blocks.filter((b) => given.has(b.blockId)).map((b) => ({ blockId: b.blockId, type: b.type, order: b.order, page: b.page, bbox: b.bbox, sourceText: b.text, text: keepNumbering(b.text, done.get(b.blockId) ?? '') })),
    }));
    const missing = units.filter((u) => !(done.get(u.id) ?? '').trim()).length;
    const confidence = Math.max(0, Math.min(1, Math.round(reading.confidence * 100) / 100));
    const note = missing > 0 ? `the model gave no text for ${missing} piece(s)` : truncated ? `only the first ${units.length} pieces were translated; ask for fewer pages or a section` : null;
    await this.audit.write({ actorId: caller.userId, action: 'document.translated', tenantId: caller.tenantId, result: 'success', targetId: d.document.id, detail: { operation: 'insights', model: this.model.id, target: o.targetLanguage, units: units.length, scope: o.scope } });
    return { ...base, sections, units: units.length, structurePreserved: missing === 0, truncated, confidence, needsReview: confidence < REVIEW_BELOW || missing > 0, note };
  }
}
