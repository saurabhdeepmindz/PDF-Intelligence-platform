/**
 * @file    profile-rules.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The processing profiles. In plain words: a profile is a name a caller can give at upload ("extract only", "extract and AI structure" and so on); each one runs one of the ready-made pipelines, and some need a module the tenant must have switched on.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-007
 * @ac       AC-ING-29, AC-ING-30, AC-ING-31, AC-ING-32
 * @contract API-PIP-06
 * @subtask  ST-ING01-007-BE-02
 */


import { READY_MADE } from './pipeline-rules';

export interface ProcessingProfile { code: string; name: string; description: string; pipeline: string; requiresModule?: string }

/** {blue}Suggested list of profiles; KCHSL is asked to confirm it.{/blue} */
export const PROFILES: readonly ProcessingProfile[] = [
  { code: 'extract_only', name: 'Extract only', description: 'Read the text, tables and fields of a digital document; no fixed structure is made.', pipeline: 'extract-only' },
  { code: 'extract_and_structure', name: 'Extract and AI structure', description: 'Read a digital document and give the result a fixed structure.', pipeline: 'standard' },
  { code: 'scanned_extract_only', name: 'Scanned, extract only', description: 'Recognise the text of a scanned document and read its fields; no fixed structure is made.', pipeline: 'scanned-extract-only' },
  { code: 'scanned_extract_and_structure', name: 'Scanned, extract and AI structure', description: 'Recognise the text of a scanned document, read its fields and give the result a fixed structure.', pipeline: 'scanned' },
  { code: 'reviewed', name: 'Extract, structure and review', description: 'Like "extract and AI structure", then a person checks the result before it is published.', pipeline: 'reviewed', requiresModule: 'workflows' },
  { code: 'scanned_reviewed', name: 'Scanned, extract, structure and review', description: 'Like "scanned, extract and AI structure", then a person checks the result before it is published.', pipeline: 'scanned-reviewed', requiresModule: 'workflows' },
];
export const PROFILE_CODES = PROFILES.map((p) => p.code) as [string, ...string[]];
export const DEFAULT_PROFILE_CODE = 'extract_and_structure';

export const profileOf = (code: string): ProcessingProfile | undefined => PROFILES.find((p) => p.code === code);

/** The ready-made pipeline a profile runs. */
export const pipelineOfProfile = (code: string): { id: string; name: string; steps: readonly string[] } | undefined => {
  const p = profileOf(code);
  return p ? READY_MADE.find((r) => r.name === p.pipeline) : undefined;
};

/** Can a tenant with these modules switched on use this profile? */
export const profileAllowed = (code: string, enabledModules: readonly string[]): boolean => {
  const p = profileOf(code);
  return !!p && (!p.requiresModule || enabledModules.includes(p.requiresModule));
};
