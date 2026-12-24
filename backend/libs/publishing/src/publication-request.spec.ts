/**
 * @file    publication-request.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the body of publish and unpublish.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/publication-request.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-001-BE-05
 */


import { MAX_NOTE, publicationRequest } from './publication-request';

describe('publicationRequest (US-PUB01-001)', () => {
  it('accepts no body, an empty object and a note', () => {
    expect(publicationRequest(undefined)).toEqual({ note: null });
    expect(publicationRequest({})).toEqual({ note: null });
    expect(publicationRequest({ note: '  Released for the spring audit.  ' })).toEqual({ note: 'Released for the spring audit.' });
    expect(publicationRequest({ note: '   ' })).toEqual({ note: null });
  });
  it('refuses fields outside the contract, wrong types and long or control text (AC-SEC-PUB-02)', () => {
    expect(publicationRequest({ tenant_id: 'x' })).toEqual([{ field: 'tenant_id', problem: 'this field is not part of the contract' }]);
    expect(publicationRequest({ status: 'published' })).toEqual([expect.objectContaining({ field: 'status' })]);
    for (const bad of ['x'.repeat(MAX_NOTE + 1), 5, ['a'], 'a\u0000b']) expect(publicationRequest({ note: bad })).toEqual([expect.objectContaining({ field: 'note' })]);
    expect(publicationRequest([])).toEqual([expect.objectContaining({ field: 'body' })]);
    expect(publicationRequest('text')).toEqual([expect.objectContaining({ field: 'body' })]);
    expect(publicationRequest({ note: 'x'.repeat(MAX_NOTE) })).toEqual({ note: 'x'.repeat(MAX_NOTE) });
  });
});
