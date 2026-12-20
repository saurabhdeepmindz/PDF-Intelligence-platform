/**
 * @file    properties-reader.spec.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Tests of the properties reading. In plain words: author, dates, producer, language, version and page size are read from the file; what the file does not carry stays empty; dates become ISO text.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-EXT01-007
 * @ac       AC-EXT-26, AC-EXT-27, AC-EXT-28
 * @contract API-CNT-02
 * @subtask  ST-EXT01-007-BE-01
 */

import { buildPdf } from '../testing/pdf-builder';
import { NativePdfReader } from './native-pdf-reader';
import { isoDate } from './properties-reader';

const pages = [{ items: [{ x: 72, y: 700, text: 'Hello' }] }];
const props = async (o: Parameters<typeof buildPdf>[1]) => (await new NativePdfReader().extract(buildPdf(pages, o))).extras?.properties;

describe('readProperties (AC-EXT-26, AC-EXT-27)', () => {
  it('reads the author, title, dates, producer, language, version and page size the file carries', async () => {
    const p = await props({ lang: 'en-IN', info: { Title: 'Annual report', Author: 'A. Writer', Producer: 'Maker 1.0', Creator: 'Word', Subject: 'Money', Keywords: 'a, b', CreationDate: "D:20261201093000+05'30'", ModDate: 'D:20261202' } });
    expect(p).toEqual({ title: 'Annual report', author: 'A. Writer', subject: 'Money', keywords: 'a, b', creator: 'Word', producer: 'Maker 1.0', created: '2026-12-01T09:30:00+05:30', modified: '2026-12-02T00:00:00Z',
      language: 'en-IN', pdfVersion: '1.7', pageSize: { width: 612, height: 792, unit: 'pt' } });
  });
  it('leaves what the file does not carry empty and never guesses it (AC-EXT-26)', async () => {
    const p = await props({ info: { Author: 'Only author' } });
    expect(p).toMatchObject({ author: 'Only author', title: null, producer: null, created: null, language: null });
  });
  it('gives no property but the version and size for a file with no information', async () => {
    expect(await props({})).toMatchObject({ author: null, created: null, modified: null, pdfVersion: '1.7', pageSize: { width: 612, height: 792 } });
  });
});

describe('isoDate', () => {
  it('turns PDF dates into ISO text and refuses what is not a date', () => {
    expect(isoDate('D:20261231235959Z')).toBe('2026-12-31T23:59:59Z');
    expect(isoDate("D:20261231235959-04'00'")).toBe('2026-12-31T23:59:59-04:00');
    expect(isoDate('D:2026')).toBe('2026-01-01T00:00:00Z');
    expect(isoDate('D:20261301')).toBeNull();
    expect(isoDate('yesterday')).toBeNull();
    expect(isoDate(undefined)).toBeNull();
  });
});
