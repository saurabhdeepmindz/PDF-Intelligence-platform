/**
 * @file    masking.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the masking of text. In plain words: values are replaced by placeholders, the same value by the same placeholder, put back in an answer, and positions in the masked text are translated to the original.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/masking.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-005
 * @ac       AC-RDX-20, AC-RDX-21, AC-RDX-22, AC-RDX-23, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract none
 * @subtask  ST-RDX01-005-BE-02
 */


import { MaskSession, toOriginal } from './masking';

const AADHAAR = '2345 6789 0123';
const text = 'Write to asha.kumar@school.example.org or call +91 98765 43210. Again asha.kumar@school.example.org.';

describe('MaskSession (US-RDX01-005)', () => {
  it('replaces each value by a placeholder and the same value by the same one (AC-RDX-20)', () => {
    const s = new MaskSession();
    const m = s.mask(text);
    expect(m.text).toBe('Write to [EMAIL_1] or call [PHONE_1]. Again [EMAIL_1].');
    expect(m.text).not.toMatch(/asha|98765/);
    expect(s.stats()).toEqual({ masked: 3, distinct: 2, byType: { email: 2, phone: 1 }, restored: 0 });
  });
  it('puts the values back in an answer and leaves other bracketed text alone (AC-RDX-21)', () => {
    const s = new MaskSession();
    s.mask(text);
    expect(s.restore('Contact [EMAIL_1] or [PHONE_1]; see [NOTE_1] and [EMAIL_9].')).toBe('Contact asha.kumar@school.example.org or +91 98765 43210; see [NOTE_1] and [EMAIL_9].');
    expect(s.stats().restored).toBe(2);
  });
  it('masks the types a tenant added by name (AC-RDX-22)', () => {
    const s = new MaskSession([{ name: 'student_no', mask: 'ST-9999-AA' }]);
    const m = s.mask('Student ST-2026-AB is enrolled.');
    expect(m.text).toBe('Student [STUDENT_NO_1] is enrolled.');
    expect(s.restore('[STUDENT_NO_1] passed')).toBe('ST-2026-AB passed');
  });
  it('does not alter text with nothing to mask and keeps one map across several texts', () => {
    const s = new MaskSession();
    expect(s.mask('Nothing here.')).toEqual({ text: 'Nothing here.', spans: [] });
    expect(s.mask('PAN ABCPE1234F').text).toBe('PAN [PAN_1]');
    expect(s.mask('Again ABCPE1234F and ABCPE1234G').text).toBe('Again [PAN_1] and [PAN_2]');
  });
  it('masks long text in pieces without losing a value', () => {
    const s = new MaskSession();
    const long = `${'word '.repeat(30000)}${AADHAAR.replace(/\d/g, (d) => d)} end ${'word '.repeat(30000)}abc@example.org`;
    const m = s.mask(long);
    expect(m.text).not.toContain('abc@example.org');
    expect(s.stats().byType.email).toBe(1);
  });
});

describe('toOriginal', () => {
  it('moves a position of the masked text to the original, and a cut inside a placeholder to the whole value', () => {
    const s = new MaskSession();
    const m = s.mask(text);
    const at = m.text.indexOf('[PHONE_1]');
    expect(text.slice(toOriginal(m.spans, at, 'start'), toOriginal(m.spans, at + '[PHONE_1]'.length, 'end'))).toBe('+91 98765 43210');
    expect(text.slice(toOriginal(m.spans, at + 2, 'start'), toOriginal(m.spans, at + 4, 'end'))).toBe('+91 98765 43210');
    const tail = m.text.indexOf('Again');
    expect(text.slice(toOriginal(m.spans, tail, 'start'), toOriginal(m.spans, tail + 5, 'end'))).toBe('Again');
    expect(toOriginal([], 7, 'start')).toBe(7);
  });
});
