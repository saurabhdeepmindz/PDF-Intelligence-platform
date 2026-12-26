/**
 * @file    redaction-requests.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the requests of the redaction. In plain words: a request outside the contract is refused and each refusal names the field; the decisions are given for every find or for the finds named, never both.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/redaction-requests.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-002
 * @ac       AC-RDX-06, AC-RDX-07, AC-RDX-08, AC-RDX-09, AC-RDX-10, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-44, API-DOC-45, API-DOC-46
 * @subtask  ST-RDX01-002-BE-02
 */


import { addItemsRequest, decisionsRequest } from './redaction-requests';

const ID = '11111111-1111-4111-8111-111111111111';
const fields = (r: unknown): string[] => (r as Array<{ field: string }>).map((p) => p.field);

describe('addItemsRequest (AC-RDX-07)', () => {
  it('takes places with a default type', () => {
    expect(addItemsRequest({ items: [{ block_id: 'b1', start: 2, end: 9 }, { block_id: 'b2', start: 0, end: 4, type: 'secret_code' }] })).toEqual([{ blockId: 'b1', start: 2, end: 9, type: 'manual' }, { blockId: 'b2', start: 0, end: 4, type: 'secret_code' }]);
  });
  it('names each field outside the contract', () => {
    expect(fields(addItemsRequest({ items: [{ block_id: '', start: -1 }, { block_id: 'b', start: 5, end: 5 }, { block_id: 'b', start: 1, end: 2, type: 'Bad', colour: 'x' }], tenant_id: 'x' }))).toEqual(['tenant_id', 'items[0].block_id', 'items[0].start', 'items[1].end', 'items[2].colour', 'items[2].type']);
    for (const bad of [undefined, [], 'x', {}, { items: [] }, { items: 'x' }, { items: [5] }, { items: Array.from({ length: 101 }, () => ({ block_id: 'b', start: 0, end: 1 })) }, { items: [{ block_id: 'b', start: 1.5, end: 3 }] }]) expect(Array.isArray(addItemsRequest(bad)) && 'field' in (addItemsRequest(bad) as object[])[0]).toBe(true);
  });
});

describe('decisionsRequest (AC-RDX-08)', () => {
  it('takes one decision for every find or a list', () => {
    expect(decisionsRequest({ all: 'approved' })).toEqual({ all: 'approved' });
    expect(decisionsRequest({ decisions: [{ id: ID.toUpperCase(), decision: 'rejected' }] })).toEqual({ list: [{ id: ID, decision: 'rejected' }] });
  });
  it('refuses a list that names the same find twice, even in another letter case', () => {
    expect(fields(decisionsRequest({ decisions: [{ id: ID, decision: 'approved' }, { id: ID.toUpperCase(), decision: 'rejected' }] }))).toEqual(['decisions[1].id']);
  });
  it('refuses both or neither, a bad decision, a bad identifier and a field outside the contract', () => {
    expect(fields(decisionsRequest({ all: 'approved', decisions: [] }))).toEqual(['decisions']);
    expect(fields(decisionsRequest({}))).toEqual(['decisions']);
    expect(fields(decisionsRequest({ all: 'maybe' }))).toEqual(['all']);
    expect(fields(decisionsRequest({ decisions: [{ id: 'x', decision: 'yes', extra: 1 }, 5] }))).toEqual(['decisions[0].extra', 'decisions[0].id', 'decisions[0].decision', 'decisions[1]']);
    expect(fields(decisionsRequest({ decisions: [], tenant_id: 'x' }))).toEqual(['tenant_id', 'decisions']);
    expect(fields(decisionsRequest('x'))).toEqual(['(body)']);
  });
});
