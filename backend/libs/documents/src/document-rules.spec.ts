/**
 * @file    document-rules.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the document rules. In plain words: a PDF is recognised, names are made safe, and tags and metadata keep to their limits.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-01
 * @subtask  ST-ING01-001-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { MAX_METADATA_ENTRIES, MAX_TAGS, MAX_UPLOAD_BYTES, checkFields, checkFile, checkMetadata, checkTags, isPdf, safeName, sha256 } from './document-rules';

const PDF = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF');
const problems = (run: () => unknown): string[] => { try { run(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };

describe('isPdf and sha256', () => {
  it('recognises a PDF by its first bytes and nothing else', () => {
    expect(isPdf(PDF)).toBe(true);
    expect(isPdf(Buffer.concat([Buffer.alloc(200, 0x20), PDF]))).toBe(true);
    expect(isPdf(Buffer.from('MZ plain program'))).toBe(false);
    expect(isPdf(Buffer.concat([Buffer.alloc(2000, 0x20), PDF]))).toBe(false);
  });
  it('gives the same hash for the same bytes and a different one for other bytes', () => {
    expect(sha256(PDF)).toMatch(/^[0-9a-f]{64}$/);
    expect(sha256(PDF)).toBe(sha256(Buffer.from(PDF)));
    expect(sha256(PDF)).not.toBe(sha256(Buffer.from('%PDF-1.4')));
  });
});

describe('safeName', () => {
  it('drops folders and control characters and never returns an empty name', () => {
    expect(safeName('..\\..\\evil/../report.pdf')).toBe('report.pdf');
    expect(safeName('a\u0000b\nc.pdf')).toBe('abc.pdf');
    expect(safeName('')).toBe('document.pdf');
    expect(safeName('x'.repeat(500))).toHaveLength(200);
  });
});

describe('checkFile', () => {
  it('names the file when it is missing, empty or not a PDF', () => {
    expect(problems(() => checkFile(undefined))).toEqual(['file']);
    expect(problems(() => checkFile({ name: 'a.pdf', contentType: 'application/pdf', bytes: Buffer.alloc(0) }))).toEqual(['file']);
    expect(problems(() => checkFile({ name: 'a.pdf', contentType: 'application/pdf', bytes: Buffer.from('hello') }))).toEqual(['file']);
  });
  it('accepts a PDF and refuses one over the size limit with its own code', () => {
    const f = { name: 'a.pdf', contentType: 'application/pdf', bytes: PDF };
    expect(checkFile(f)).toBe(f);
    const big = { ...f, bytes: Buffer.concat([PDF, Buffer.alloc(MAX_UPLOAD_BYTES)]) };
    expect(() => checkFile(big)).toThrow('PAYLOAD_TOO_LARGE');
  });
});

describe('checkTags', () => {
  it('accepts none, a list of good tags, and refuses the rest naming the field', () => {
    expect(checkTags(undefined)).toEqual([]);
    expect(checkTags(['invoice', 'FY-2026', 'a b'])).toEqual(['invoice', 'FY-2026', 'a b']);
    expect(problems(() => checkTags('invoice'))).toEqual(['tags']);
    expect(problems(() => checkTags([1]))).toEqual(['tags']);
    expect(problems(() => checkTags(['ok', '<b>']))).toEqual(['tags[1]']);
    expect(problems(() => checkTags(['x'.repeat(41)]))).toEqual(['tags[0]']);
    expect(problems(() => checkTags(['a', 'A']))).toEqual(['tags']);
    expect(problems(() => checkTags(Array.from({ length: MAX_TAGS + 1 }, (_, i) => `t${i}`)))).toEqual(['tags']);
  });
});

describe('checkMetadata', () => {
  it('accepts text, numbers and true or false', () => {
    expect(checkMetadata(undefined)).toEqual({});
    expect(checkMetadata({ customer_ref: 'C-1', pages: 12, signed: true })).toEqual({ customer_ref: 'C-1', pages: 12, signed: true });
  });
  it('refuses nesting, long values, odd names and too many entries, naming each', () => {
    expect(problems(() => checkMetadata([]))).toEqual(['metadata']);
    expect(problems(() => checkMetadata({ a: { b: 1 } }))).toEqual(['metadata.a']);
    expect(problems(() => checkMetadata({ a: 'x'.repeat(201) }))).toEqual(['metadata.a']);
    expect(problems(() => checkMetadata({ '1bad': 'x', 'ok': 'y' }))).toEqual(['metadata.1bad']);
    expect(problems(() => checkMetadata(Object.fromEntries(Array.from({ length: MAX_METADATA_ENTRIES + 1 }, (_, i) => [`k${i}`, 'v']))))).toEqual(['metadata']);
  });
});

describe('checkFields and control characters', () => {
  const v = new RequestValidator();
  it('keeps tabs and line breaks but refuses a NUL or other control character, naming the field', () => {
    expect(checkFields(v, { title: 'Line one\n\tline two' }).fields.title).toBe('Line one\n\tline two');
    expect(problems(() => checkFields(v, { title: 'a\u0000b' }))).toEqual(['title']);
    expect(problems(() => checkFields(v, { title: 'ok', owner: 'x\u0007' }))).toEqual(['owner']);
    expect(problems(() => checkFields(v, { title: 'ok', tags: ['fine', 'bad\u0000'] }))).toEqual(['tags[1]']);
    expect(problems(() => checkFields(v, { title: 'ok', metadata: { note: 'bad\u001b' } }))).toEqual(['metadata']);
  });
});
