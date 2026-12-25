/**
 * @file    detectors.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the detection of sensitive data. In plain words: each type is found with its place and confidence, look-alikes are not, finds never overlap, a tenant mask works, and a long hostile text is read in a short time.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/detectors.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-05
 */


import { detect, levelOf, previewOf, verhoeff } from './detectors';
import type { Found } from './detectors';

const ALL = ['aadhaar', 'pan', 'phone', 'email', 'bank_account', 'ifsc'];
const withCheck = (base: string): string => { for (let d = 0; d < 10; d += 1) if (verhoeff(base + d)) return base + d; throw new Error('no digit'); };
const AADHAAR = withCheck('23456789012');   // 12 digits that pass the check
const slice = (text: string, f: Found): string => text.slice(f.start, f.end);

describe('detect (AC-RDX-01, AC-RDX-02, AC-RDX-03)', () => {
  it('checks the digit of an Aadhaar number', () => {
    expect(AADHAAR).toHaveLength(12);
    expect(verhoeff(AADHAAR)).toBe(true);
    expect(verhoeff(AADHAAR.slice(0, 11) + ((Number(AADHAAR[11]) + 1) % 10))).toBe(false);
  });
  it('finds an Aadhaar number written plain or in groups, sure when the check digit is right and doubtful when it is not', () => {
    const grouped = `${AADHAAR.slice(0, 4)} ${AADHAAR.slice(4, 8)} ${AADHAAR.slice(8)}`;
    const text = `Aadhaar ${grouped} and ${AADHAAR}`;
    const r = detect(text, ALL);
    expect(r.map((f) => [f.type, slice(text, f), f.confidence])).toEqual([['aadhaar', grouped, 0.95], ['aadhaar', AADHAAR, 0.95]]);
    const wrong = AADHAAR.slice(0, 11) + ((Number(AADHAAR[11]) + 1) % 10);
    const d = detect(`id ${wrong}`, ['aadhaar']);
    expect(d).toHaveLength(1);
    expect(d[0].confidence).toBe(0.5);
    expect(levelOf(d[0].confidence)).toBe('low');
  });
  it('finds a PAN number and is less sure when the fourth letter is no holder type', () => {
    const r = detect('PAN ABCPE1234F and ABCDE1234F', ['pan']);
    expect(r.map((f) => f.confidence)).toEqual([0.95, 0.6]);
    expect(detect('abcde1234f ABCDE12345 ABCDEF1234F', ['pan'])).toEqual([]);
  });
  it('finds phone numbers with and without the country code and not a longer number', () => {
    const text = 'Call +91 98765 43210, 09876543210 or 9876543210. Not 1234567890 or 98765432101.';
    const r = detect(text, ['phone']);
    expect(r.map((f) => [slice(text, f), f.confidence])).toEqual([['+91 98765 43210', 0.9], ['09876543210', 0.8], ['9876543210', 0.7]]);
  });
  it('finds an e-mail address and only a whole one', () => {
    const text = 'Write to asha.k+fees@school.example.in or bad@ or @bad.com.';
    expect(detect(text, ['email']).map((f) => slice(text, f))).toEqual(['asha.k+fees@school.example.in']);
  });
  it('finds a bank account number only after a word that names an account, and an IFSC code', () => {
    const text = 'A/c no 123456789012 IFSC SBIN0001234. Order 123456789012345.';
    const r = detect(text, ['bank_account', 'ifsc']);
    expect(r.map((f) => [f.type, slice(text, f)])).toEqual([['bank_account', '123456789012'], ['ifsc', 'SBIN0001234']]);
  });
  it('lets the surer find win when two overlap and never returns two finds on the same characters', () => {
    const text = `Account ${AADHAAR} phone 9876543210`;
    const r = detect(text, ALL);
    expect(r.map((f) => f.type)).toEqual(['aadhaar', 'phone']);
    for (let i = 1; i < r.length; i += 1) expect(r[i].start).toBeGreaterThanOrEqual(r[i - 1].end);
  });
  it('looks only for the wanted types', () => {
    const text = 'asha@example.org ABCDE1234F';
    expect(detect(text, ['pan']).map((f) => f.type)).toEqual(['pan']);
    expect(detect(text, [])).toEqual([]);
  });
  it('finds a tenant type by its mask, as a whole word, with a confidence of 0.8', () => {
    const t = [{ name: 'student_no', mask: 'ST-9999-AA' }];
    const text = 'ST-2026-AB and XST-2026-AB and ST-2026-ABC and ST-2027-CD.';
    const r = detect(text, ['student_no'], t);
    expect(r.map((f) => [f.type, slice(text, f), f.confidence])).toEqual([['student_no', 'ST-2026-AB', 0.8], ['student_no', 'ST-2027-CD', 0.8]]);
    expect(detect(text, ['pan'], t)).toEqual([]);
  });
  it('reads a long hostile text in a short time', () => {
    const text = `${'9'.repeat(50000)} ${'a@'.repeat(20000)} ${'A'.repeat(50000)}`;
    const start = Date.now();
    detect(text, ALL, [{ name: 'x', mask: 'XXX-XXX' }]);
    expect(Date.now() - start).toBeLessThan(5000);
  });
  it('hides all but the last two characters of a find and names three levels', () => {
    expect(previewOf('ABCDE1234F')).toBe('********4F');
    expect(previewOf('abc')).toBe('***');
    expect([levelOf(0.95), levelOf(0.7), levelOf(0.5)]).toEqual(['high', 'medium', 'low']);
  });
});
