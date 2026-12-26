/**
 * @file    subject-request-model.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the rules of a data-subject request. In plain words: what a request may ask and how the places of a value are found.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/subject-request-model.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-006
 * @ac       AC-RDX-24, AC-RDX-25, AC-RDX-26, AC-RDX-27, AC-RDX-28, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-53, API-DOC-54, API-DOC-55
 * @subtask  ST-RDX01-006-BE-02
 */


import { placesOf, subjectRequest } from './subject-request-model';

const fields = (x: unknown): string[] => (Array.isArray(x) ? x.map((p: { field: string }) => p.field) : []);

describe('subjectRequest (US-RDX01-006)', () => {
  it('accepts an access, a correction and an erasure (AC-RDX-24)', () => {
    expect(subjectRequest({ kind: 'access', identifier: ' asha@example.org ', reference: 'Ticket 42', purpose: 'admissions' })).toEqual({ kind: 'access', identifier: 'asha@example.org', reference: 'Ticket 42', purpose: 'admissions' });
    expect(subjectRequest({ kind: 'correction', identifier: 'asha@example.org', replacement: 'asha.k@example.org' })).toMatchObject({ kind: 'correction', replacement: 'asha.k@example.org' });
    expect(subjectRequest({ kind: 'erasure', identifier: 'ABCPE1234F' })).toEqual({ kind: 'erasure', identifier: 'ABCPE1234F' });
  });
  it('names every field that is wrong (AC-SEC-RDX-02)', () => {
    expect(fields(subjectRequest(null))).toEqual(['kind']);
    expect(fields(subjectRequest({ kind: 'delete', identifier: 'ab', extra: 1 }))).toEqual(['extra', 'kind', 'identifier']);
    expect(fields(subjectRequest({ kind: 'correction', identifier: 'abcdef' }))).toEqual(['replacement']);
    expect(fields(subjectRequest({ kind: 'correction', identifier: 'abcdef', replacement: 'xxABCDEFxx' }))).toEqual(['replacement']);
    expect(fields(subjectRequest({ kind: 'erasure', identifier: 'abcdef', replacement: 'x' }))).toEqual(['replacement']);
    expect(fields(subjectRequest({ kind: 'access', identifier: 'abc\u0000def' }))).toEqual(['identifier']);
    expect(fields(subjectRequest({ kind: 'access', identifier: 'x'.repeat(201) }))).toEqual(['identifier']);
    expect(fields(subjectRequest({ kind: 'access', identifier: 'abcdef', reference: 'é', purpose: 5 }))).toEqual(['reference', 'purpose']);
  });
});

describe('placesOf', () => {
  const blocks = [{ blockId: 'b1', page: 1, text: 'Mail Asha.Kumar@School.org or asha.kumar@school.org now.' }, { blockId: 'b2', page: 3, text: 'No such value; a+b (c) is literal.' }];
  it('finds every place without regard to case, in the order of the document', () => {
    expect(placesOf(blocks, 'asha.kumar@school.org')).toEqual([{ blockId: 'b1', page: 1, start: 5, end: 26 }, { blockId: 'b1', page: 1, start: 30, end: 51 }]);
  });
  it('takes the value as plain text, never as a pattern', () => {
    expect(placesOf(blocks, 'a+b (c)')).toEqual([{ blockId: 'b2', page: 3, start: 15, end: 22 }]);
    expect(placesOf(blocks, '.*')).toEqual([]);
    expect(placesOf(blocks, 'absent')).toEqual([]);
  });
});
