/**
 * @file    profiling-rules.spec.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * Tests of document profiling. In plain words: native, scanned, image-only, mixed and form-based files are told apart, page by page, and each class names its extraction path.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-VAL01-006
 * @ac       AC-VAL-23, AC-VAL-24, AC-VAL-25, AC-VAL-26, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04
 * @contract none
 * @subtask  ST-VAL01-006-BE-01, ST-VAL01-006-BE-02
 */


import { deflateSync } from 'node:zlib';
import { extractionPathFor, profilePdf } from './profiling-rules';

type Kind = 'text' | 'hidden-text' | 'scan' | 'small-image' | 'blank';

/** Builds a small PDF with one page for each kind; text is stored deflated, as most generators do. */
function build(kinds: Kind[], extra = ''): Buffer {
  const objs: string[] = [];
  const kids: number[] = [];
  let n = 10;
  for (const k of kinds) {
    const page = n++;
    const stream = n++;
    const image = n++;
    kids.push(page);
    const data = k === 'text' ? 'BT /F1 12 Tf (Hello world) Tj ET' : k === 'hidden-text' ? 'BT 3 Tr /F1 12 Tf (Hello world) Tj ET' : '';
    const z = deflateSync(Buffer.from(data)).toString('latin1');
    const side = k === 'scan' ? 1700 : 40;
    const hasImage = k === 'scan' || k === 'hidden-text' || k === 'small-image';
    objs.push(`${page} 0 obj\n<< /Type /Page /Parent 2 0 R /Contents ${stream} 0 R /Resources << ${hasImage ? `/XObject << /Im1 ${image} 0 R >>` : ''} >> >>\nendobj\n`);
    objs.push(`${stream} 0 obj\n<< /Filter /FlateDecode /Length ${z.length} >>\nstream\n${z}\nendstream\nendobj\n`);
    objs.push(`${image} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${hasImage ? (k === 'hidden-text' ? 1700 : side) : 1} /Height ${hasImage ? (k === 'hidden-text' ? 2200 : side) : 1} >>\nstream\nxx\nendstream\nendobj\n`);
  }
  const head = `%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R ${extra ? '/AcroForm 3 0 R' : ''} >>\nendobj\n2 0 obj\n<< /Type /Pages /Count ${kids.length} /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] >>\nendobj\n${extra ? `3 0 obj\n<< ${extra} >>\nendobj\n` : ''}`;
  return Buffer.from(`${head}${objs.join('')}%%EOF\n`, 'latin1');
}

describe('profilePdf', () => {
  it('calls a file with readable text native', () => {
    expect(profilePdf(build(['text', 'text']))).toEqual({ documentClass: 'native', pageClasses: ['native', 'native'] });
  });
  it('calls pages that are one large picture scanned, also when a hidden text layer lies under them', () => {
    expect(profilePdf(build(['scan', 'scan']))).toEqual({ documentClass: 'scanned', pageClasses: ['scanned', 'scanned'] });
    expect(profilePdf(build(['hidden-text']))).toEqual({ documentClass: 'scanned', pageClasses: ['scanned'] });
  });
  it('calls pages with only small pictures image-only', () => {
    expect(profilePdf(build(['small-image']))).toEqual({ documentClass: 'image_only', pageClasses: ['image_only'] });
  });
  it('calls a file with both kinds of page mixed and keeps the class of each page in reading order', () => {
    expect(profilePdf(build(['text', 'scan', 'text', 'blank']))).toEqual({ documentClass: 'mixed', pageClasses: ['native', 'scanned', 'native', 'blank'] });
  });
  it('lets a blank page count for nothing', () => {
    expect(profilePdf(build(['text', 'blank'])).documentClass).toBe('native');
    expect(profilePdf(build(['blank'])).documentClass).toBeUndefined();
  });
  it('calls a file with form fields form-based', () => {
    expect(profilePdf(build(['text'], '/Fields [ 5 0 R ]')).documentClass).toBe('form_based');
    expect(profilePdf(build(['text'], '/Fields [ ]')).documentClass).toBe('native');
  });
  it('gives no class when no page can be seen', () => {
    expect(profilePdf(Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF'))).toEqual({ pageClasses: [] });
  });
});

describe('extractionPathFor', () => {
  it('chooses the way text is taken for each class', () => {
    expect(extractionPathFor('native')).toBe('text_layer');
    expect(extractionPathFor('scanned')).toBe('ocr');
    expect(extractionPathFor('image_only')).toBe('ocr');
    expect(extractionPathFor('mixed')).toBe('per_page');
    expect(extractionPathFor('form_based')).toBe('form_fields');
  });
});
