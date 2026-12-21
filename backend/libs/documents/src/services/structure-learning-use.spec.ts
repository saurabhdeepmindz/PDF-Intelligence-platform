/**
 * @file    structure-learning-use.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of using what was learned. In plain words: a later structure of a document of the same tenant follows the lessons and says which ones it used; when learning is off, or for another tenant, nothing is used.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-011
 * @ac       AC-STR-41, AC-STR-42, AC-STR-43, AC-STR-44
 * @contract none
 * @subtask  ST-STR01-011-BE-02
 */


import { StandInStructureModel } from '../structuring/hybrid-structure';
import { InMemoryStructureLessons } from '../testing/in-memory-structure-lessons';
import { TA, build } from '../testing/structure-fixture';
import { LargeDocumentService } from './large-document.service';
import { StructureLearningService } from './structure-learning.service';
import { StructuredOutputService } from './structured-output.service';

async function setup(learning = true) {
  const s = await build();
  const lessons = new InMemoryStructureLessons();
  const settings = { of: async () => ({ aiLimit: 20, chunks: { size: 50, overlap: 2, retries: 2 }, flagBelowPercent: 60, learning }) };
  const out = new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()), settings, undefined, null, lessons);
  const teach = new StructureLearningService(lessons, s.layout, { on: async () => true }, { statusOf: async () => 'active' }, { write: async () => undefined } as never);
  const l = await s.layout.getContentLayout(TA, { document_id: s.id }, {});
  const detail = l.pages.flatMap((p) => p.blocks).find((b) => b.text.includes('Detail'))?.id as string;
  return { s, out, teach, detail };
}
const titles = async (t: Awaited<ReturnType<typeof setup>>, caller = TA) => (await t.out.getContentStructure(caller, { document_id: t.s.id }, {})).document;

describe('Using what was learned (US-STR01-011)', () => {
  it('follows a lesson that a heading is only text, and says which lesson it used (AC-STR-41)', async () => {
    const t = await setup();
    expect((await titles(t)).sections.map((x) => x.title)).toEqual(['Introduction', 'Purpose', 'Results', 'Detail']);
    const lesson = await t.teach.learn(TA, t.s.id, { blockId: t.detail, heading: false });
    const d = await titles(t);
    expect(d.sections.map((x) => x.title)).toEqual(['Introduction', 'Purpose', 'Results']);
    expect(d.processing.learned).toEqual([{ lessonId: lesson.id, blockId: t.detail, verdict: 'content', level: 0 }]);
  });
  it('uses nothing when learning is off for the tenant, and says so with an empty list (AC-STR-43)', async () => {
    const t = await setup(false);
    await t.teach.learn(TA, t.s.id, { blockId: t.detail, heading: false });
    const d = await titles(t);
    expect(d.sections.map((x) => x.title)).toContain('Detail');
    expect(d.processing.learned).toEqual([]);
  });
  it('asks only for the lessons of the caller\'s own tenant (AC-STR-42)', async () => {
    const t = await setup();
    const asked: Array<[string, string | null]> = [];
    const spy = { forDocType: async (tenant: string, type: string | null) => { asked.push([tenant, type]); return []; } };
    const svc = new StructuredOutputService(t.s.layout, new LargeDocumentService(t.s.layout, new StandInStructureModel()), { of: async () => ({ aiLimit: 20, chunks: { size: 50, overlap: 2, retries: 2 }, flagBelowPercent: 60, learning: true }) }, undefined, null, spy);
    await svc.getContentStructure(TA, { document_id: t.s.id }, {});
    expect(asked).toEqual([[TA.tenantId, null]]);
  });
});
