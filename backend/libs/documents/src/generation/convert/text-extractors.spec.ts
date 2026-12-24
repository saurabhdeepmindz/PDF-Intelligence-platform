/**
 * @file    text-extractors.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the text extractors. In plain words: HTML drops scripts and tags and keeps escaped text; DOCX, XLSX and PPTX give their paragraphs, rows (empty cells kept) and slides.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/convert/text-extractors.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-003
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-27
 * @subtask  ST-GEN01-003-BE-05
 */


import { docx, pptx, xlsx } from '../../testing/office-fixtures';
import { htmlText } from './html-text';
import { docxText, pptxText, xlsxText } from './office-text';
import { readParts, zipEntries } from './office-zip';
import { ConvertProblem, decodeEntities } from './text-model';

describe('htmlText', () => {
  it('drops scripts, styles, comments and tags and keeps the text in lines', () => {
    const [lines] = htmlText('<html><head><title>T</title><style>p{}</style></head><body><!-- c --><h1>Title</h1><p>One &amp; two</p><script>alert(1)</script><ul><li>a</li><li>b</li></ul></body></html>');
    expect(lines.filter(Boolean)).toEqual(['Title', 'One & two', '- a', '- b']);
  });
  it('keeps escaped tags as text and does not decode twice', () => {
    expect(htmlText('<p>&lt;b&gt; and &amp;lt;</p>')[0].filter(Boolean)).toEqual(['<b> and &lt;']);
    expect(decodeEntities('&#65;&#x42;&#0;&#xD800;&unknown;')).toBe('AB&#0;&#xD800;&unknown;');
  });
  it('puts table cells on one line', () => { expect(htmlText('<table><tr><td>a</td><td>b</td></tr></table>')[0].filter(Boolean)).toEqual(['a\tb']); });
});

describe('office text', () => {
  it('reads the paragraphs of a Word file, with entities', () => { expect(docxText(docx(['Hello', 'A & B', ''])) ).toEqual([['Hello', 'A & B', '']]); });
  it('refuses a Word file without its document part', () => { expect(() => docxText(xlsx({ A: [['x']] }))).toThrow(ConvertProblem); });
  it('reads every sheet with its name, keeping empty cells in place', () => {
    const s = xlsxText(xlsx({ First: [['a', null, 'c'], [1, 2.5, true]], Second: [['z']] }));
    expect(s).toEqual([['First', '', 'a\t\tc', '1\t2.5\tTRUE'], ['Second', '', 'z']]);
  });
  it('reads the slides in order', () => {
    const slides = Array.from({ length: 11 }, (_, i) => [`Title ${i + 1}`, 'body']);
    const s = pptxText(pptx(slides));
    expect(s).toHaveLength(11);
    expect(s[0]).toEqual(['Slide 1', '', 'Title 1', 'body']);
    expect(s[10][2]).toBe('Title 11');
  });
  it('refuses a presentation without slides', () => { expect(() => pptxText(docx(['x']))).toThrow('no slides'); });
});

describe('office zip', () => {
  it('reads only the parts asked for and refuses a bad file', () => {
    const z = docx(['x']);
    expect(Array.from(readParts(z, (n) => n === 'word/document.xml').keys())).toEqual(['word/document.xml']);
    expect(() => zipEntries(Buffer.from('not a zip at all, but long enough to look at'))).toThrow('ZIP_INVALID');
  });
  it('stops at the size limit', () => { expect(() => readParts(docx(['x'.repeat(100)]), () => true, { maxEntries: 10, maxBytes: 50 })).toThrow('ZIP_TOO_LARGE'); });
  it('stops at the entry limit', () => { expect(() => zipEntries(docx(['x']), { maxEntries: 1, maxBytes: 50 })).toThrow('ZIP_TOO_MANY'); });
  it('reports a damaged part as damaged', () => {
    const z = Buffer.from(docx(['hello world']));
    const i = z.indexOf('hello world');
    z.write('HELLO WORLD', i, 'latin1');
    expect(() => docxText(z)).not.toThrow(); // stored parts are not checksummed; only the sizes are
    const cut = z.subarray(0, z.length - 30);
    expect(() => docxText(cut)).toThrow('damaged');
  });
});
