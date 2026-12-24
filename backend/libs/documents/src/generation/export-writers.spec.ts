/**
 * @file    export-writers.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the export writers. In plain words: these tests prove that every format keeps the document number, the version and the page of each section, that hostile text is escaped for its format, and that the DOCX file is a well formed container.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/export-writers.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-05
 */


import type { ExportContent } from './export-model';
import { writeExport } from './export-writers';
import { crc32 } from './zip-store';

const AT = new Date('2026-12-24T10:00:00Z');
const C: ExportContent = {
  documentId: '11111111-1111-4111-8111-111111111111', title: 'Bye-laws & <rules>', version: 3, revision: 7, source: 'review', approved: true,
  nodes: [
    { id: 'n1', parentId: null, level: 1, order: 1, number: '1.', title: 'Scope', text: 'All members.\nSecond line.', page: 2 },
    { id: 'n2', parentId: 'n1', level: 2, order: 2, number: null, title: '<script>alert("x")</script>', text: 'a & b < c "q" \'s\'', page: null },
  ],
};
const text = (f: Parameters<typeof writeExport>[0]): string => writeExport(f, C, AT).bytes.toString('utf8');

describe('writeExport (US-GEN01-001)', () => {
  it('JSON keeps the document number, the versions, the order and the page (AC-GEN-03, AC-GEN-04)', () => {
    const j = JSON.parse(text('json'));
    expect(j.document).toMatchObject({ id: C.documentId, version: 3, review_revision: 7, content_source: 'review', exported_at: AT.toISOString() });
    expect(j.sections.map((s: { id: string }) => s.id)).toEqual(['n1', 'n2']);
    expect(j.sections[0]).toMatchObject({ number: '1.', title: 'Scope', source: { page: 2 } });
    expect(j.sections[1].source).toBeNull();
  });
  it('Markdown has the title, the number and version, headings by level and the page', () => {
    const m = text('markdown');
    expect(m).toContain(`Document ${C.documentId}, version 3, review revision 7`);
    expect(m).toContain('## 1. Scope');
    expect(m).toContain('### <script>alert("x")</script>');
    expect(m).toContain('*Page 2*');
  });
  it('HTML escapes every piece of text and keeps the page and the node as data (AC-SEC-GEN-02)', () => {
    const h = text('html');
    expect(h).not.toContain('<script>');
    expect(h).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    expect(h).toContain('a &amp; b &lt; c &quot;q&quot; &#39;s&#39;');
    expect(h).toContain('<title>Bye-laws &amp; &lt;rules&gt;</title>');
    expect(h).toContain('data-node-id="n1" data-page="2"');
    expect(h).toContain('<meta name="document-version" content="3">');
  });
  it('plain text carries the number, the version, the sections and the page', () => {
    const t = text('text');
    expect(t.split('\n').slice(0, 2)).toEqual(['Bye-laws & <rules>', `Document ${C.documentId}, version 3, review revision 7`]);
    expect(t).toContain('1. Scope\nAll members.\nSecond line.\n[page 2]');
  });
  it('says nothing about a review revision when the content has none', () => {
    const f = writeExport('text', { ...C, revision: null, source: 'structure' }, AT).bytes.toString('utf8');
    expect(f).toContain('version 3\n');
    expect(f).not.toContain('revision');
  });
  it('gives each format its own type and extension', () => {
    expect(['json', 'markdown', 'html', 'text', 'docx', 'pdf'].map((f) => writeExport(f as 'json', C, AT).extension)).toEqual(['json', 'md', 'html', 'txt', 'docx', 'pdf']);
    expect(writeExport('pdf', C, AT).contentType).toBe('application/pdf');
    expect(writeExport('docx', C, AT).contentType).toBe('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  });
  it('PDF is a clean file with the title, the version, the sections in order and no page marks (US-GEN01-005, AC-GEN-19)', () => {
    const t = writeExport('pdf', C, AT).bytes.toString('latin1');
    expect(t.startsWith('%PDF-')).toBe(true);
    for (const part of ['Bye-laws & <rules>', 'version 3, review revision 7', '1. Scope', 'All members.', 'Second line.']) expect(t).toContain(part);
    expect(t.indexOf('1. Scope')).toBeLessThan(t.indexOf('Second line.'));
    expect(t).not.toContain('[page');
  });
  it('DOCX is a container with its parts, valid check numbers, escaped text and headings by level', () => {
    const z = writeExport('docx', C, AT).bytes;
    expect(z.readUInt32LE(0)).toBe(0x04034b50);
    const parts: Record<string, string> = {};
    let p = z.readUInt32LE(z.length - 22 + 16);
    for (let i = 0; i < z.readUInt16LE(z.length - 22 + 10); i += 1) {
      const crc = z.readUInt32LE(p + 16); const size = z.readUInt32LE(p + 24); const nl = z.readUInt16LE(p + 28); const off = z.readUInt32LE(p + 42);
      const data = z.subarray(off + 30 + nl, off + 30 + nl + size);
      expect(crc32(data)).toBe(crc);
      parts[z.subarray(p + 46, p + 46 + nl).toString('utf8')] = data.toString('utf8'); p += 46 + nl;
    }
    expect(Object.keys(parts)).toEqual(['[Content_Types].xml', '_rels/.rels', 'word/_rels/document.xml.rels', 'word/styles.xml', 'word/document.xml']);
    const d = parts['word/document.xml'];
    expect(d).toContain('Bye-laws &amp; &lt;rules&gt;');
    expect(d).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    expect(d).not.toContain('<script>');
    expect(d).toContain('<w:pStyle w:val="Heading1"/>');
    expect(d).toContain('<w:pStyle w:val="Heading2"/>');
    expect(d).toContain('Page 2');
    expect(d).toContain(`Document ${C.documentId}, version 3, review revision 7`);
  });
  it('DOCX drops characters XML cannot hold', () => {
    const z = writeExport('docx', { ...C, nodes: [{ ...C.nodes[0], text: 'a\u0000b\u0008c\ud800d' }] }, AT).bytes.toString('latin1');
    expect(z).not.toContain('\u0000b');
    expect(z).toContain('abcd');
  });
});
