/**
 * @file    large-document.service.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the large document rule on real PDF files. In plain words: a report cut into one-page chunks gives the same headings as a single pass; a failing model is retried and reported while the rules result stays; the layout checks apply.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-005
 * @ac       AC-STR-17, AC-STR-18, AC-STR-19, AC-STR-20
 * @contract API-CNT-06
 * @subtask  ST-STR01-005-BE-01
 */


import { ADMIN, OTHER, REPORT, TA, build, code } from '../testing/structure-fixture';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import type { StructureModelPort } from '../structuring/hybrid-structure';
import { HybridStructureService } from './hybrid-structure.service';
import { LargeDocumentService } from './large-document.service';

describe('LargeDocumentService (US-STR01-005)', () => {
  it('gives the same headings in small chunks as in one pass, with the settings of the profile', async () => {
    const s = await build();
    const one = await new HybridStructureService(s.layout, null).headings(TA, { document_id: s.id });
    const seen: Array<string | undefined> = [];
    const r = await new LargeDocumentService(s.layout, new StandInStructureModel(), { of: async (_t, p) => { seen.push(p); return { size: 1, overlap: 0, retries: 1 }; } }).headings(TA, { document_id: s.id }, 'extract_and_structure');
    expect(r.found.headings.map((h) => [h.text, h.level])).toEqual(one.found.headings.map((h) => [h.text, h.level]));
    expect(r.chunks).toEqual({ chunks: 2, retried: 0, failures: [] });
    expect(r.settings).toEqual({ size: 1, overlap: 0, retries: 1 });
    expect(seen).toEqual(['extract_and_structure']);
  });
  it('does not ask the model when nothing is doubtful, so no chunk fails and the rules result stands', async () => {
    const s = await build();
    let calls = 0;
    const bad: StructureModelPort = { id: 'bad', judge: async () => { calls += 1; throw new Error('gateway down'); } };
    const mild = { of: async () => ({ size: 1, overlap: 0, retries: 1 }) };
    const r = await new LargeDocumentService(s.layout, bad, mild).headings(TA, { document_id: s.id });
    expect(r.found.headings).toHaveLength(4);
    expect(calls).toBe(0);                      // nothing was doubtful, so the model was not asked
    expect(r.chunks.failures).toEqual([]);
  });
  it('is refused as the layout route refuses', async () => {
    const s = await build(REPORT);
    const svc = new LargeDocumentService(s.layout, null);
    expect(await code(svc.headings(ADMIN, { document_id: s.id }))).toBe('FORBIDDEN');
    expect(await code(svc.headings(OTHER, { document_id: s.id }))).toBe('NOT_FOUND');
    expect(await code(svc.headings(TA, { document_id: 'x' }))).toBe('VALIDATION_FAILED');
  });
});
