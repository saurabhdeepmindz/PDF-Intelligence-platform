/**
 * @file    structure-learning.service.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of learning from corrections. In plain words: a correction teaches the shape of a text; it is kept per tenant, never read from the caller, can be switched off and removed, wrong input is refused naming the field, and the audit trail holds no words.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-011
 * @ac       AC-STR-41, AC-STR-42, AC-STR-43, AC-STR-44
 * @contract none
 * @subtask  ST-STR01-011-BE-01
 */


import { InMemoryStructureLessons } from '../testing/in-memory-structure-lessons';
import { ADMIN, OTHER, TA, build, code } from '../testing/structure-fixture';
import { StructureLearningService } from './structure-learning.service';

async function setup(on = true, status = 'active') {
  const s = await build();
  const repo = new InMemoryStructureLessons();
  const entries: Array<Record<string, unknown>> = [];
  const svc = new StructureLearningService(repo, s.layout, { on: async () => on }, { statusOf: async () => status }, { write: async (e: Record<string, unknown>) => { entries.push(e); } } as never);
  const l = await s.layout.getContentLayout(TA, { document_id: s.id }, {});
  const block = (text: string) => l.pages.flatMap((p) => p.blocks).find((b) => b.text.includes(text))?.id as string;
  return { s, repo, entries, svc, block };
}

describe('StructureLearningService (US-STR01-011)', () => {
  it('keeps the shape of the corrected text, read from the document, and counts a repeat (AC-STR-41)', async () => {
    const t = await setup();
    const a = await t.svc.learn(TA, t.s.id, { blockId: t.block('Ordinary body'), heading: true, level: 2 });
    expect(a).toMatchObject({ tenantId: TA.tenantId, key: 'ordinary body words of the text that go on for a while', verdict: 'heading', level: 2, times: 1 });
    const b = await t.svc.learn(TA, t.s.id, { blockId: t.block('Ordinary body'), heading: false });
    expect(b).toMatchObject({ id: a.id, verdict: 'content', level: 0, times: 2 });
  });
  it('keeps lessons with their tenant and lists and removes only the tenant\'s own (AC-STR-42, AC-STR-43)', async () => {
    const t = await setup();
    const a = await t.svc.learn(TA, t.s.id, { blockId: t.block('Purpose'), heading: true, level: 2, docType: 'report' });
    expect(await t.svc.list(OTHER)).toEqual([]);
    expect(await code(t.svc.forget(OTHER, a.id))).toBe('NOT_FOUND');
    expect((await t.svc.list(TA)).map((r) => r.id)).toEqual([a.id]);
    await t.svc.forget(TA, a.id);
    expect(await code(t.svc.forget(TA, a.id))).toBe('NOT_FOUND');
    await t.svc.learn(TA, t.s.id, { blockId: t.block('Detail'), heading: true });
    expect(await t.svc.forgetAll(TA)).toBe(1);
    expect(await t.svc.list(TA)).toEqual([]);
  });
  it('learns nothing when the tenant has switched learning off (AC-STR-43)', async () => {
    const t = await setup(false);
    const e = await t.svc.learn(TA, t.s.id, { blockId: t.block('Purpose'), heading: true }).catch((x: Error & { fields?: Array<{ field: string }> }) => x) as Error & { fields: Array<{ field: string }> };
    expect(e.message).toBe('VALIDATION_FAILED');
    expect(e.fields.map((f) => f.field)).toEqual(['learning']);
    expect(t.repo.rows).toEqual([]);
  });
  it('refuses wrong input naming the fields, and a block the document does not have', async () => {
    const t = await setup();
    const e = await t.svc.learn(TA, t.s.id, { blockId: 'x', heading: true, level: 9, docType: 'novel' }).catch((x) => x) as Error & { fields: Array<{ field: string }> };
    expect(e.fields.map((f) => f.field)).toEqual(['block_id', 'level', 'doc_type']);
    const g = await t.svc.learn(TA, t.s.id, { blockId: 'p9-b9', heading: true }).catch((x) => x) as Error & { fields: Array<{ field: string }> };
    expect(g.fields.map((f) => f.field)).toEqual(['block_id']);
    expect(t.repo.rows).toEqual([]);
  });
  it('is refused for another role, another tenant\'s document and a closed tenant', async () => {
    const t = await setup();
    expect(await code(t.svc.learn(ADMIN, t.s.id, { blockId: t.block('Purpose'), heading: true }))).toBe('FORBIDDEN');
    expect(await code(t.svc.learn(OTHER, t.s.id, { blockId: t.block('Purpose'), heading: true }))).not.toBe('OK');
    expect(await code((await setup(true, 'removed')).svc.list(TA))).toBe('TRANSITION_REFUSED');
  });
  it('writes who taught what kind of lesson in the audit trail, never the words (AC-STR-44)', async () => {
    const t = await setup();
    await t.svc.learn(TA, t.s.id, { blockId: t.block('Purpose'), heading: true, level: 2 });
    await t.svc.forgetAll(TA);
    const done = t.entries.filter((e) => e.result === 'success');
    expect(done.map((e) => e.action)).toEqual(['structure.lesson_learned', 'structure.lessons_removed']);
    expect(JSON.stringify(t.entries)).not.toMatch(/purpose/i);
  });
});
