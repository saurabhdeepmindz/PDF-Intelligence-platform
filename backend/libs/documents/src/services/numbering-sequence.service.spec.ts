/**
 * @file    numbering-sequence.service.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the numbering rule on real PDF files. In plain words: a report keeps its printed numbers beside the internal section ids; a file with a gap, a repeat and an Annexure keeps them as found with observations; the layout checks refuse other tenants and roles.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-003
 * @ac       AC-STR-09, AC-STR-10, AC-STR-11, AC-STR-12
 * @contract API-CNT-06
 * @subtask  ST-STR01-003-BE-01
 */


import { ADMIN, OTHER, REPORT, TA, body, build, code } from '../testing/structure-fixture';
import { NumberingSequenceService } from './numbering-sequence.service';

const head = (y: number, text: string) => ({ x: 72, y, text, size: 16, font: 'F2' as const });

describe('NumberingSequenceService (US-STR01-003)', () => {
  it('keeps the printed numbers apart from the internal section ids, in the original order', async () => {
    const s = await build();
    const r = await new NumberingSequenceService(s.layout).read(TA, { document_id: s.id });
    expect(r.sections.map((x) => [x.printed, x.title, x.sectionId, x.order, x.level, x.page])).toEqual([['1', 'Introduction', 's0', 0, 1, 1], ['1.1', 'Purpose', 's1', 1, 2, 1], ['2', 'Results', 's2', 2, 1, 2], ['2.1', 'Detail', 's3', 3, 2, 2]]);
    expect(r.observations).toEqual([]);
  });
  it('keeps gaps, repeats and an Annexure as found and lists them', async () => {
    const s = await build([{ items: [head(700, '1 First'), body(670), head(630, '3 Third'), body(600), head(560, '3 Third again'), body(530), head(490, 'Annexure A Fees'), body(460)] }]);
    const r = await new NumberingSequenceService(s.layout).read(TA, { document_id: s.id });
    expect(r.sections.map((x) => x.printed)).toEqual(['1', '3', '3', 'Annexure A']);
    expect(r.observations.map((o) => [o.kind, o.printed])).toEqual([['gap', '3'], ['repeat', '3']]);
  });
  it('is refused as the layout route refuses', async () => {
    const s = await build(REPORT);
    const svc = new NumberingSequenceService(s.layout);
    expect(await code(svc.read(ADMIN, { document_id: s.id }))).toBe('FORBIDDEN');
    expect(await code(svc.read(OTHER, { document_id: s.id }))).toBe('NOT_FOUND');
    expect(await code(svc.read(TA, { document_id: 'x' }))).toBe('VALIDATION_FAILED');
  });
});
