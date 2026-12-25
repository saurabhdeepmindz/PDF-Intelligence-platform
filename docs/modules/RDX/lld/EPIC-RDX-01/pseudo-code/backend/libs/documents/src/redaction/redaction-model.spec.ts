/**
 * @file    redaction-model.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the requests of the detection. In plain words: a request outside the contract is refused and each refusal names the field; a tenant mask must be readable and short.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/redaction-model.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-05
 */


import { customTypeRequest, detectRequest } from './redaction-model';

describe('detectRequest (AC-SEC-RDX-02)', () => {
  it('takes no body, an empty body, a list of types and a confidence', () => {
    expect(detectRequest(undefined)).toEqual({ minConfidence: 0 });
    expect(detectRequest({})).toEqual({ minConfidence: 0 });
    expect(detectRequest({ types: ['pan', 'phone'], min_confidence: 0.5 })).toEqual({ types: ['pan', 'phone'], minConfidence: 0.5 });
  });
  it('names every field outside the contract', () => {
    const r = detectRequest({ types: [], min_confidence: 2, tenant_id: 'x', 'a<b': 1 }) as Array<{ field: string }>;
    expect(r.map((p) => p.field)).toEqual(['tenant_id', 'a?b', 'types', 'min_confidence']);
    for (const bad of [[], 'x', 5, { types: 'pan' }, { types: ['a', 'a'] }, { types: [5] }, { types: Array.from({ length: 21 }, (_, i) => `t${i}`) }, { min_confidence: '0.5' }, { min_confidence: -1 }, { min_confidence: Number.NaN }]) expect(Array.isArray(detectRequest(bad))).toBe(true);
  });
});

describe('customTypeRequest (AC-RDX-04)', () => {
  it('takes a name, a mask and a label that defaults to the name', () => {
    expect(customTypeRequest({ name: 'student_no', mask: 'ST-9999-AA' })).toEqual({ name: 'student_no', mask: 'ST-9999-AA', label: 'student_no' });
    expect(customTypeRequest({ name: 'roll', mask: 'XXX/9999', label: ' Roll number ' })).toMatchObject({ label: 'Roll number' });
  });
  it('refuses a name or mask that is unreadable, short, long, a platform name or too plain', () => {
    const bad = (b: unknown): string[] => (customTypeRequest(b) as Array<{ field: string }>).map((p) => p.field);
    expect(bad({ name: 'Student', mask: 'AAA-999' })).toEqual(['name']);
    expect(bad({ name: 'pan', mask: 'AAA-999' })).toEqual(['name']);
    expect(bad({ name: 'ok_name', mask: 'ST' })).toEqual(['mask']);
    expect(bad({ name: 'ok_name', mask: '9'.repeat(41) })).toEqual(['mask']);
    expect(bad({ name: 'ok_name', mask: '[a-z]+(x*)*' })).toEqual(['mask']);
    expect(bad({ name: 'ok_name', mask: '99-----' })).toEqual(['mask']);
    expect(bad({ name: 'ok_name', mask: 'AAA-999', label: '' })).toEqual(['label']);
    expect(bad({ name: 'ok_name', mask: 'AAA-999', extra: 1 })).toEqual(['extra']);
    expect(bad('x')).toEqual(['(body)']);
  });
});
