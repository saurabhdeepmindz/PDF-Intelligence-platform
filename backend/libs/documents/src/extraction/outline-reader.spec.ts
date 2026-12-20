/**
 * @file    outline-reader.spec.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Tests of the bookmark and tag reading. In plain words: bookmarks come with their title, level and page, nested bookmarks have their levels, named targets and unusual titles are read, the tagged headings are used when there are no bookmarks, and a file with neither says so.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-EXT01-005
 * @ac       AC-EXT-18, AC-EXT-19, AC-EXT-20, AC-EXT-21
 * @contract API-CNT-02
 * @subtask  ST-EXT01-005-BE-02
 */


import { buildPdf } from '../testing/pdf-builder';
import type { BuildOptions } from '../testing/pdf-builder';
import { NativePdfReader } from './native-pdf-reader';

const three = (o: BuildOptions) => buildPdf([{ items: [{ x: 72, y: 700, text: 'One' }] }, { items: [{ x: 72, y: 700, text: 'Two' }] }, { items: [{ x: 72, y: 700, text: 'Three' }] }], o);
const outline = async (o: BuildOptions) => (await new NativePdfReader().extract(three(o))).extras?.outline;

describe('readOutline', () => {
  it('reads each bookmark with its title, its level and the page it leads to (AC-EXT-18, AC-EXT-21)', async () => {
    const r = await outline({ outline: [{ title: 'Chapter 1', level: 1, page: 1 }, { title: 'Section 1.1', level: 2, page: 2 }, { title: 'Section 1.2', level: 2, page: 3 }, { title: 'Chapter 2', level: 1, page: 3 }] });
    expect(r).toMatchObject({ source: 'bookmarks', tagged: false });
    expect(r?.items).toEqual([{ title: 'Chapter 1', level: 1, page: 1 }, { title: 'Section 1.1', level: 2, page: 2 }, { title: 'Section 1.2', level: 2, page: 3 }, { title: 'Chapter 2', level: 1, page: 3 }]);
  });
  it('reads bookmarks that lead to a named target and titles with brackets', async () => {
    const r = await outline({ named: true, outline: [{ title: 'Part (one)', level: 1, page: 2 }] });
    expect(r?.items).toEqual([{ title: 'Part (one)', level: 1, page: 2 }]);
  });
  it('uses the headings of the tagged structure when there are no bookmarks (AC-EXT-19)', async () => {
    const r = await outline({ tags: [{ role: 'H2', page: 2, title: 'A sub heading' }, { role: 'H1', page: 1, title: 'A heading' }, { role: 'P', page: 1 }] });
    expect(r).toMatchObject({ source: 'tags', tagged: true, items: [] });
    expect(r?.tagHeadings).toEqual([{ role: 'H1', level: 1, page: 1, title: 'A heading' }, { role: 'H2', level: 2, page: 2, title: 'A sub heading' }]);
  });
  it('prefers the bookmarks and still reports that the file is tagged', async () => {
    const r = await outline({ outline: [{ title: 'Only', level: 1, page: 1 }], tags: [{ role: 'H1', page: 1 }] });
    expect(r).toMatchObject({ source: 'bookmarks', tagged: true });
  });
  it('says plainly that a file has neither bookmarks nor tags (AC-EXT-20)', async () => {
    expect(await outline({})).toEqual({ source: 'none', items: [], tagged: false, tagHeadings: [] });
  });
  it('does not loop on bookmarks that point to each other', async () => {
    const odd = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R /Outlines 5 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R >>\nendobj\n5 0 obj\n<< /Type /Outlines /First 6 0 R >>\nendobj\n6 0 obj\n<< /Title (A) /Next 7 0 R /Dest [3 0 R /Fit] >>\nendobj\n7 0 obj\n<< /Title (B) /Next 6 0 R /First 6 0 R >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF');
    const r = (await new NativePdfReader().extract(odd)).extras?.outline;
    expect(r?.items.map((i) => i.title)).toEqual(['A', 'B']);
  });
});
