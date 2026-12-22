/**
 * @file    entity-extraction.service.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The business rules of entity extraction. In plain words: finds people, organisations, dates, amounts, addresses, identifiers and clauses, each with its kind, text, page, place and confidence, groups the ones that are certainly the same, and flags the doubtful.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/services/entity-extraction.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-003
 * @ac       
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-003-BE-01
 */


import type { Caller } from '@pdf/tenancy';
import type { BoundingBox } from '../extraction/content-model';
import { groupEntities } from '../insights/entity-grouping';
import { NOT_TIED, tally, tied } from '../insights/grounding';
import type { Grounding } from '../insights/grounding';
import type { EntityGroup } from '../insights/entity-grouping';
import type { EntityModelPort, EntityKind, EntityPassage } from '../insights/entity-model';
import type { EntityOptions } from '../insights/entity-options';
import type { StructuredOutputService } from './structured-output.service';

export const MAX_ENTITIES = 500;
const TEXT_BLOCKS = new Set(['paragraph', 'list', 'caption', 'footnote', 'title']);
export interface EntityOut { id: string; kind: EntityKind; text: string; normalized: string; page: number; blockId: string; sectionId: string | null; bbox: BoundingBox; start: number; end: number; confidence: number; needsReview: boolean; groupId: string }
export interface EntityResult { kinds: EntityKind[]; entities: EntityOut[]; groups: EntityGroup[]; flagged: number; flagBelow: number; truncated: boolean; note: string | null; grounding: Grounding; generatedBy: 'ai'; model: string; generatedAt: Date }

/**
 * EntityExtractionService
 * Holds the business rules of the story.
 * In plain words: finds the entities of a document through the model of the gateway, with the pointers back to the source.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-003; contracts API-CNT-09, API-CNT-10
 * @story    US-INS01-003
 * @contract API-CNT-09
 * @ac       AC-INS-10, AC-INS-11, AC-INS-12, AC-INS-13
 */
export class EntityExtractionService {
  constructor(private readonly model: EntityModelPort, private readonly structure: Pick<StructuredOutputService, 'getContentStructure'>) {}

  /** @contract API-CNT-09 @ac AC-INS-10, AC-INS-11, AC-INS-12, AC-INS-13 */
  async extract(caller: Caller, params: unknown, o: EntityOptions): Promise<EntityResult> {
    const doc = (await this.structure.getContentStructure(caller, params, {})).document;
    const where = new Map(doc.sections.flatMap((s) => s.blocks.map((b) => [b.blockId, { b, section: s.sectionId }] as const)));
    const passages: EntityPassage[] = [...where.values()].filter(({ b }) => TEXT_BLOCKS.has(b.type) && b.text.trim()).map(({ b }) => ({ id: b.blockId, page: b.page, text: b.text }));
    const base = { kinds: o.kinds, flagBelow: o.flagBelow, generatedBy: 'ai' as const, model: this.model.id, generatedAt: new Date() };
    const none = (note: string): EntityResult => ({ ...base, entities: [], groups: [], flagged: 0, truncated: false, note, grounding: { checked: 0, dropped: 0 } });
    if (passages.length === 0) return none('there is no readable text to read entities from');
    try {
      const r = await this.model.extract({ passages, kinds: o.kinds });
      const found = r.entities.filter((e) => o.kinds.includes(e.kind) && where.has(e.passageId) && tied(where.get(e.passageId)!.b.text, e.start, e.end, e.text));
      const grounding = tally(r.entities.filter((e) => o.kinds.includes(e.kind) && where.has(e.passageId)).length, found.length);
      const all = found.slice(0, MAX_ENTITIES).map((e, i): EntityOut => {
        const w = where.get(e.passageId)!;
        const confidence = Math.max(0, Math.min(1, Math.round(e.confidence * 100) / 100));
        return { id: `e${i + 1}`, kind: e.kind, text: e.text, normalized: e.normalized, page: w.b.page, blockId: w.b.blockId, sectionId: w.section, bbox: w.b.bbox, start: e.start, end: e.end, confidence, needsReview: confidence < o.flagBelow, groupId: '' };
      });
      const groups = groupEntities(all);
      for (const g of groups) for (const id of g.entityIds) all.find((x) => x.id === id)!.groupId = g.id;
      return { ...base, entities: all, groups, flagged: all.filter((e) => e.needsReview).length, truncated: found.length > MAX_ENTITIES, note: grounding.dropped > 0 ? NOT_TIED : all.length === 0 ? 'no entity of these kinds was found in the document' : null, grounding };
    } catch (e) {
      return none(`the model could not answer: ${(e as Error).message || 'it failed'}`);
    }
  }
}
