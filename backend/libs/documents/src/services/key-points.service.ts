/**
 * @file    key-points.service.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The key points, obligations, deadlines, risks and action items of a document. In plain words: reads them through the model of the gateway, each with its page and clause; a deadline comes as a date other systems can use with the text it was read from; the answer says it is a reading of the text and not legal advice.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/services/key-points.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-007
 * @ac       AC-INS-28, AC-INS-29, AC-INS-30, AC-INS-31, AC-SEC-INS-04
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-007-BE-01
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { BoundingBox } from '../extraction/content-model';
import { NOT_TIED, tally, tied } from '../insights/grounding';
import type { Grounding } from '../insights/grounding';
import type { KeyPassage, KeyPointsModelPort } from '../insights/key-points-model';
import type { ItemKind, KeyPointOptions } from '../insights/key-points-options';
import { NUMBERING, scopedSections } from '../insights/text-scope';
import type { StructuredOutputService } from './structured-output.service';

const TEXT_BLOCKS = new Set(['paragraph', 'list', 'caption', 'footnote', 'title']);
export const MAX_ITEMS = 200;
export const DISCLAIMER = 'this is a reading of the text of the document and is not legal advice';
export interface KeyItem { id: string; kind: ItemKind; text: string; page: number; sectionId: string | null; clause: string | null; blockId: string; bbox: BoundingBox; start: number; end: number; confidence: number; needsReview: boolean; date: string | null; dateText: string | null; periodDays: number | null }
export interface KeyPoints { items: KeyItem[]; kinds: ItemKind[]; counts: Record<string, number>; flagBelow: number; flagged: number; truncated: boolean; note: string | null; grounding: Grounding; disclaimer: string; generatedBy: 'ai'; model: string; generatedAt: Date }

/**
 * KeyPointsService
 * Holds the business rules of the story.
 * In plain words: finds obligations, deadlines, risks, action items and key points with the page and clause of each.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-007; contracts API-CNT-09, API-CNT-10
 * @story    US-INS01-007
 * @contract API-CNT-09
 * @ac       AC-INS-28, AC-INS-29, AC-INS-30, AC-INS-31
 * @owasp   A09 AC-SEC-INS-04
 */
export class KeyPointsService {
  constructor(private readonly model: KeyPointsModelPort, private readonly structure: Pick<StructuredOutputService, 'getContentStructure'>, private readonly audit: Pick<AuditPort, 'write'>) {}

  /** @contract API-CNT-09 @ac AC-INS-28, AC-INS-29, AC-INS-30, AC-INS-31 */
  async read(caller: Caller, params: unknown, o: KeyPointOptions): Promise<KeyPoints> {
    const d = (await this.structure.getContentStructure(caller, params, {})).document;
    const { sections } = scopedSections(d, o, TEXT_BLOCKS);
    const where = new Map(sections.flatMap((s) => s.blocks.map((b) => [b.blockId, { b, s }] as const)));
    const passages: KeyPassage[] = sections.flatMap((s) => s.blocks.map((b, i) => ({ id: b.blockId, page: b.page, text: b.text, first: i === 0 })));
    const base = { kinds: o.items, flagBelow: o.flagBelow, disclaimer: DISCLAIMER, generatedBy: 'ai' as const, model: this.model.id, generatedAt: new Date() };
    const none = (note: string): KeyPoints => ({ ...base, items: [], counts: {}, flagged: 0, truncated: false, note, grounding: { checked: 0, dropped: 0 } });
    if (passages.length === 0) return none('there is no readable text to read in this scope');
    let out: KeyPoints;
    try {
      const r = await this.model.read({ passages, items: o.items });
      const asked = r.items.filter((x) => o.items.includes(x.kind) && where.has(x.passageId));
      const found = asked.filter((x) => tied(where.get(x.passageId)!.b.text, x.start, x.end, x.text));
      const grounding = tally(asked.length, found.length);
      const items = found.slice(0, MAX_ITEMS).map((x, i): KeyItem => {
        const w = where.get(x.passageId)!, confidence = Math.max(0, Math.min(1, Math.round(x.confidence * 100) / 100));
        const own = NUMBERING.exec(w.b.text)?.[0].trim();
        const clause = own ?? (w.s.number || w.s.title ? [w.s.number, w.s.title].filter(Boolean).join(' ') : null);
        return { id: `k${i + 1}`, kind: x.kind, text: x.text, page: w.b.page, sectionId: w.s.sectionId, clause, blockId: w.b.blockId, bbox: w.b.bbox, start: x.start, end: x.end, confidence, needsReview: confidence < o.flagBelow, date: x.date, dateText: x.dateText, periodDays: x.periodDays };
      });
      const counts: Record<string, number> = {};
      for (const i of items) counts[i.kind] = (counts[i.kind] ?? 0) + 1;
      out = { ...base, items, counts, flagged: items.filter((i) => i.needsReview).length, truncated: found.length > MAX_ITEMS, note: grounding.dropped > 0 ? NOT_TIED : items.length === 0 ? 'no item of these kinds was found in the text' : null, grounding };
    } catch (e) {
      out = none(`the model could not answer: ${(e as Error).message || 'it failed'}`);
    }
    await this.audit.write({ actorId: caller.userId, action: 'document.key_points_read', tenantId: caller.tenantId, result: 'success', targetId: d.document.id, detail: { operation: 'insights', model: this.model.id, items: out.items.length, scope: o.scope } });
    return out;
  }
}
