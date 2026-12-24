/**
 * @file    controls-request.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the body of a change of controls.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/controls-request.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-006
 * @ac       AC-PUB-23, AC-PUB-24, AC-PUB-25, AC-PUB-26, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-16, API-REV-17
 * @subtask  ST-PUB01-006-BE-05
 */


import { controlsRequest } from './controls-request';

describe('controlsRequest (US-PUB01-006)', () => {
  it('accepts one or more of download, print and copy as true or false (AC-PUB-23)', () => {
    expect(controlsRequest({ download: false })).toEqual({ download: false });
    expect(controlsRequest({ download: false, print: true, copy: false })).toEqual({ download: false, print: true, copy: false });
  });
  it('refuses an empty body, other fields and values that are not true or false (AC-SEC-PUB-02)', () => {
    expect(controlsRequest({})).toEqual([expect.objectContaining({ field: 'download' })]);
    expect(controlsRequest({ download: false, tenant_id: 'x' })).toEqual([expect.objectContaining({ field: 'tenant_id' })]);
    for (const bad of ['false', 0, 1, null, 'no', [true], {}]) expect(controlsRequest({ print: bad })).toEqual([expect.objectContaining({ field: 'print' })]);
    for (const bad of [undefined, null, [], 'text', 3]) expect(controlsRequest(bad)).toEqual([expect.objectContaining({ field: 'body' })]);
  });
});
