/**
 * @file    audience-request.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the body of a change of audience.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/audience-request.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-002
 * @ac       AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-11, API-REV-12
 * @subtask  ST-PUB01-002-BE-05
 */


import { audienceRequest, MAX_NAMES } from './audience-request';

describe('audienceRequest (US-PUB01-002)', () => {
  it('accepts all users, and chosen roles and groups without repeats (AC-PUB-06, AC-PUB-07)', () => {
    expect(audienceRequest({ mode: 'all' })).toEqual({ mode: 'all', roles: [], groups: [] });
    expect(audienceRequest({ mode: 'selected', roles: ['Clinician', ' Auditor ', 'Clinician'], groups: ['ward-7', 'KCHSL/Finance'] })).toEqual({ mode: 'selected', roles: ['Clinician', 'Auditor'], groups: ['ward-7', 'KCHSL/Finance'] });
    expect(audienceRequest({ mode: 'selected', groups: ['Åke Östlund'] })).toEqual({ mode: 'selected', roles: [], groups: ['Åke Östlund'] });
  });
  it('refuses names for all users, no names for a selection, and a missing or unknown mode', () => {
    expect(audienceRequest({ mode: 'all', roles: ['A'] })).toEqual([expect.objectContaining({ field: 'roles' })]);
    expect(audienceRequest({ mode: 'all', groups: ['G'] })).toEqual([expect.objectContaining({ field: 'groups' })]);
    expect(audienceRequest({ mode: 'selected' })).toEqual([expect.objectContaining({ field: 'roles' })]);
    expect(audienceRequest({ mode: 'selected', roles: [], groups: [] })).toEqual([expect.objectContaining({ field: 'roles' })]);
    for (const m of [undefined, 'everyone', 'ALL', 1, null]) expect(audienceRequest({ mode: m })).toEqual([expect.objectContaining({ field: 'mode' })]);
  });
  it('refuses fields outside the contract and hostile names (AC-SEC-PUB-02)', () => {
    expect(audienceRequest({ mode: 'all', tenant_id: 'x' })).toEqual([expect.objectContaining({ field: 'tenant_id' })]);
    for (const bad of ['', '  ', 'x'.repeat(101), '<script>', "a'; drop", 'a\nb', '../x', 5, null, ['nested']]) expect(audienceRequest({ mode: 'selected', roles: [bad] })).toEqual([expect.objectContaining({ field: 'roles' })]);
    expect(audienceRequest({ mode: 'selected', roles: 'Admin' })).toEqual([expect.objectContaining({ field: 'roles' })]);
    expect(audienceRequest({ mode: 'selected', roles: Array.from({ length: MAX_NAMES + 1 }, (_, i) => `r${i}`) })).toEqual([expect.objectContaining({ field: 'roles' })]);
    expect(audienceRequest({ mode: 'selected', roles: Array.from({ length: MAX_NAMES }, (_, i) => `r${i}`) })).toEqual(expect.objectContaining({ mode: 'selected' }));
    for (const bad of [undefined, null, [], 'text', 4]) expect(audienceRequest(bad)).toEqual([expect.objectContaining({ field: 'body' })]);
  });
});
