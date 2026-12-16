/**
 * @file    portal-rules.spec.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Tests of the portal rules. In plain words: a page may only name a version the platform has.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-008
 * @ac       AC-DEV-24, AC-SEC-PADM-20-01, AC-SEC-PADM-20-02, AC-SEC-PADM-20-03, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05
 * @contract API-DEV-03, API-DEV-04
 * @subtask  ST-DEV01-008-BE-02
 */


import { checkVersion } from './portal-rules';

describe('checkVersion', () => {
  it('accepts a version the platform offers', () => expect(() => checkVersion('v1')).not.toThrow());
  it('refuses another version and names the field', () => {
    try { checkVersion('v7'); throw new Error('no error'); } catch (e) { expect((e as { fields: { field: string }[] }).fields[0].field).toBe('applies_to_version'); }
  });
});
