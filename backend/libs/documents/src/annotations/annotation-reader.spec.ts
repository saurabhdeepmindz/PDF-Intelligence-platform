/**
 * @file    annotation-reader.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the annotation reader. In plain words: notes, highlights, comments, replies, hidden items, dates, places, what is left out, and that the file is not changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-RCH01-007
 * @ac       AC-RCH-26, AC-RCH-27, AC-RCH-28, AC-RCH-29
 * @subtask  ST-RCH01-007-BE-05
 */


import { buildAnnotPdf } from '../testing/annotation-pdf-builder';
import { pdfDate, readAnnotations } from './annotation-reader';

describe('readAnnotations (US-RCH01-007)', () => {
  it('reads notes, highlights and comments with page, place, author and date (AC-RCH-26, AC-RCH-27)', () => {
    const pdf = buildAnnotPdf({ pages: [[{ x: 72, y: 700, text: 'one' }], [{ x: 72, y: 700, text: 'two' }]], annots: [
      { subtype: 'Text', contents: 'Check this clause', author: 'Asha Rao', date: "D:20261214103000+05'30'", rect: [300, 600, 320, 620] },
      { subtype: 'Highlight', page: 2, quad: [72, 698, 200, 712], contents: 'Important', author: 'Ravi' },
    ] });
    const { annotations: a, truncated } = readAnnotations(pdf);
    expect(truncated).toBe(false);
    expect(a.map((x) => [x.id, x.subtype, x.category, x.page, x.contents, x.author, x.source])).toEqual([['a1', 'Text', 'comment', 1, 'Check this clause', 'Asha Rao', 'file'], ['a2', 'Highlight', 'markup', 2, 'Important', 'Ravi', 'file']]);
    expect(a[0]).toMatchObject({ modified: '2026-12-14T10:30:00+05:30', bbox: { x: 300, y: 172, width: 20, height: 20 }, hidden: false, inReplyTo: null });
    expect(a[1].quads).toEqual([{ x: 72, y: 80, width: 128, height: 14 }]);
  });
  it('links the replies to the note they answer and reads text written in UTF-16 (AC-RCH-27)', () => {
    const { annotations: a } = readAnnotations(buildAnnotPdf({ annots: [{ subtype: 'Text', contents: 'Why?', author: 'A' }, { subtype: 'Text', contents: 'दर: ₹90', hex: true, author: 'B', replyTo: 1 }] }));
    expect(a[1]).toMatchObject({ inReplyTo: 'a1', contents: 'दर: ₹90' });
  });
  it('marks a hidden item, and leaves out links, form widgets and pop-up windows (AC-RCH-26)', () => {
    const { annotations: a } = readAnnotations(buildAnnotPdf({ annots: [{ subtype: 'Link' }, { subtype: 'Widget' }, { subtype: 'Popup' }, { subtype: 'FreeText', contents: 'Hidden', flags: 2 }, { subtype: 'Stamp' }, { subtype: 'Ink' }] }));
    expect(a.map((x) => [x.subtype, x.category, x.hidden])).toEqual([['FreeText', 'comment', true], ['Stamp', 'stamp', false], ['Ink', 'drawing', false]]);
  });
  it('never reads the file attached to an annotation, only says there is one', () => {
    const { annotations: a } = readAnnotations(buildAnnotPdf({ annots: [{ subtype: 'FileAttachment', contents: 'Attached sheet', extra: '/FS << /Type /Filespec /F (secret.xlsx) /EF << /F 9 0 R >> >>' }] }));
    expect(a[0]).toMatchObject({ category: 'attachment', contents: 'Attached sheet' });
    expect(JSON.stringify(a)).not.toContain('secret.xlsx');
  });
  it('gives nothing for a file with no annotations, does not change the bytes it reads, and stops at the limit', () => {
    const pdf = buildAnnotPdf({ noAnnots: true });
    const copy = Buffer.from(pdf);
    expect(readAnnotations(pdf)).toEqual({ annotations: [], truncated: false });
    expect(pdf.equals(copy)).toBe(true);
    const many = readAnnotations(buildAnnotPdf({ annots: Array.from({ length: 1005 }, () => ({ subtype: 'Text', contents: 'x' })) }));
    expect(many.annotations).toHaveLength(1000);
    expect(many.truncated).toBe(true);
  });
  it('reads a PDF date with the parts it has and nothing it has not', () => {
    expect(pdfDate('D:20261214')).toBe('2026-12-14');
    expect(pdfDate('D:202612141030Z')).toBe('2026-12-14T10:30:00Z');
    expect(pdfDate("D:20261214103045-05'00'")).toBe('2026-12-14T10:30:45-05:00');
    expect(pdfDate('yesterday')).toBeNull();
    expect(pdfDate(null)).toBeNull();
  });
});
