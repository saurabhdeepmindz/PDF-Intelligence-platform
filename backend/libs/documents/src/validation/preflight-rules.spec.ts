/**
 * @file    preflight-rules.spec.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * Tests of the first checks on an incoming file. In plain words: content decides, the limits say which limit was passed and by how much.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-VAL01-001
 * @ac       AC-VAL-01, AC-VAL-02, AC-VAL-03, AC-VAL-04, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04, AC-VAL-05, AC-VAL-06, AC-VAL-07, AC-VAL-08, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04
 * @contract none
 * @subtask  ST-VAL01-001-BE-02, ST-VAL01-002-BE-02
 */


import { countPages, isEncrypted, pdfVersion } from './pdf-scan';
import { DEFAULT_MAX_PAGES, checkPages, checkSignature, checkSize, hasPdfSignature, preflight } from './preflight-rules';

const pdf = (pages: number, tree = true): Buffer => Buffer.from(`%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n${tree ? `2 0 obj\n<< /Type /Pages /Count ${pages} /Kids [] >>\nendobj\n` : ''}${Array.from({ length: pages }, (_, i) => `${i + 3} 0 obj\n<< /Type /Page /Parent 2 0 R >>\nendobj\n`).join('')}%%EOF\n`);

describe('signature', () => {
  it('is decided by the content, not by the name or declared type', () => {
    expect(hasPdfSignature(pdf(1))).toBe(true);
    expect(hasPdfSignature(Buffer.concat([Buffer.from('\n\n  junk before '), pdf(1)]))).toBe(true);
    expect(checkSignature(Buffer.from('MZ\x90\x00 an executable named report.pdf'))).toMatchObject({ check: 'signature', problem: 'is not a PDF document' });
    expect(checkSignature(Buffer.from('<html>%PDF</html>'))).toBeDefined();
  });
  it('does not accept a signature that sits beyond the first 1024 bytes', () => {
    expect(checkSignature(Buffer.concat([Buffer.alloc(1100, 0x20), pdf(1)]))).toBeDefined();
  });
  it('reads the version from the header', () => {
    expect(pdfVersion(pdf(1))).toBe('1.7');
    expect(pdfVersion(Buffer.from('%PDF-x'))).toBeUndefined();
  });
});

describe('limits', () => {
  it('names the limit, the value found and the value allowed', () => {
    const size = checkSize(120 * 1024 * 1024, 100 * 1024 * 1024);
    expect(size).toMatchObject({ check: 'size', limit: 'max_upload_mb', found: 120 * 1024 * 1024, allowed: 100 * 1024 * 1024 });
    expect(size?.problem).toContain('found 120 MB, allowed 100 MB');
    expect(checkPages(3000, 2000)).toMatchObject({ check: 'pages', limit: 'max_pages', found: 3000, allowed: 2000 });
    expect(checkSize(100, 100)).toBeUndefined();
    expect(checkPages(2000, 2000)).toBeUndefined();
  });
  it('counts pages from the page objects and from the page tree, and takes the larger', () => {
    expect(countPages(pdf(5))).toBe(5);
    expect(countPages(pdf(5, false))).toBe(5);
    expect(countPages(Buffer.from('%PDF-1.7\n2 0 obj\n<< /Type /Pages /Count 40 /Kids [] >>\nendobj\n'))).toBe(40);
    expect(countPages(Buffer.from('%PDF-1.7\n<< /Type /Catalog >>\n'))).toBe(0);
  });
  it('does not count the page tree or a catalogue as a page', () => {
    expect(countPages(Buffer.from('%PDF-1.7\n<< /Type /Pages /Count 1 /Kids [] >>\n<< /Type /Page >>\n<< /Type /Pagesx >>'))).toBe(1);
  });
});

describe('encryption', () => {
  it('is recognised by the encryption entry of the trailer, by reference or inline', () => {
    expect(isEncrypted(Buffer.from('%PDF-1.7\ntrailer\n<< /Root 1 0 R /Encrypt 9 0 R >>\n%%EOF'))).toBe(true);
    expect(isEncrypted(Buffer.from('%PDF-1.7\ntrailer\n<< /Encrypt << /Filter /Standard >> >>\n%%EOF'))).toBe(true);
    expect(isEncrypted(pdf(2))).toBe(false);
    expect(isEncrypted(Buffer.from('%PDF-1.7\n(the word /Encrypt in text) %%EOF'))).toBe(false);
  });
});

describe('preflight', () => {
  it('passes a PDF inside the limits and reports its pages', () => {
    const r = preflight(pdf(3), { maxBytes: 10_000 });
    expect(r.ok).toBe(true);
    expect(r.look).toEqual({ version: '1.7', pageCount: 3 });
  });
  it('stops at the signature, then the size, then the pages', () => {
    expect(preflight(Buffer.from('not a pdf'), { maxBytes: 5 }).problems[0].check).toBe('signature');
    expect(preflight(pdf(1), { maxBytes: 20 }).problems[0].check).toBe('size');
    expect(preflight(pdf(5), { maxBytes: 100_000, maxPages: 4 }).problems[0]).toMatchObject({ check: 'pages', found: 5, allowed: 4 });
  });
  it('uses the default page limit when the tenant has not set one', () => {
    expect(preflight(pdf(DEFAULT_MAX_PAGES + 1, false), { maxBytes: 50_000_000 }).problems[0]).toMatchObject({ check: 'pages', allowed: DEFAULT_MAX_PAGES });
  });
});
