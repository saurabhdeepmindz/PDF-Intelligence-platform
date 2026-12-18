/**
 * @file    zip-reader.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the ZIP reader. In plain words: PDF files are returned, other files are named as skipped, and a bad, huge or crowded ZIP is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-002
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @subtask  ST-ING01-002-BE-01
 */


import { zipOf } from './testing/zip-builder';
import { readZip } from './zip-reader';

const PDF = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF');
const LIMITS = { maxEntries: 10, maxTotalBytes: 10_000 };
const codeOf = (fn: () => unknown) => { try { fn(); return 'OK'; } catch (e) { return (e as Error).message; } };

describe('readZip', () => {
  it('returns deflated and stored PDF files and names the files it skipped', () => {
    const z = zipOf([{ name: 'in/a.pdf', data: PDF }, { name: 'b.PDF', data: PDF, method: 0 }, { name: 'notes.txt', data: Buffer.from('x') }, { name: 'dir/', data: Buffer.alloc(0), method: 0 }, { name: '__MACOSX/._a.pdf', data: PDF }, { name: 'secret.pdf', data: PDF, flags: 1 }]);
    const r = readZip(z, LIMITS);
    expect(r.files.map((f) => f.name)).toEqual(['a.pdf', 'b.PDF']);
    expect(r.files[0].bytes).toEqual(PDF);
    expect(r.skipped).toEqual([{ name: 'notes.txt', reason: 'is not a PDF file' }, { name: 'secret.pdf', reason: 'is encrypted' }]);
  });
  it('keeps only the last part of a name, so a path in the ZIP cannot reach a folder', () => {
    const r = readZip(zipOf([{ name: '../../etc/evil.pdf', data: PDF }, { name: 'C:\\x\\y.pdf', data: PDF }]), LIMITS);
    expect(r.files.map((f) => f.name)).toEqual(['evil.pdf', 'y.pdf']);
  });
  it('refuses a ZIP with too many entries or that would unpack to more than the limit', () => {
    expect(codeOf(() => readZip(zipOf(Array.from({ length: 11 }, (_, i) => ({ name: `f${i}.pdf`, data: PDF }))), LIMITS))).toBe('ZIP_TOO_MANY');
    expect(codeOf(() => readZip(zipOf([{ name: 'big.pdf', data: Buffer.alloc(20_000, 0x41) }]), LIMITS))).toBe('ZIP_TOO_LARGE');
  });
  it('refuses a ZIP whose declared size is smaller than the real size (a bomb with a false label)', () => {
    expect(codeOf(() => readZip(zipOf([{ name: 'a.pdf', data: Buffer.alloc(9_000, 0x41), lie: 10 }]), LIMITS))).toBe('ZIP_INVALID');
  });
  it('refuses something that is not a ZIP and a damaged ZIP', () => {
    expect(codeOf(() => readZip(Buffer.from('this is not a zip file at all, just text'), LIMITS))).toBe('ZIP_INVALID');
    const z = zipOf([{ name: 'a.pdf', data: PDF }]);
    expect(codeOf(() => readZip(z.subarray(0, z.length - 30), LIMITS))).toBe('ZIP_INVALID');
  });
});
