/**
 * @file    audience-policy.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the rule that decides whether a reader is in the audience.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/audience-policy.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-002
 * @ac       AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-11, API-REV-12
 * @subtask  ST-PUB01-002-BE-05
 */


import { EVERYONE, mayRead } from './audience-policy';

describe('mayRead (US-PUB01-002)', () => {
  const sel = { mode: 'selected' as const, roles: ['Clinician'], groups: ['ward-7'] };
  it('lets every reader in when the audience is all users, even one that sends no role (AC-PUB-06)', () => {
    expect(mayRead(EVERYONE, { roles: [], groups: [] })).toBe(true);
    expect(mayRead(EVERYONE, { roles: ['x'], groups: ['y'] })).toBe(true);
  });
  it('lets a reader in who holds a chosen role or belongs to a chosen group (AC-PUB-06, AC-PUB-07)', () => {
    expect(mayRead(sel, { roles: ['Clinician'], groups: [] })).toBe(true);
    expect(mayRead(sel, { roles: [], groups: ['ward-7'] })).toBe(true);
    expect(mayRead(sel, { roles: ['Other', 'Clinician'], groups: ['x'] })).toBe(true);
  });
  it('keeps everyone else out, and compares the names exactly as the host application wrote them (AC-PUB-07, AC-PUB-08)', () => {
    expect(mayRead(sel, { roles: [], groups: [] })).toBe(false);
    expect(mayRead(sel, { roles: ['clinician'], groups: ['Ward-7'] })).toBe(false);
    expect(mayRead(sel, { roles: ['Clinician '], groups: [] })).toBe(false);
    expect(mayRead(sel, { roles: ['ward-7'], groups: ['Clinician'] })).toBe(false);
  });
});
