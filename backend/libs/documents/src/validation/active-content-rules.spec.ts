/**
 * @file    active-content-rules.spec.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * Tests of the active content scan. In plain words: scripts, launch actions, embedded files and rich media are found, names that only look alike are not, and the reasons are plain sentences.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-VAL01-005
 * @ac       AC-VAL-18, AC-VAL-19, AC-VAL-20, AC-VAL-21, AC-VAL-22, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04
 * @contract none
 * @subtask  ST-VAL01-005-BE-01, ST-VAL01-005-BE-02
 */


import { quarantineReasons, scanActiveContent } from './active-content-rules';

const pdf = (extra: string): Buffer => Buffer.from(`%PDF-1.7\n1 0 obj\n<< /Type /Catalog ${extra} >>\nendobj\n%%EOF\n`);

describe('scanActiveContent', () => {
  it('finds a script, a launch action, an embedded file and rich media', () => {
    expect(scanActiveContent(pdf('/OpenAction << /S /JavaScript /JS (app.alert(1)) >>')).map((f) => f.kind)).toEqual(['javascript']);
    expect(scanActiveContent(pdf('/AA << /O << /S /Launch /F (cmd.exe) >> >>')).map((f) => f.kind)).toEqual(['launch']);
    expect(scanActiveContent(pdf('/Names << /EmbeddedFiles 5 0 R >>')).map((f) => f.kind)).toEqual(['embedded_file']);
    expect(scanActiveContent(pdf('/Subtype /RichMedia')).map((f) => f.kind)).toEqual(['rich_media']);
  });
  it('reports each kind once and all kinds together', () => {
    const kinds = scanActiveContent(pdf('/JS (a) /JavaScript /Launch /EmbeddedFile /RichMedia')).map((f) => f.kind);
    expect(kinds).toEqual(['javascript', 'launch', 'embedded_file', 'rich_media']);
  });
  it('does not take a longer name or ordinary text for active content', () => {
    expect(scanActiveContent(pdf('/JSON /Launcher /EmbeddedFileX /RichMediaX'))).toEqual([]);
    expect(scanActiveContent(pdf('/Title (about JavaScript and Launch plans)'))).toEqual([]);
    expect(scanActiveContent(Buffer.from('%PDF-1.7\n%%EOF'))).toEqual([]);
  });
});

describe('quarantineReasons', () => {
  it('writes one plain sentence for each finding and for the scanner verdict', () => {
    const reasons = quarantineReasons(scanActiveContent(pdf('/JS (a) /RichMedia')), 'Eicar-Test-Signature');
    expect(reasons).toEqual(['contains an embedded script (JavaScript)', 'contains rich media (Flash, video or 3D)', 'was reported by the scanner as Eicar-Test-Signature']);
    expect(quarantineReasons([])).toEqual([]);
  });
});
