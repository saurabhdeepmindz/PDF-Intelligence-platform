/**
 * @file    profile-rules.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the profile catalogue. In plain words: each profile runs a ready-made pipeline and the review profiles need the workflows module.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-17
 *
 * @story    US-ING01-007
 * @ac       AC-ING-29, AC-ING-30, AC-ING-31, AC-ING-32
 * @contract API-PIP-06
 * @subtask  ST-ING01-007-BE-02
 */

import { DEFAULT_PROFILE_CODE, PROFILES, pipelineOfProfile, profileAllowed } from './profile-rules';

describe('processing profiles', () => {
  it('offers at least extract only and extract and AI structure, and each runs a ready-made pipeline', () => {
    const codes = PROFILES.map((p) => p.code);
    expect(codes).toEqual(expect.arrayContaining(['extract_only', 'extract_and_structure']));
    for (const p of PROFILES) expect(pipelineOfProfile(p.code)?.name).toBe(p.pipeline);
    expect(pipelineOfProfile('extract_only')?.steps).toEqual(['validate', 'extract']);
    expect(pipelineOfProfile('secret')).toBeUndefined();
  });
  it('has a default that every tenant may use', () => {
    expect(profileAllowed(DEFAULT_PROFILE_CODE, [])).toBe(true);
  });
  it('lets the review profiles through only with the workflows module', () => {
    expect(profileAllowed('reviewed', ['documents'])).toBe(false);
    expect(profileAllowed('scanned_reviewed', ['documents', 'workflows'])).toBe(true);
    expect(profileAllowed('unknown', ['workflows'])).toBe(false);
  });
});
