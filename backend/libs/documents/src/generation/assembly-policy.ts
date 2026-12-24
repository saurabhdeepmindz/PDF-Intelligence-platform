/**
 * @file    assembly-policy.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The decision of the re-assembly rules. In plain words: a clean document is made only from a review that is approved; when it is not approved the file is made only if the tenant allows drafts, and it is then marked as a draft. No file or database is touched here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/assembly-policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-005
 * @ac       AC-GEN-19, AC-GEN-20, AC-GEN-21, AC-GEN-22, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26
 * @subtask  ST-GEN01-005-BE-02
 */


export const ASSEMBLY_FORMATS = ['pdf', 'docx'] as const;

export interface AssemblyDecision { allowed: boolean; draft: boolean; problem?: string }

/** Whether a clean document may be re-assembled from this content, and whether it is a draft. */
export function assemblyDecision(source: 'review' | 'structure', approved: boolean, draftsAllowed: boolean): AssemblyDecision {
  if (source === 'review' && approved) return { allowed: true, draft: false };
  if (draftsAllowed) return { allowed: true, draft: true };
  return { allowed: false, draft: true, problem: source === 'review' ? 'its review is not approved yet and the tenant does not allow drafts' : 'it has no review yet and the tenant does not allow drafts' };
}
