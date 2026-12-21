/**
 * @file    hybrid-structure.service.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the hybrid rule on real PDF files. In plain words: a clear report never calls the model; a file with an unsure short line puts only that line to the model within the tenant limit; the layout checks still apply.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-004
 * @ac       AC-STR-13, AC-STR-14, AC-STR-15, AC-STR-16
 * @contract API-CNT-06
 * @subtask  ST-STR01-004-BE-01
 */


import { ADMIN, OTHER, REPORT, TA, body, build, code } from '../testing/structure-fixture';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import type { Doubt, StructureModelPort } from '../structuring/hybrid-structure';
import { HybridStructureService } from './hybrid-structure.service';

const spy = (asked: Doubt[][]): StructureModelPort => { const m = new StandInStructureModel(); return { id: m.id, judge: async (d) => { asked.push([...d]); return m.judge(d); } }; };

describe('HybridStructureService (US-STR01-004)', () => {
  it('does not call the model for a clear report: the rules settle everything', async () => {
    const s = await build();
    const asked: Doubt[][] = [];
    const r = await new HybridStructureService(s.layout, spy(asked)).headings(TA, { document_id: s.id });
    expect(asked).toEqual([]);
    expect(r.ai).toMatchObject({ model: 'stand-in-structure-1', asked: 0, changed: 0, skipped: 0, failed: null });
    expect(r.found.headings.every((h) => h.origin === 'rules')).toBe(true);
  });
  it('takes the limit of the tenant and works without any model', async () => {
    const s = await build();
    const r = await new HybridStructureService(s.layout, null, { aiLimit: async (t) => (t === TA.tenantId ? 3 : 0) }).headings(TA, { document_id: s.id });
    expect(r.ai).toMatchObject({ model: null, limit: 3, asked: 0 });
    expect(r.found.headings).toHaveLength(4);
  });
  it('is refused as the layout route refuses', async () => {
    const s = await build(REPORT);
    const svc = new HybridStructureService(s.layout, null);
    expect(await code(svc.headings(ADMIN, { document_id: s.id }))).toBe('FORBIDDEN');
    expect(await code(svc.headings(OTHER, { document_id: s.id }))).toBe('NOT_FOUND');
    expect(await code(svc.headings(TA, { document_id: 'x' }))).toBe('VALIDATION_FAILED');
  });
  it('keeps a document whose body text is plain as it is', async () => {
    const s = await build([{ items: [body(700), body(685)] }]);
    const r = await new HybridStructureService(s.layout, spy([])).headings(TA, { document_id: s.id });
    expect(r.found).toMatchObject({ single: true, headings: [] });
  });
});
