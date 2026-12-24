/**
 * @file    assembly-policy.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the re-assembly decision. In plain words: an approved review is always allowed, anything else only when the tenant allows drafts, and then it is a draft.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/assembly-policy.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-005
 * @ac       AC-GEN-19, AC-GEN-20, AC-GEN-21, AC-GEN-22, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26
 * @subtask  ST-GEN01-005-BE-02
 */


import { ASSEMBLY_FORMATS, assemblyDecision } from './assembly-policy';

describe('assemblyDecision (US-GEN01-005)', () => {
  it('allows an approved review whatever the tenant says (AC-GEN-19, AC-GEN-20)', () => {
    expect(assemblyDecision('review', true, false)).toEqual({ allowed: true, draft: false });
    expect(assemblyDecision('review', true, true)).toEqual({ allowed: true, draft: false });
  });
  it('refuses a review that is not approved, naming the reason (AC-GEN-22)', () => {
    expect(assemblyDecision('review', false, false)).toMatchObject({ allowed: false, problem: expect.stringContaining('not approved') });
  });
  it('refuses a document without a review', () => {
    expect(assemblyDecision('structure', false, false)).toMatchObject({ allowed: false, problem: expect.stringContaining('no review') });
  });
  it('allows a draft when the tenant allows drafts, and marks it', () => {
    expect(assemblyDecision('review', false, true)).toEqual({ allowed: true, draft: true });
    expect(assemblyDecision('structure', false, true)).toEqual({ allowed: true, draft: true });
  });
  it('names the two clean formats', () => { expect([...ASSEMBLY_FORMATS]).toEqual(['pdf', 'docx']); });
});
