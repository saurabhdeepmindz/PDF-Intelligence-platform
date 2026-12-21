/**
 * @file    heading-hierarchy.service.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the heading rule on real PDF files. In plain words: a report with numbered headings, bookmarks and body text gives its title and headings with levels, pages and places; a file of plain paragraphs is one section; other tenants and other roles are refused by the layout checks.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-001
 * @ac       AC-STR-01, AC-STR-02, AC-STR-03, AC-STR-04
 * @contract API-CNT-06
 * @subtask  ST-STR01-001-BE-01
 */


import { ADMIN, OTHER, REPORT, TA, body, build as upload, code } from '../testing/structure-fixture';
import type { BuildOptions, PageSpec } from '../testing/pdf-builder';
import { HeadingHierarchyService } from './heading-hierarchy.service';

async function build(pages: PageSpec[] = REPORT, options: BuildOptions = {}) {
  const u = await upload(pages, options);
  return { service: new HeadingHierarchyService(u.layout), id: u.id };
}

describe('HeadingHierarchyService (US-STR01-001)', () => {
  it('gives the title and the headings of a report with level, page and place', async () => {
    const s = await build();
    const r = await s.service.detect(TA, { document_id: s.id });
    expect(r).toMatchObject({ documentId: s.id, version: 1, single: false, note: null, title: { text: 'Annual Report', page: 1 } });
    expect(r.headings.map((h) => [h.text, h.level, h.page, h.source])).toEqual([['1 Introduction', 1, 1, 'numbering'], ['1.1 Purpose', 2, 1, 'numbering'], ['2 Results', 1, 2, 'numbering'], ['2.1 Detail', 2, 2, 'numbering']]);
    expect(r.headings.every((h) => h.id.startsWith('p') && h.bbox.width > 0)).toBe(true);
  });
  it('uses the bookmarks of the file for the levels when they name the headings', async () => {
    const s = await build(REPORT, { outline: [{ title: '1 Introduction', level: 1, page: 1 }, { title: '1.1 Purpose', level: 2, page: 1 }, { title: '2 Results', level: 1, page: 2 }, { title: '2.1 Detail', level: 2, page: 2 }] });
    const r = await s.service.detect(TA, { document_id: s.id });
    expect(r.headings.map((h) => [h.level, h.source])).toEqual([[1, 'bookmark'], [2, 'bookmark'], [1, 'bookmark'], [2, 'bookmark']]);
  });
  it('returns a file of plain paragraphs as one section with a note', async () => {
    const s = await build([{ items: [body(700), body(685), body(670)] }]);
    expect(await s.service.detect(TA, { document_id: s.id })).toMatchObject({ single: true, headings: [], note: expect.stringMatching(/one section/) });
  });
  it('is refused for another role, another tenant and an unknown document, as the layout route is', async () => {
    const s = await build();
    expect(await code(s.service.detect(ADMIN, { document_id: s.id }))).toBe('FORBIDDEN');
    expect(await code(s.service.detect(OTHER, { document_id: s.id }))).toBe('NOT_FOUND');
    expect(await code(s.service.detect(TA, { document_id: '00000000-0000-4000-8000-0000000000ff' }))).toBe('NOT_FOUND');
    expect(await code(s.service.detect(TA, { document_id: 'x' }))).toBe('VALIDATION_FAILED');
  });
});
