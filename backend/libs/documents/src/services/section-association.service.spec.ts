/**
 * @file    section-association.service.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the association rule on real PDF files. In plain words: a report gives its sections with their content in order, a preface goes to an opening section, and the layout checks refuse other tenants and roles.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-002
 * @ac       AC-STR-05, AC-STR-06, AC-STR-07, AC-STR-08
 * @contract API-CNT-06
 * @subtask  ST-STR01-002-BE-01
 */


import { build, code, ADMIN, OTHER, TA, body, REPORT } from '../testing/structure-fixture';
import { SectionAssociationService } from './section-association.service';

describe('SectionAssociationService (US-STR01-002)', () => {
  it('gives the sections of a report with their content in order, page by page', async () => {
    const s = await build();
    const r = await new SectionAssociationService(s.layout).associate(TA, { document_id: s.id });
    expect(r).toMatchObject({ documentId: s.id, version: 1, title: { text: 'Annual Report' }, note: null });
    expect(r.sections.map((x) => [x.heading?.text, x.level, x.parentId, x.items.length, x.items.map((i) => i.page)])).toEqual([
      ['1 Introduction', 1, null, 2, [1, 1]], ['1.1 Purpose', 2, 's0', 2, [1, 1]], ['2 Results', 1, null, 2, [2, 2]], ['2.1 Detail', 2, 's2', 2, [2, 2]]]);
    expect(r.itemCount).toBe(8);
    expect(r.sections.flatMap((x) => x.items).map((i) => i.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
  it('puts a preface before the first heading in an opening section', async () => {
    const s = await build([{ items: [body(720), body(705), { x: 72, y: 660, text: '1 Start', size: 16, font: 'F2' }, body(630), body(615)] }]);
    const r = await new SectionAssociationService(s.layout).associate(TA, { document_id: s.id });
    expect(r.sections.map((x) => [x.heading?.text ?? null, x.level, x.items.length])).toEqual([[null, 0, 2], ['1 Start', 1, 2]]);
  });
  it('is refused as the layout route refuses', async () => {
    const s = await build(REPORT);
    const svc = new SectionAssociationService(s.layout);
    expect(await code(svc.associate(ADMIN, { document_id: s.id }))).toBe('FORBIDDEN');
    expect(await code(svc.associate(OTHER, { document_id: s.id }))).toBe('NOT_FOUND');
    expect(await code(svc.associate(TA, { document_id: 'x' }))).toBe('VALIDATION_FAILED');
  });
});
